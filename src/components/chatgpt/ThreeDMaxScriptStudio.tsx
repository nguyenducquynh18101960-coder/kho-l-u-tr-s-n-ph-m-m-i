import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  Box,
  Camera,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Code2,
  Download,
  FileCode2,
  Maximize2,
  Play,
  RotateCcw,
  Sun,
  X,
} from 'lucide-react';
import {
  DEFAULT_20_ARTWORKS_MAXSCRIPT,
  ParsedMaxScene,
  parseMaxScriptScene,
} from '../../utils/maxScriptParser';
import { downloadMediaImage } from '../../utils/downloadImage';

export interface ThreeDMaxScriptStudioProps {
  initialScript?: string | null;
  onConsumeInitialScript?: () => void;
  onSendToChat?: (text: string, imageUrl?: string) => void;
}

const OVERVIEW_POS = new THREE.Vector3(0, 145, 195);
const OVERVIEW_TARGET = new THREE.Vector3(0, 8, 0);

const _camTargetPos = new THREE.Vector3();
const _camTargetLook = new THREE.Vector3();

function detectSoftwareWebGL(): boolean {
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2') || c.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

export const ThreeDMaxScriptStudio: React.FC<ThreeDMaxScriptStudioProps> = ({
  initialScript,
  onConsumeInitialScript,
  onSendToChat,
}) => {
  const [scriptText, setScriptText] = useState<string>(() =>
    initialScript?.trim() ? initialScript : DEFAULT_20_ARTWORKS_MAXSCRIPT
  );
  const [draftCode, setDraftCode] = useState<string>(() =>
    initialScript?.trim() ? initialScript : DEFAULT_20_ARTWORKS_MAXSCRIPT
  );
  const [showCodeModal, setShowCodeModal] = useState<boolean>(false);
  const [dockCollapsed, setDockCollapsed] = useState<boolean>(false);
  const [selectedArtworkIdx, setSelectedArtworkIdx] = useState<number>(0); // 0 = All 20 artworks
  const [selectedPartLabel, setSelectedPartLabel] = useState<string>('Toàn cảnh 20 mô hình 3D');
  const [studioLightMode, setStudioLightMode] = useState<'day' | 'renderF9'>('renderF9');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const parsedScene: ParsedMaxScene = useMemo(() => parseMaxScriptScene(scriptText), [scriptText]);

  const mountRef = useRef<HTMLDivElement | null>(null);
  const threeRef = useRef<{
    renderer: THREE.WebGLRenderer;
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    controls: OrbitControls;
    modelRoot: THREE.Group;
    envTexture: THREE.Texture;
    keyLight: THREE.DirectionalLight;
    hemiLight: THREE.HemisphereLight;
    rimLight: THREE.DirectionalLight;
    isSoftwareGl: boolean;
    requestRender: () => void;
    flyTo: (pos: THREE.Vector3, target: THREE.Vector3) => void;
    disposeMeshes: () => void;
  } | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2600);
  }, []);

  // Consume external initialScript passed from Chat
  useEffect(() => {
    if (initialScript && initialScript.trim()) {
      setScriptText(initialScript);
      setDraftCode(initialScript);
      setSelectedArtworkIdx(0);
      setSelectedPartLabel('Đã nạp code MAXScript từ khung chat');
      onConsumeInitialScript?.();
    }
  }, [initialScript, onConsumeInitialScript]);

  // Initialize Three.js WebGL Viewport once
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const width = container.clientWidth || 800;
    const height = container.clientHeight || 520;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#1f2634');
    scene.fog = new THREE.Fog('#1f2634', 240, 620);

    const camera = new THREE.PerspectiveCamera(44, width / height, 0.5, 1200);
    camera.position.copy(OVERVIEW_POS);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Procedural Studio RoomEnvironment
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;
    pmremGenerator.dispose();

    // 3-Point Studio Lighting Rig
    const hemiLight = new THREE.HemisphereLight('#bfd9ff', '#27303f', 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#fff5e4', 1.9);
    keyLight.position.set(60, 180, 120);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 2048;
    keyLight.shadow.mapSize.height = 2048;
    keyLight.shadow.camera.near = 20;
    keyLight.shadow.camera.far = 480;
    const d = 145;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#7dd3fc', 0.75);
    rimLight.position.set(-110, 95, -130);
    scene.add(rimLight);

    // Ground floor plane + subtle studio grid
    const floorGeo = new THREE.PlaneGeometry(760, 760);
    const floorMat = new THREE.MeshStandardMaterial({
      color: '#1b2230',
      roughness: 0.9,
      metalness: 0.05,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.04;
    floor.receiveShadow = true;
    scene.add(floor);

    const gridHelper = new THREE.GridHelper(320, 32, '#3b4a64', '#273245');
    gridHelper.position.y = -0.01;
    scene.add(gridHelper);

    const modelRoot = new THREE.Group();
    scene.add(modelRoot);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(OVERVIEW_TARGET);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.08;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.minDistance = 12;
    controls.maxDistance = 420;
    controls.update();

    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let isFlying = false;
    let lastTime = performance.now();

    function afterDraw(cb: () => void) {
      try {
        const gl = renderer.getContext() as WebGL2RenderingContext;
        if (!gl || typeof gl.fenceSync !== 'function') {
          frameId = window.setTimeout(cb, 60);
          return;
        }
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } catch {
        frameId = window.setTimeout(cb, 80);
      }
    }

    const requestRender = () => {
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame((now) => {
        renderDirty = false;
        const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
        lastTime = now;

        if (isFlying) {
          camera.position.x = THREE.MathUtils.damp(camera.position.x, _camTargetPos.x, 7, dt);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, _camTargetPos.y, 7, dt);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, _camTargetPos.z, 7, dt);
          controls.target.x = THREE.MathUtils.damp(controls.target.x, _camTargetLook.x, 7, dt);
          controls.target.y = THREE.MathUtils.damp(controls.target.y, _camTargetLook.y, 7, dt);
          controls.target.z = THREE.MathUtils.damp(controls.target.z, _camTargetLook.z, 7, dt);

          const distPos = camera.position.distanceTo(_camTargetPos);
          const distLook = controls.target.distanceTo(_camTargetLook);
          if (distPos < 0.25 && distLook < 0.25) {
            camera.position.copy(_camTargetPos);
            controls.target.copy(_camTargetLook);
            isFlying = false;
          } else {
            renderDirty = true;
          }
        }

        const dampingMoving = controls.update();
        if (dampingMoving && !isSoftwareGl) {
          renderDirty = true;
        }
        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (renderDirty) requestRender();
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    };

    const flyTo = (pos: THREE.Vector3, target: THREE.Vector3) => {
      _camTargetPos.copy(pos);
      _camTargetLook.copy(target);
      if (isSoftwareGl) {
        camera.position.copy(pos);
        controls.target.copy(target);
        isFlying = false;
        requestRender();
      } else {
        isFlying = true;
        lastTime = performance.now();
        requestRender();
      }
    };

    const onControlsStart = () => {
      isFlying = false;
    };
    const onControlsChange = () => {
      requestRender();
    };
    controls.addEventListener('start', onControlsStart);
    controls.addEventListener('change', onControlsChange);

    // Raycasting on click to inspect individual 3D artworks & meshes
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downX = 0;
    let downY = 0;

    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };
    const onPointerUp = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(modelRoot.children, true);
      if (hits.length > 0) {
        const hitObj = hits[0].object;
        const info = hitObj.userData || {};
        if (info.artworkIndex) {
          setSelectedArtworkIdx(info.artworkIndex);
          setSelectedPartLabel(`${info.artworkLabel} • ${info.partName || 'Khối 3D'}`);
        } else if (info.partName) {
          setSelectedPartLabel(info.partName);
        }
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    const resizeObserver = new ResizeObserver(() => {
      const w = container.clientWidth || 800;
      const h = container.clientHeight || 520;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    });
    resizeObserver.observe(container);

    const disposeMeshes = () => {
      while (modelRoot.children.length > 0) {
        const child = modelRoot.children[0];
        modelRoot.remove(child);
        child.traverse((node) => {
          const m = node as THREE.Mesh;
          if (m.geometry) m.geometry.dispose();
          if (m.material) {
            if (Array.isArray(m.material)) m.material.forEach((mt) => mt.dispose());
            else m.material.dispose();
          }
        });
      }
    };

    threeRef.current = {
      renderer,
      scene,
      camera,
      controls,
      modelRoot,
      envTexture,
      keyLight,
      hemiLight,
      rimLight,
      isSoftwareGl,
      requestRender,
      flyTo,
      disposeMeshes,
    };

    requestRender();

    return () => {
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlsStart);
      controls.removeEventListener('change', onControlsChange);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      disposeMeshes();
      floorGeo.dispose();
      floorMat.dispose();
      envTexture.dispose();
      controls.dispose();
      renderer.dispose();
      threeRef.current = null;
    };
  }, []);

  // Populate Three.js scene whenever parsedScene or lighting preset changes
  useEffect(() => {
    const ctx = threeRef.current;
    if (!ctx) return;

    ctx.disposeMeshes();

    const [bgR, bgG, bgB] = parsedScene.backgroundRgb;
    const bgColor = new THREE.Color(bgR / 255, bgG / 255, bgB / 255);
    ctx.scene.background = bgColor;
    ctx.scene.fog = new THREE.Fog(bgColor, 240, 620);

    if (studioLightMode === 'renderF9') {
      ctx.keyLight.intensity = 2.05;
      ctx.hemiLight.intensity = 0.9;
      ctx.rimLight.intensity = 0.85;
      ctx.renderer.toneMappingExposure = 1.18;
    } else {
      ctx.keyLight.intensity = 1.45;
      ctx.hemiLight.intensity = 1.1;
      ctx.rimLight.intensity = 0.45;
      ctx.renderer.toneMappingExposure = 1.05;
    }

    // Build all parsed MAXScript primitives with exact Z-up -> Y-up mapping & bottom pivots
    for (const item of parsedScene.objects) {
      const [mx, my, mz] = item.pos;
      const [dr, dg, db] = item.material.diffuse;
      const isBase = item.name.endsWith('_BASE');
      const isHighlight =
        item.name.toLowerCase().includes('light') ||
        item.name.toLowerCase().includes('sun') ||
        item.name.toLowerCase().includes('flame') ||
        item.name.toLowerCase().includes('eye');

      const mat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(dr / 255, dg / 255, db / 255),
        roughness: isBase ? 0.78 : isHighlight ? 0.22 : 0.44,
        metalness: isBase ? 0.25 : 0.08,
        emissive: isHighlight ? new THREE.Color(dr / 255, dg / 255, db / 255) : new THREE.Color(0x000000),
        emissiveIntensity: isHighlight ? 0.38 : 0,
      });

      const pivot = new THREE.Group();
      pivot.position.set(mx, mz, -my);
      const [rx, ry, rz] = item.rotationDeg;
      if (rx !== 0 || ry !== 0 || rz !== 0) {
        pivot.rotation.set(
          THREE.MathUtils.degToRad(rx),
          THREE.MathUtils.degToRad(rz),
          THREE.MathUtils.degToRad(-ry)
        );
      }

      let geometry: THREE.BufferGeometry;
      let yOffset = 0;

      if (item.kind === 'box') {
        const w = item.params.w || 4;
        const l = item.params.l || 4;
        const h = item.params.h || 4;
        geometry = new THREE.BoxGeometry(w, h, l);
        yOffset = h / 2;
      } else if (item.kind === 'sphere') {
        const r = item.params.r || 3;
        geometry = new THREE.SphereGeometry(r, 24, 18);
        yOffset = 0;
      } else if (item.kind === 'cylinder') {
        const r = item.params.r || 2;
        const h = item.params.h || 6;
        geometry = new THREE.CylinderGeometry(r, r, h, 24);
        yOffset = h / 2;
      } else if (item.kind === 'cone') {
        const r1 = item.params.r1 ?? 4;
        const r2 = item.params.r2 ?? 0;
        const h = item.params.h || 8;
        geometry = new THREE.CylinderGeometry(r2, r1, h, 24);
        yOffset = h / 2;
      } else {
        const r1 = item.params.r1 || 6;
        const r2 = item.params.r2 || 1;
        geometry = new THREE.TorusGeometry(r1, r2, 16, 36);
        geometry.rotateX(Math.PI / 2);
        yOffset = 0;
      }

      const mesh = new THREE.Mesh(geometry, mat);
      mesh.position.y = yOffset;
      mesh.castShadow = !ctx.isSoftwareGl && !isBase;
      mesh.receiveShadow = !ctx.isSoftwareGl;
      mesh.userData = {
        artworkIndex: item.artworkIndex,
        artworkLabel: item.artworkLabel,
        partName: item.name,
      };

      pivot.add(mesh);
      ctx.modelRoot.add(pivot);
    }

    if (!ctx.isSoftwareGl) {
      ctx.renderer.compile(ctx.scene, ctx.camera);
    }
    ctx.requestRender();
  }, [parsedScene, studioLightMode]);

  const focusArtwork = useCallback(
    (artworkIdx: number) => {
      const ctx = threeRef.current;
      setSelectedArtworkIdx(artworkIdx);
      if (artworkIdx === 0) {
        setSelectedPartLabel(`Toàn cảnh ${parsedScene.artworks.length} mô hình 3D`);
        ctx?.flyTo(OVERVIEW_POS, OVERVIEW_TARGET);
        return;
      }
      const art = parsedScene.artworks.find((a) => a.index === artworkIdx);
      if (!art || !ctx) return;
      setSelectedPartLabel(art.title);
      const [ax, ay, az] = art.center;
      const target = new THREE.Vector3(ax, az, -ay);
      const camPos = new THREE.Vector3(ax + 34, az + 26, -ay + 42);
      ctx.flyTo(camPos, target);
    },
    [parsedScene.artworks]
  );

  // Keyboard shortcut Z -> Zoom Extents (matching 3ds Max instruction!)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (showCodeModal) return;
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key.toLowerCase() === 'z') {
        e.preventDefault();
        focusArtwork(0);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [focusArtwork, showCodeModal]);

  const handleRunDraftCode = () => {
    setScriptText(draftCode);
    setShowCodeModal(false);
    setSelectedArtworkIdx(0);
    setSelectedPartLabel('Đã dựng cảnh 3D từ MAXScript');
    threeRef.current?.flyTo(OVERVIEW_POS, OVERVIEW_TARGET);
    showToast('Đã chạy code MAXScript thành công!');
  };

  const handleExportRenderPng = async () => {
    const ctx = threeRef.current;
    if (!ctx) return;
    ctx.renderer.render(ctx.scene, ctx.camera);
    const dataUrl = ctx.renderer.domElement.toDataURL('image/png');
    await downloadMediaImage(dataUrl, `max10-3d-render-${Date.now()}`, 'png');
    showToast('Đã xuất ảnh Render 3D PNG sắc nét về máy!');
  };

  const handleExportMsFile = () => {
    const blob = new Blob([scriptText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'max10_20_artworks.ms';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('Đã tải file script 3ds Max (.ms)!');
  };

  const handleStepArtwork = (dir: -1 | 1) => {
    const total = parsedScene.artworks.length;
    if (total === 0) return;
    const next =
      selectedArtworkIdx === 0
        ? dir > 0
          ? 1
          : total
        : ((selectedArtworkIdx - 1 + dir + total) % total) + 1;
    focusArtwork(next);
  };

  return (
    <div className="h-full w-full relative overflow-hidden bg-[#1b2230] text-slate-100 select-none">
      {/* Dedicated Isolated WebGL Container (Zero sibling React nodes inside) */}
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Top-Left Minimal Spec HUD (No backdrop-filter over WebGL, no pulsating dots) */}
      <div className="pointer-events-none absolute top-3 left-3 right-3 flex items-start justify-between gap-2 z-10">
        <div className="pointer-events-auto inline-flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-slate-900/90 border border-white/12 shadow-lg">
          <Box className="w-4 h-4 text-sky-400 shrink-0" />
          <div className="min-w-0">
            <div className="text-xs font-extrabold tracking-tight text-white truncate">
              {selectedPartLabel}
            </div>
            <div className="text-[11px] text-slate-400 tabular-nums">
              {parsedScene.artworks.length} mô hình • {parsedScene.objects.length} khối 3D • Kéo chuột để xoay 360°
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowCodeModal(true)}
          className="pointer-events-auto inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-lg cursor-pointer whitespace-nowrap shrink-0"
        >
          <Code2 className="w-4 h-4" />
          <span>Dán &amp; Chạy Code MAXScript</span>
        </button>
      </div>

      {/* Feedback Toast */}
      {toastMsg && (
        <div className="absolute top-16 left-1/2 -translate-x-1/2 px-4 py-2 rounded-xl bg-slate-900/95 border border-emerald-500/40 text-xs font-semibold text-emerald-300 shadow-xl z-20">
          {toastMsg}
        </div>
      )}

      {/* Collapsible Unified Bottom Control Dock */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 w-[min(920px,95vw)] flex flex-col items-center z-10">
        <button
          type="button"
          onClick={() => setDockCollapsed((v) => !v)}
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-t-xl bg-slate-900/95 border border-b-0 border-white/12 text-[11px] font-semibold text-slate-300 hover:text-white cursor-pointer"
        >
          {dockCollapsed ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          <span>{dockCollapsed ? 'Mở thanh điều khiển 3D' : 'Thu gọn (Xem toàn cảnh)'}</span>
        </button>

        {!dockCollapsed && (
          <div className="w-full p-2.5 rounded-2xl bg-slate-900/95 border border-white/12 shadow-2xl flex flex-wrap items-center justify-between gap-2">
            {/* Model Navigator */}
            <div className="flex items-center gap-1.5 flex-wrap">
              <button
                type="button"
                onClick={() => handleStepArtwork(-1)}
                title="Xem mô hình trước"
                className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-white/10 text-slate-200 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <select
                value={selectedArtworkIdx}
                onChange={(e) => focusArtwork(Number(e.target.value))}
                aria-label="Chọn mô hình 3D để phóng cận cảnh"
                className="px-2.5 py-1.5 rounded-lg bg-slate-800 border border-white/10 text-xs font-semibold text-white outline-none cursor-pointer max-w-[215px]"
              >
                <option value={0}>Toàn cảnh 20 tác phẩm (Phím Z)</option>
                {parsedScene.artworks.map((art) => (
                  <option key={art.index} value={art.index}>
                    {art.title}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => handleStepArtwork(1)}
                title="Xem mô hình tiếp theo"
                className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-white/10 text-slate-200 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => focusArtwork(0)}
                title="Zoom toàn bộ cảnh (Phím Z)"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-white/10 text-xs font-semibold text-sky-300 cursor-pointer whitespace-nowrap shrink-0"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span>Toàn cảnh (Z)</span>
              </button>
            </div>

            {/* Lighting & Export Actions */}
            <div className="flex items-center gap-1.5 flex-wrap">
              <button
                type="button"
                onClick={() => setStudioLightMode((m) => (m === 'renderF9' ? 'day' : 'renderF9'))}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
                  studioLightMode === 'renderF9'
                    ? 'bg-amber-500/20 border-amber-400/50 text-amber-300'
                    : 'bg-slate-800 border-white/10 text-slate-300 hover:bg-slate-700'
                }`}
              >
                <Sun className="w-3.5 h-3.5" />
                <span>{studioLightMode === 'renderF9' ? 'Ánh sáng F9' : 'Ánh sáng ngày'}</span>
              </button>

              <button
                type="button"
                onClick={handleExportRenderPng}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer whitespace-nowrap shrink-0"
              >
                <Camera className="w-3.5 h-3.5" />
                <span>Render PNG</span>
              </button>

              <button
                type="button"
                onClick={handleExportMsFile}
                title="Tải file .ms dùng trong 3ds Max 10"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-white/10 text-slate-200 text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Tải .MS</span>
              </button>

              {onSendToChat && (
                <button
                  type="button"
                  onClick={() => {
                    const ctx = threeRef.current;
                    if (!ctx) return;
                    ctx.renderer.render(ctx.scene, ctx.camera);
                    const url = ctx.renderer.domElement.toDataURL('image/png');
                    onSendToChat(
                      `Đây là ảnh render 3D từ MAXScript (${selectedPartLabel}), hãy nhận xét hoặc gợi ý chỉnh vật liệu & ánh sáng cho đẹp hơn:`,
                      url
                    );
                  }}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>Hỏi AI 3D</span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* MAXScript Paste & Run Editor Modal */}
      {showCodeModal && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-3 sm:p-5">
          <div className="w-full max-w-3xl max-h-[88vh] bg-[#141821] border border-white/15 rounded-2xl shadow-2xl flex flex-col overflow-hidden text-slate-100">
            <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs sm:text-sm font-bold">
                <FileCode2 className="w-4 h-4 text-sky-400" />
                <span>Dán Code MAXScript (Hỗ trợ 3ds Max 10: B, S, C, K, T, for, case, material)</span>
              </div>
              <button
                type="button"
                onClick={() => setShowCodeModal(false)}
                className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400 cursor-pointer"
                aria-label="Đóng trình soạn code MAXScript"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 flex-1 min-h-0 flex flex-col gap-2.5">
              <textarea
                value={draftCode}
                onChange={(e) => setDraftCode(e.target.value)}
                onKeyDown={(e) => {
                  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'e') {
                    e.preventDefault();
                    handleRunDraftCode();
                  }
                }}
                spellCheck={false}
                placeholder="Dán toàn bộ code MAXScript tại đây rồi bấm Chạy Code 3D (Ctrl + E)..."
                className="w-full h-[48vh] p-3.5 rounded-xl bg-[#0b0e14] border border-white/10 font-mono text-xs leading-relaxed text-emerald-300 outline-none focus:border-sky-500 resize-none"
              />
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
                <span>Mẹo: Nhấn Ctrl + E trong khung code để chạy dựng cảnh 3D ngay lập tức.</span>
                <span>Tự động bỏ qua phần chữ hướng dẫn bên dưới nếu bạn dán kèm.</span>
              </div>
            </div>

            <div className="px-4 py-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setDraftCode(DEFAULT_20_ARTWORKS_MAXSCRIPT)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Khôi phục 20 mẫu gốc</span>
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowCodeModal(false)}
                  className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold cursor-pointer"
                >
                  Đóng
                </button>
                <button
                  type="button"
                  onClick={handleRunDraftCode}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>Chạy Code 3D (Ctrl + E)</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
