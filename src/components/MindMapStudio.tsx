import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  GitFork,
  Sparkles,
  Search,
  Download,
  Copy,
  Check,
  ChevronDown,
  ChevronRight,
  Zap,
  AlertTriangle,
  Lightbulb,
  BookOpen,
  ArrowRight,
  RotateCw,
  X,
  Layers,
  ZoomIn,
  ZoomOut,
  ShieldCheck,
  Network,
  ListTree,
  Minimize2,
  Maximize2,
} from 'lucide-react';
import { GradeLevel, MindMapData, MindMapNode } from '../types';

interface MindMapStudioProps {
  currentGrade: GradeLevel;
  onSendToChat?: (text: string) => void;
  isDark: boolean;
}

// Built-in high-quality starter mindmaps for instant learning
const DEFAULT_PRESETS: Partial<Record<GradeLevel, MindMapData[]>> = {
  'Lớp 9': [
    {
      id: 'viet-toan-9',
      topic: 'Hệ thức Vi-ét & Phương trình bậc hai',
      grade: 'Lớp 9',
      subject: 'Toán học',
      centralTheme: 'HỆ THỨC VI-ÉT & PT BẬC HAI (TOÁN 9)',
      summary: 'Nền tảng 1.5 - 2.0 điểm trong đề thi vào 10, kết hợp điều kiện có nghiệm, biểu thức đối xứng và tham số m.',
      root: {
        id: 'root',
        title: 'Hệ thức Vi-ét & Phương trình bậc hai ax² + bx + c = 0 (a ≠ 0)',
        color: 'emerald',
        children: [
          {
            id: 'b1',
            title: '1. Điều kiện có nghiệm (Bắt buộc)',
            color: 'blue',
            icon: 'alert',
            description: 'Muốn áp dụng Vi-ét, phương trình trước hết phải có nghiệm.',
            children: [
              {
                id: 'b1-1',
                title: 'Tính biệt thức Delta (Δ)',
                description: 'Δ = b² - 4ac hoặc Δ\' = (b\')² - ac với b = 2b\'.',
                keyPoint: 'Có 2 nghiệm phân biệt: Δ > 0; Có nghiệm (kể cả nghiệm kép): Δ ≥ 0.',
                trapToAvoid: 'Bẫy thi vào 10: Quên xét hệ số a ≠ 0 khi đề bài cho a chứa tham số m!',
              },
              {
                id: 'b1-2',
                title: 'Xét dấu nghiệm',
                description: 'Hai nghiệm cùng dấu (P > 0), trái dấu (ac < 0), cùng dương, cùng âm.',
                keyPoint: 'Trái dấu chỉ cần a.c < 0 (không cần tính Δ vì Δ luôn dương).',
                trapToAvoid: 'Bẫy hay gặp: Khi xét 2 nghiệm cùng dương quên điều kiện Δ ≥ 0.',
              },
            ],
          },
          {
            id: 'b2',
            title: '2. Công thức Vi-ét cốt lõi',
            color: 'emerald',
            icon: 'star',
            description: 'Mối liên hệ mật thiết giữa các nghiệm và hệ số phương trình.',
            children: [
              {
                id: 'b2-1',
                title: 'Tổng và Tích hai nghiệm',
                description: 'S = x₁ + x₂ = -b/a; P = x₁.x₂ = c/a.',
                keyPoint: 'Nhớ câu thần chú: Tổng là -b trên a, Tích là c trên a.',
                trapToAvoid: 'Bẫy dấu trừ ở Tổng: Rất nhiều bạn quên đổi dấu hệ số b thành -b.',
              },
              {
                id: 'b2-2',
                title: 'Tìm 2 số khi biết Tổng & Tích',
                description: 'Nếu u + v = S và u.v = P thì u, v là nghiệm phương trình: X² - SX + P = 0.',
                keyPoint: 'Điều kiện để tồn tại 2 số: S² - 4P ≥ 0.',
                trapToAvoid: 'Bẫy thiếu kiểm tra điều kiện S² - 4P ≥ 0 dẫn đến kết luận sai.',
              },
            ],
          },
          {
            id: 'b3',
            title: '3. Các dạng biểu thức đối xứng',
            color: 'purple',
            icon: 'zap',
            description: 'Biến đổi mọi biểu thức x₁, x₂ về dạng chỉ chứa S và P.',
            children: [
              {
                id: 'b3-1',
                title: 'Biến đổi x₁² + x₂²',
                description: 'x₁² + x₂² = (x₁ + x₂)² - 2x₁x₂ = S² - 2P.',
                keyPoint: 'Công thức cơ bản nhất cần ghi nhớ nằm lòng.',
                trapToAvoid: 'Nhầm lẫn với (x₁ - x₂)².',
              },
              {
                id: 'b3-2',
                title: 'Biến đổi x₁³ + x₂³ & |x₁ - x₂|',
                description: 'x₁³ + x₂³ = S(S² - 3P); |x₁ - x₂| = √(S² - 4P).',
                keyPoint: 'Với hiệu tuyệt đối, bình phương hai vế rồi khai căn.',
                trapToAvoid: 'Quên đặt dấu giá trị tuyệt đối khi căn bậc hai của bình phương.',
              },
            ],
          },
          {
            id: 'b4',
            title: '4. Tìm m thỏa mãn hệ thức không đối xứng',
            color: 'amber',
            icon: 'target',
            description: 'Dạng bài phân loại điểm 9 - 10 trong đề thi tuyển sinh.',
            children: [
              {
                id: 'b4-1',
                title: 'Phương pháp giải hệ phương trình',
                description: 'Kết hợp hệ thức đề cho (vd: 2x₁ + 3x₂ = 5) với tổng x₁ + x₂ = S để giải tìm x₁, x₂ theo m.',
                keyPoint: 'Giải ra x₁, x₂ rồi thay vào phương trình tích P = x₁.x₂ để tìm m.',
                trapToAvoid: 'Tìm xong m BẮT BUỘC phải đối chiếu lại với điều kiện Δ ≥ 0 ban đầu!',
              },
              {
                id: 'b4-2',
                title: 'Hạ bậc nghiệm dựa vào phương trình gốc',
                description: 'Thay x₁ vào PT ban đầu: ax₁² = -bx₁ - c để hạ bậc các biểu thức mũ cao.',
                keyPoint: 'Bí kíp giải cực nhanh các bài toán chứa x₁² - 2mx₁...',
                trapToAvoid: 'Bẫy tính toán nhầm dấu khi chuyển vế.',
              },
            ],
          },
        ],
      },
      keyTakeaways: [
        'Bước 1 luôn luôn là: Tìm điều kiện để PT có nghiệm (a ≠ 0 và Δ ≥ 0).',
        'Bước 2: Viết hệ thức Vi-ét S = -b/a và P = c/a rõ ràng.',
        'Bước 3: Biến đổi biểu thức bài toán về S và P hoặc giải hệ.',
        'Bước 4: Luôn đối chiếu giá trị m vừa tìm được với điều kiện ở Bước 1.',
      ],
      examScore10Tips: [
        'Giám khảo trừ 0.25 - 0.5 điểm nếu không đối chiếu điều kiện a ≠ 0 và Δ ≥ 0.',
        'Dạng bài thực tế (chuyển động, năng suất) khi đưa về PT bậc hai phải đặt điều kiện chặt chẽ cho ẩn (x > 0, x thuộc N...).',
      ],
    },
    {
      id: 'van-9-truyen-kieu',
      topic: 'Truyện Kiều & Nghệ thuật miêu tả nội tâm (Ngữ văn 9)',
      grade: 'Lớp 9',
      subject: 'Ngữ Văn',
      centralTheme: 'NGHỆ THUẬT TRUYỆN KIỀU (NGỮ VĂN 9)',
      summary: 'Trọng tâm ôn thi vào 10 với các đoạn trích "Chị em Thúy Kiều", "Cảnh ngày xuân", "Kiều ở lầu Ngưng Bích".',
      root: {
        id: 'root',
        title: 'Truyện Kiều (Đại thi hào Nguyễn Du) - Kiến thức trọng tâm thi vào 10',
        color: 'rose',
        children: [
          {
            id: 'v1',
            title: '1. Giá trị hiện thực & Nhân đạo',
            color: 'rose',
            icon: 'book',
            description: 'Bản cáo trạng xã hội phong kiến bất công và tiếng nói bênh vực con người.',
            children: [
              {
                id: 'v1-1',
                title: 'Giá trị hiện thực sâu sắc',
                description: 'Phơi bày bộ mặt tàn bạo của quan lại phong kiến và sức mạnh hủy diệt của đồng tiền.',
                keyPoint: 'Đồng tiền làm tha hóa nhân cách và đẩy người lương thiện vào bước đường cùng.',
                trapToAvoid: 'Bẫy phân tích: Đừng chỉ kể lể cốt truyện, phải làm nổi bật mâu thuẫn giai cấp.',
              },
              {
                id: 'v1-2',
                title: 'Giá trị nhân đạo cao cả',
                description: 'Ngợi ca nhan sắc, tài hoa, phẩm hạnh; đồng cảm với nỗi đau của người phụ nữ.',
                keyPoint: 'Khát vọng tự do công lý và tình yêu tự do trong sáng qua nhân vật Thúy Kiều, Từ Hải.',
                trapToAvoid: 'Bẫy thiếu liên hệ tư tưởng nhân đạo của Nguyễn Du với thời đại.',
              },
            ],
          },
          {
            id: 'v2',
            title: '2. Đoạn trích: Kiều ở lầu Ngưng Bích',
            color: 'purple',
            icon: 'star',
            description: 'Đỉnh cao của bút pháp tả cảnh ngụ tình trong văn học trung đại.',
            children: [
              {
                id: 'v2-1',
                title: 'Cảnh ngộ cô đơn rợn ngợp',
                description: 'Khóa xuân tại lầu Ngưng Bích giữa non xa, trăng gần, cát vàng cồn nọ.',
                keyPoint: 'Không gian rợn ngợp đối lập với thân phận nhỏ bé, cô độc của nàng Kiều.',
                trapToAvoid: 'Nhầm lẫn giữa không gian thực và tâm trạng phản chiếu.',
              },
              {
                id: 'v2-2',
                title: 'Nỗi nhớ thương: Nhớ Kim Trọng trước, nhớ Cha Mẹ sau',
                description: 'Nguyễn Du miêu tả tâm lý cực kỳ tinh tế và hợp lý với hoàn cảnh nàng Kiều.',
                keyPoint: 'Nhớ Kim Trọng vì cảm giác mang tội phụ tình; Nhớ cha mẹ bằng chữ "xót" đau đớn.',
                trapToAvoid: 'Bẫy trừ điểm: Phải giải thích vì sao Kiều nhớ người yêu trước (do mặc cảm phụ lời thề).',
              },
              {
                id: 'v2-3',
                title: 'Bút pháp Tả cảnh ngụ tình (Điệp từ "Buồn trông")',
                description: '4 cặp câu lục bát điệp từ "Buồn trông" vẽ nên 4 bức tranh tâm trạng.',
                keyPoint: 'Cửa bể thuyền ai -> Ngọn nước hoa trôi -> Nội cỏ rầu rầu -> Gió cuốn mặt duềnh.',
                trapToAvoid: 'Bỏ quên phân tích từ láy và các hình ảnh ẩn dụ biểu tượng.',
              },
            ],
          },
          {
            id: 'v3',
            title: '3. Nghệ thuật ước lệ tượng trưng',
            color: 'teal',
            icon: 'zap',
            description: 'Quy phạm nghệ thuật trung đại qua ngòi bút bậc thầy của Nguyễn Du.',
            children: [
              {
                id: 'v3-1',
                title: 'Miêu tả Vân và Kiều ("Chị em Thúy Kiều")',
                description: 'Vân: Đoan trang, trăng tròn, mây thua nước tóc. Kiều: Làn thu thủy, nét xuân sơn, hoa ghen liễu hờn.',
                keyPoint: 'Dự báo số phận: Vân êm đềm bình yên; Kiều phong trần trắc trở số kiếp đoạn trường.',
                trapToAvoid: 'Quên từ khóa "Hoa ghen - Liễu hờn" thể hiện sự đố kỵ của tạo hóa với Kiều.',
              },
            ],
          },
        ],
      },
      keyTakeaways: [
        'Nắm vững bút pháp Tả cảnh ngụ tình và nghệ thuật ước lệ tượng trưng.',
        'Học thuộc các dẫn chứng then chốt trong "Kiều ở lầu Ngưng Bích".',
        'Cấu trúc đoạn văn phân tích: Dẫn dắt -> Trích thơ -> Phân tích từ ngữ/nghệ thuật -> Khái quát tâm trạng.',
      ],
      examScore10Tips: [
        'Muốn đạt 9.5+ môn Văn, phải liên hệ so sánh tâm trạng Kiều với ca dao dân ca hoặc thơ mới (Huy Cận, Chế Lan Viên).',
        'Mở bài gián tiếp bằng nhận định của Mộng Liên Đường hay Hoài Thanh tạo ấn tượng tuyệt đối với giám khảo.',
      ],
    },
  ],
  'Lớp 8': [
    {
      id: 'khtn-8-mol',
      topic: 'Mol & Các định luật hóa học trọng tâm (KHTN 8)',
      grade: 'Lớp 8',
      subject: 'KHTN',
      centralTheme: 'MOL & TÍNH TOÁN HÓA HỌC (KHTN 8)',
      summary: 'Khái niệm nền tảng xuyên suốt cấp 2 và cấp 3: Mol, Thể tích khí, Nồng độ phần trăm (C%) và Nồng độ mol (CM).',
      root: {
        id: 'root',
        title: 'Hệ thống công thức Mol & Định luật bảo toàn khối lượng (KHTN 8)',
        color: 'blue',
        children: [
          {
            id: 'm1',
            title: '1. Khái niệm Mol & Khối lượng Mol',
            color: 'blue',
            icon: 'star',
            description: 'Đơn vị đo lượng chất chứa 6,022.10²³ hạt vi mô.',
            children: [
              {
                id: 'm1-1',
                title: 'Công thức n = m / M',
                description: 'n (mol): số mol; m (g): khối lượng chất; M (g/mol): khối lượng mol.',
                keyPoint: 'Biến đổi tương đương: m = n.M và M = m / n.',
                trapToAvoid: 'Nhầm lẫn đơn vị m (phải đổi ra gam, không dùng kg).',
              },
            ],
          },
          {
            id: 'm2',
            title: '2. Thể tích khí ở đktc chuẩn mới (25°C, 1 bar)',
            color: 'emerald',
            icon: 'zap',
            description: 'Chương trình mới: 1 mol khí ở điều kiện chuẩn chiếm 24,79 lít (không dùng 22,4 lít cũ).',
            children: [
              {
                id: 'm2-1',
                title: 'Công thức: V = n × 24,79 (lít)',
                description: 'Suy ra n = V / 24,79.',
                keyPoint: 'LƯU Ý LỚN: Luôn dùng số 24,79 theo SGK KHTN mới!',
                trapToAvoid: 'Bẫy mất điểm: Dùng nhầm số 22,4 lít của sách giáo khoa cũ.',
              },
            ],
          },
          {
            id: 'm3',
            title: '3. Nồng độ dung dịch (C% & CM)',
            color: 'amber',
            icon: 'target',
            description: 'Tính toán chất tan trong nước và dung môi.',
            children: [
              {
                id: 'm3-1',
                title: 'Nồng độ phần trăm C% = (m_ct / m_dd) × 100%',
                description: 'm_dd = m_ct + m_dm (khối lượng dung dịch = chất tan + dung môi).',
                keyPoint: 'Khi thêm nước vào dung dịch, m_ct không đổi nhưng m_dd tăng.',
                trapToAvoid: 'Quên cộng khối lượng nước vào m_dd khi hòa tan chất.',
              },
              {
                id: 'm3-2',
                title: 'Nồng độ mol CM = n / V (mol/lít hoặc M)',
                description: 'V là thể tích dung dịch tính bằng LÍT.',
                keyPoint: 'Nếu đề cho ml, bắt buộc phải chia cho 1000 để đổi ra lít trước.',
                trapToAvoid: 'Quên đổi đơn vị ml sang lít.',
              },
            ],
          },
        ],
      },
      keyTakeaways: [
        'Bước 1: Luôn đổi các đại lượng đề bài cho ra Số mol (n).',
        'Bước 2: Viết và cân bằng phương trình hóa học chính xác.',
        'Bước 3: Dựa vào tỉ lệ mol trên phương trình để tìm số mol chất cần tính.',
      ],
      examScore10Tips: [
        'Với bài toán cho số liệu của cả 2 chất tham gia, BẮT BUỘC phải lập tỉ lệ so sánh xem chất nào dư, tính theo chất hết.',
      ],
    },
  ],
  'Lớp 7': [
    {
      id: 'toan-7-tam-giac',
      topic: 'Các trường hợp bằng nhau của Tam giác (Toán 7)',
      grade: 'Lớp 7',
      subject: 'Toán học',
      centralTheme: 'TAM GIÁC BẰNG NHAU (TOÁN 7)',
      summary: 'Nền tảng chứng minh hình học phẳng cấp 2: c-c-c, c-g-c, g-c-g và các trường hợp của tam giác vuông.',
      root: {
        id: 'root',
        title: 'Các trường hợp bằng nhau của tam giác thường & tam giác vuông',
        color: 'emerald',
        children: [
          {
            id: 't1',
            title: '1. Tam giác thường (3 trường hợp)',
            color: 'blue',
            icon: 'star',
            description: 'Các điều kiện cần và đủ để hai tam giác trùng khít lên nhau.',
            children: [
              {
                id: 't1-1',
                title: 'Cạnh - Cạnh - Cạnh (c-c-c)',
                description: 'Ba cạnh của tam giác này bằng ba cạnh của tam giác kia.',
                keyPoint: 'Chỉ cần chỉ ra 3 cặp cạnh tương ứng bằng nhau.',
                trapToAvoid: 'Viết sai thứ tự đỉnh tương ứng khi kết luận hai tam giác bằng nhau.',
              },
              {
                id: 't1-2',
                title: 'Cạnh - Góc - Cạnh (c-g-c)',
                description: 'Hai cạnh và GÓC XEN GIỮA của tam giác này bằng hai cạnh và góc xen giữa của tam giác kia.',
                keyPoint: 'Góc bắt buộc phải nằm kẹp giữa 2 cạnh.',
                trapToAvoid: 'Bẫy kinh điển: Chọn góc KHÔNG xen giữa dẫn đến chứng minh vô giá trị!',
              },
              {
                id: 't1-3',
                title: 'Góc - Cạnh - Góc (g-c-g)',
                description: 'Một cạnh và HAI GÓC KỀ của tam giác này bằng một cạnh và hai góc kề của tam giác kia.',
                keyPoint: 'Cạnh phải là cạnh kề của hai góc đó.',
                trapToAvoid: 'Nhầm lẫn vị trí cạnh kề.',
              },
            ],
          },
          {
            id: 't2',
            title: '2. Tam giác vuông (Trường hợp đặc biệt)',
            color: 'purple',
            icon: 'zap',
            description: 'Do đã có sẵn một góc vuông 90° nên chỉ cần 2 yếu tố tương ứng.',
            children: [
              {
                id: 't2-1',
                title: 'Cạnh huyền - Góc nhọn',
                description: 'Cạnh huyền và một góc nhọn bằng nhau.',
                keyPoint: 'Dùng rất phổ biến khi có phân giác hoặc đường cao.',
                trapToAvoid: 'Nhầm cạnh góc vuông với cạnh huyền.',
              },
              {
                id: 't2-2',
                title: 'Cạnh huyền - Cạnh góc vuông',
                description: 'Trường hợp mạnh nhất của tam giác vuông.',
                keyPoint: 'Chứng minh nhanh mà không cần biết số đo các góc.',
                trapToAvoid: 'Quên ghi rõ giả thiết tam giác vuông tại đâu.',
              },
            ],
          },
        ],
      },
      keyTakeaways: [
        'Vẽ hình chuẩn xác, ký hiệu rõ ràng các yếu tố bằng nhau lên hình vẽ.',
        'Ghi đúng thứ tự các đỉnh tương ứng: ΔABC = ΔA\'B\'C\'.',
        'Suy ra các cạnh tương ứng hoặc góc tương ứng để phục vụ câu hỏi tiếp theo.',
      ],
      examScore10Tips: [
        'Sau khi chứng minh tam giác bằng nhau, nhớ mở ngoặc ghi rõ căn cứ: (hai cạnh tương ứng) hoặc (hai góc tương ứng).',
      ],
    },
  ],
  'Lớp 6': [
    {
      id: 'toan-6-so-nguyen',
      topic: 'Tập hợp Số nguyên & Quy tắc dấu (Toán 6)',
      grade: 'Lớp 6',
      subject: 'Toán học',
      centralTheme: 'SỐ NGUYÊN & QUY TẮC DẤU (TOÁN 6)',
      summary: 'Bước ngoặt lớn từ số tự nhiên sang số nguyên âm, số nguyên dương và các quy tắc phá ngoặc đổi dấu.',
      root: {
        id: 'root',
        title: 'Tập hợp số nguyên Z & Các phép tính (Toán 6)',
        color: 'emerald',
        children: [
          {
            id: 'z1',
            title: '1. Khái niệm Số nguyên',
            color: 'blue',
            icon: 'star',
            description: 'Z = {..., -3, -2, -1, 0, 1, 2, 3, ...}',
            children: [
              {
                id: 'z1-1',
                title: 'Số 0 đặc biệt',
                description: 'Số 0 không phải là số nguyên dương, cũng không phải là số nguyên âm.',
                keyPoint: 'Số 0 là ranh giới trên trục số.',
                trapToAvoid: 'Bẫy trắc nghiệm: Nói "số 0 là số nguyên dương" là SAI!',
              },
              {
                id: 'z1-2',
                title: 'Số đối',
                description: 'Số đối của a là -a; Số đối của 0 là 0.',
                keyPoint: 'Hai số đối nhau có tổng bằng 0: a + (-a) = 0.',
                trapToAvoid: 'Nhầm số đối với giá trị tuyệt đối.',
              },
            ],
          },
          {
            id: 'z2',
            title: '2. Quy tắc dấu trong Nhân & Chia',
            color: 'amber',
            icon: 'zap',
            description: 'Cùng dấu thành DƯƠNG (+), khác dấu thành ÂM (-).',
            children: [
              {
                id: 'z2-1',
                title: 'Cùng dấu',
                description: '(+) . (+) = (+) và (-) . (-) = (+)',
                keyPoint: 'Âm nhân Âm ra Dương!',
                trapToAvoid: 'Rất nhiều học sinh lớp 6 nhầm lẫn (-) . (-) = (-).',
              },
              {
                id: 'z2-2',
                title: 'Khác dấu',
                description: '(+) . (-) = (-) và (-) . (+) = (-)',
                keyPoint: 'Tích chứa số lẻ thừa số nguyên âm thì mang dấu âm.',
                trapToAvoid: 'Bỏ sót dấu âm khi tính toán chuỗi nhiều phép nhân.',
              },
            ],
          },
          {
            id: 'z3',
            title: '3. Quy tắc dấu ngoặc',
            color: 'rose',
            icon: 'alert',
            description: 'Quy tắc vàng của đại số THCS.',
            children: [
              {
                id: 'z3-1',
                title: 'Đằng trước ngoặc có dấu CỘNG (+)',
                description: 'Giữ nguyên dấu của các số hạng bên trong ngoặc.',
                keyPoint: '+(a - b + c) = a - b + c',
                trapToAvoid: 'Tự ý đổi dấu khi trước ngoặc là dấu cộng.',
              },
              {
                id: 'z3-2',
                title: 'Đằng trước ngoặc có dấu TRỪ (-)',
                description: 'BẮT BUỘC ĐỔI DẤU tất cả các số hạng trong ngoặc.',
                keyPoint: '-(a - b + c) = -a + b - c',
                trapToAvoid: 'Bẫy kinh điển: Chỉ đổi dấu số hạng đầu tiên mà quên đổi dấu các số hạng phía sau!',
              },
            ],
          },
        ],
      },
      keyTakeaways: [
        'Âm nhân âm ra dương, âm nhân dương ra âm.',
        'Bỏ ngoặc có dấu trừ đằng trước phải đổi toàn bộ dấu bên trong.',
        'Ưu tiên tính toán trong ngoặc hoặc ghép các số hạng đối nhau bằng 0.',
      ],
      examScore10Tips: [
        'Khi giải bài toán tìm x: Nhớ cẩn thận chuyển vế phải ĐỔI DẤU. Chuyển vế không đổi dấu là mất điểm 10 ngay lập tức!',
      ],
    },
  ],
};

const SUBJECT_OPTIONS = [
  'Tất cả',
  'Toán học',
  'Ngữ văn',
  'Khoa học Tự nhiên',
  'Tiếng Anh',
  'Lịch sử & Địa lí',
  'Tin học & GDCD',
];

interface SvgBranchPalette {
  stroke: string;
  badgeFill: string;
  lightFill: string;
  darkFill: string;
  lightBorder: string;
  darkBorder: string;
  lightTitle: string;
  darkTitle: string;
  leafLightFill: string;
  leafDarkFill: string;
}

const SVG_PALETTE: Record<string, SvgBranchPalette> = {
  emerald: {
    stroke: '#10b981',
    badgeFill: '#059669',
    lightFill: '#ecfdf5',
    darkFill: '#064e3b',
    lightBorder: '#34d399',
    darkBorder: '#10b981',
    lightTitle: '#065f46',
    darkTitle: '#a7f3d0',
    leafLightFill: '#ffffff',
    leafDarkFill: '#18181b',
  },
  blue: {
    stroke: '#3b82f6',
    badgeFill: '#2563eb',
    lightFill: '#eff6ff',
    darkFill: '#1e3a8a',
    lightBorder: '#60a5fa',
    darkBorder: '#3b82f6',
    lightTitle: '#1e40af',
    darkTitle: '#bfdbfe',
    leafLightFill: '#ffffff',
    leafDarkFill: '#18181b',
  },
  purple: {
    stroke: '#a855f7',
    badgeFill: '#7c3aed',
    lightFill: '#faf5ff',
    darkFill: '#4c1d95',
    lightBorder: '#c084fc',
    darkBorder: '#a855f7',
    lightTitle: '#6b21a8',
    darkTitle: '#e9d5ff',
    leafLightFill: '#ffffff',
    leafDarkFill: '#18181b',
  },
  amber: {
    stroke: '#f59e0b',
    badgeFill: '#d97706',
    lightFill: '#fffbeb',
    darkFill: '#78350f',
    lightBorder: '#fbbf24',
    darkBorder: '#f59e0b',
    lightTitle: '#92400e',
    darkTitle: '#fde68a',
    leafLightFill: '#ffffff',
    leafDarkFill: '#18181b',
  },
  rose: {
    stroke: '#f43f5e',
    badgeFill: '#e11d48',
    lightFill: '#fff1f2',
    darkFill: '#881337',
    lightBorder: '#fb7185',
    darkBorder: '#f43f5e',
    lightTitle: '#9f1239',
    darkTitle: '#fecdd3',
    leafLightFill: '#ffffff',
    leafDarkFill: '#18181b',
  },
  teal: {
    stroke: '#14b8a6',
    badgeFill: '#0d9488',
    lightFill: '#f0fdfa',
    darkFill: '#134e4a',
    lightBorder: '#2dd4bf',
    darkBorder: '#14b8a6',
    lightTitle: '#115e59',
    darkTitle: '#99f6e4',
    leafLightFill: '#ffffff',
    leafDarkFill: '#18181b',
  },
  indigo: {
    stroke: '#6366f1',
    badgeFill: '#4f46e5',
    lightFill: '#eef2ff',
    darkFill: '#312e81',
    lightBorder: '#818cf8',
    darkBorder: '#6366f1',
    lightTitle: '#3730a3',
    darkTitle: '#c7d2fe',
    leafLightFill: '#ffffff',
    leafDarkFill: '#18181b',
  },
};

const FALLBACK_BRANCH_COLORS = ['emerald', 'blue', 'purple', 'amber', 'rose', 'teal'];

function wrapSvgText(text: string, maxChars: number, maxLines: number): string[] {
  const cleaned = (text || '').replace(/\s+/g, ' ').trim();
  if (!cleaned) return [''];
  const words = cleaned.split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxChars) {
      current = candidate;
    } else {
      if (current) {
        lines.push(current);
        current = word;
      } else {
        lines.push(word.slice(0, maxChars - 1) + '…');
        current = '';
      }
      if (lines.length >= maxLines) break;
    }
  }

  if (current && lines.length < maxLines) {
    lines.push(current);
  } else if (current && lines.length === maxLines) {
    const last = lines[maxLines - 1];
    lines[maxLines - 1] = last.length > maxChars - 2 ? `${last.slice(0, maxChars - 2)}…` : `${last}…`;
  }

  return lines.slice(0, maxLines);
}

type DisplayMode = 'radial' | 'tree';

interface PositionedBranchLayout {
  branch: MindMapNode;
  palette: SvgBranchPalette;
  index: number;
  side: 'left' | 'right';
  branchX: number;
  branchY: number;
  branchW: number;
  branchH: number;
  branchLines: string[];
  isCollapsed: boolean;
  leaves: Array<{
    node: MindMapNode;
    x: number;
    y: number;
    w: number;
    h: number;
    lines: string[];
  }>;
}

export const MindMapStudio: React.FC<MindMapStudioProps> = ({
  currentGrade,
  onSendToChat,
  isDark,
}) => {
  const [mindMap, setMindMap] = useState<MindMapData>(() => {
    const list = DEFAULT_PRESETS[currentGrade] || DEFAULT_PRESETS['Lớp 9']!;
    return list[0];
  });

  const [searchTopic, setSearchTopic] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('Tất cả');
  const [loading, setLoading] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [exportingPng, setExportingPng] = useState(false);
  const [collapsedBranches, setCollapsedBranches] = useState<Record<string, boolean>>({});
  const [inspectedNode, setInspectedNode] = useState<MindMapNode | null>(null);
  const [copiedOutline, setCopiedOutline] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [displayMode, setDisplayMode] = useState<DisplayMode>('radial');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [verifyFeedback, setVerifyFeedback] = useState<{
    summary: string;
    addedCount: number;
  } | null>(null);

  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    const presetsForGrade = DEFAULT_PRESETS[currentGrade];
    if (presetsForGrade && presetsForGrade.length > 0) {
      setMindMap(presetsForGrade[0]);
      setCollapsedBranches({});
      setVerifyFeedback(null);
    }
  }, [currentGrade]);

  const toggleBranch = (id: string) => {
    setCollapsedBranches((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const branches = mindMap.root.children || [];
  const allCollapsed =
    branches.length > 0 && branches.every((b) => Boolean(collapsedBranches[b.id]));

  const handleToggleAllBranches = () => {
    if (allCollapsed) {
      setCollapsedBranches({});
    } else {
      const next: Record<string, boolean> = {};
      branches.forEach((b) => {
        next[b.id] = true;
      });
      setCollapsedBranches(next);
    }
  };

  const handleGenerateMindMap = async (customTopic?: string) => {
    const topicToUse = (customTopic || searchTopic).trim();
    if (!topicToUse) return;

    setLoading(true);
    setErrorMsg(null);
    setVerifyFeedback(null);
    try {
      const res = await fetch('/api/mindmap/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          grade: currentGrade,
          subject: selectedSubject === 'Tất cả' ? 'Tổng hợp theo chương trình GDPT 2018' : selectedSubject,
          topic: topicToUse,
        }),
      });
      const data = await res.json();
      if (data.success && data.mindmap) {
        setMindMap(data.mindmap);
        setCollapsedBranches({});
      } else {
        setErrorMsg(data.error || 'Không thể tạo sơ đồ tư duy lúc này. Vui lòng thử lại.');
      }
    } catch {
      setErrorMsg('Lỗi kết nối máy chủ AI. Vui lòng kiểm tra mạng và thử lại.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyAndSupplement = async () => {
    if (verifying || loading) return;
    setVerifying(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/mindmap/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mindmap: mindMap,
          grade: mindMap.grade || currentGrade,
        }),
      });
      const data = await res.json();
      if (data.success && data.mindmap) {
        setMindMap(data.mindmap);
        setVerifyFeedback({
          summary: data.reviewSummary || data.mindmap.verifiedNote || 'Đã rà soát chuẩn sách giáo khoa GDPT 2018.',
          addedCount: Number(data.addedPointsCount || 0),
        });
      } else {
        setErrorMsg(data.error || 'Không thể kiểm tra & bổ sung lúc này.');
      }
    } catch {
      setErrorMsg('Lỗi kết nối khi kiểm tra kiến thức. Vui lòng thử lại.');
    } finally {
      setVerifying(false);
    }
  };

  const handleExportPng = () => {
    if (!svgRef.current || exportingPng) return;
    setExportingPng(true);
    try {
      const svgEl = svgRef.current;
      const vb = svgEl.viewBox.baseVal;
      const width = vb && vb.width ? vb.width : 1320;
      const height = vb && vb.height ? vb.height : 760;

      const clone = svgEl.cloneNode(true) as SVGSVGElement;
      clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
      clone.setAttribute('width', String(width));
      clone.setAttribute('height', String(height));

      const serializer = new XMLSerializer();
      const svgString = serializer.serializeToString(clone);
      const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(svgBlob);

      const img = new Image();
      img.onload = () => {
        const scale = 2;
        const canvas = document.createElement('canvas');
        canvas.width = width * scale;
        canvas.height = height * scale;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.fillStyle = isDark ? '#0f172a' : '#f8fafc';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.scale(scale, scale);
          ctx.drawImage(img, 0, 0, width, height);
          const pngUrl = canvas.toDataURL('image/png', 1.0);
          const a = document.createElement('a');
          const safeSlug = (mindMap.topic || 'so-do-tu-duy')
            .toLowerCase()
            .replace(/[^a-z0-9\u00C0-\u1EF9]+/gi, '-')
            .replace(/^-+|-+$/g, '')
            .slice(0, 48);
          a.href = pngUrl;
          a.download = `so-do-tu-duy-${safeSlug || 'max10'}.png`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
        }
        URL.revokeObjectURL(url);
        setExportingPng(false);
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        setErrorMsg('Trình duyệt không thể xuất ảnh PNG lúc này.');
        setExportingPng(false);
      };
      img.src = url;
    } catch {
      setErrorMsg('Không thể xuất ảnh PNG.');
      setExportingPng(false);
    }
  };

  const handleCopyOutline = () => {
    let outline = `# ${mindMap.centralTheme}\n> Khối lớp: ${mindMap.grade} | Môn: ${mindMap.subject}\n> Tóm tắt: ${mindMap.summary}\n\n`;
    (mindMap.root.children || []).forEach((branch, idx) => {
      outline += `## ${idx + 1}. ${branch.title}\n`;
      if (branch.description) outline += `   - Mô tả: ${branch.description}\n`;
      (branch.children || []).forEach((sub) => {
        outline += `   ### • ${sub.title}\n`;
        if (sub.description) outline += `      - Chi tiết: ${sub.description}\n`;
        if (sub.keyPoint) outline += `      - Ý cốt lõi: ${sub.keyPoint}\n`;
        if (sub.trapToAvoid) outline += `      - Bẫy đề thi: ${sub.trapToAvoid}\n`;
      });
      outline += `\n`;
    });

    outline += `## BÍ KÍP ĐIỂM 10:\n`;
    mindMap.examScore10Tips.forEach((tip) => {
      outline += `- ${tip}\n`;
    });

    navigator.clipboard.writeText(outline);
    setCopiedOutline(true);
    setTimeout(() => setCopiedOutline(false), 2000);
  };

  const handleAskAITutor = (nodeTitle: string) => {
    if (onSendToChat) {
      onSendToChat(
        `Hãy hướng dẫn chi tiết và chỉ ra bài tập điểm 10 về phần: "${nodeTitle}" trong sơ đồ tư duy ${mindMap.centralTheme}`
      );
    }
  };

  // Pure-Vector SVG Geometry Layout Engine (Zero overlapping, crisp Vietnamese wrapping)
  const svgGeometry = useMemo(() => {
    const rootLines = wrapSvgText(mindMap.root.title || mindMap.centralTheme, 24, 3);
    const rootW = 248;
    const rootH = Math.max(82, 46 + rootLines.length * 20);
    const leafGap = 14;
    const groupGap = 28;
    const paddingY = 46;

    if (displayMode === 'tree') {
      const svgW = 1280;
      const rootX = 44;
      const branchX = 368;
      const leafX = 688;
      const branchW = 242;
      const leafW = 540;

      const blocks = branches.map((branch, idx) => {
        const colorKey = branch.color || FALLBACK_BRANCH_COLORS[idx % FALLBACK_BRANCH_COLORS.length];
        const palette = SVG_PALETTE[colorKey] || SVG_PALETTE.emerald;
        const branchLines = wrapSvgText(branch.title, 24, 3);
        const branchH = Math.max(58, 28 + branchLines.length * 19);
        const isCollapsed = Boolean(collapsedBranches[branch.id]);
        const children = isCollapsed ? [] : branch.children || [];

        const leafSpecs = children.map((sub) => {
          const lines = wrapSvgText(sub.title, 54, 2);
          const h = Math.max(42, 20 + lines.length * 18);
          return { node: sub, lines, h };
        });

        const leavesTotalH =
          leafSpecs.length > 0
            ? leafSpecs.reduce((acc, s) => acc + s.h, 0) + (leafSpecs.length - 1) * leafGap
            : 0;
        const blockH = Math.max(branchH, leavesTotalH);

        return {
          branch,
          palette,
          index: idx,
          branchLines,
          branchH,
          isCollapsed,
          leafSpecs,
          leavesTotalH,
          blockH,
        };
      });

      const contentH =
        blocks.length > 0
          ? blocks.reduce((acc, b) => acc + b.blockH, 0) + (blocks.length - 1) * groupGap
          : rootH;
      const svgH = Math.max(540, contentH + paddingY * 2);
      const rootY = (svgH - rootH) / 2;

      let cursorY = paddingY + (svgH - paddingY * 2 - contentH) / 2;
      const positioned: PositionedBranchLayout[] = blocks.map((b) => {
        const branchY = cursorY + (b.blockH - b.branchH) / 2;
        let leafY = cursorY + (b.blockH - b.leavesTotalH) / 2;

        const leaves = b.leafSpecs.map((spec) => {
          const item = {
            node: spec.node,
            x: leafX,
            y: leafY,
            w: leafW,
            h: spec.h,
            lines: spec.lines,
          };
          leafY += spec.h + leafGap;
          return item;
        });

        cursorY += b.blockH + groupGap;
        return {
          branch: b.branch,
          palette: b.palette,
          index: b.index,
          side: 'right',
          branchX,
          branchY,
          branchW,
          branchH: b.branchH,
          branchLines: b.branchLines,
          isCollapsed: b.isCollapsed,
          leaves,
        };
      });

      return { svgW, svgH, rootX, rootY, rootW, rootH, rootLines, positioned };
    }

    // Radial Balanced Two-Hemisphere Mode ('radial')
    const svgW = 1360;
    const branchW = 216;
    const leafW = 264;
    const rightBranchX = 834;
    const rightLeafX = 1076;
    const leftBranchX = 310;
    const leftLeafX = 20;

    const buildGroup = (indices: number[], side: 'left' | 'right') => {
      return indices.map((idx) => {
        const branch = branches[idx];
        const colorKey = branch.color || FALLBACK_BRANCH_COLORS[idx % FALLBACK_BRANCH_COLORS.length];
        const palette = SVG_PALETTE[colorKey] || SVG_PALETTE.emerald;
        const branchLines = wrapSvgText(branch.title, 21, 3);
        const branchH = Math.max(58, 28 + branchLines.length * 19);
        const isCollapsed = Boolean(collapsedBranches[branch.id]);
        const children = isCollapsed ? [] : branch.children || [];

        const leafSpecs = children.map((sub) => {
          const lines = wrapSvgText(sub.title, 27, 3);
          const h = Math.max(44, 20 + lines.length * 17);
          return { node: sub, lines, h };
        });

        const leavesTotalH =
          leafSpecs.length > 0
            ? leafSpecs.reduce((acc, s) => acc + s.h, 0) + (leafSpecs.length - 1) * leafGap
            : 0;
        const blockH = Math.max(branchH, leavesTotalH);

        return {
          branch,
          palette,
          index: idx,
          side,
          branchLines,
          branchH,
          isCollapsed,
          leafSpecs,
          leavesTotalH,
          blockH,
        };
      });
    };

    const rightIndices: number[] = [];
    const leftIndices: number[] = [];
    branches.forEach((_, idx) => {
      if (idx % 2 === 0) rightIndices.push(idx);
      else leftIndices.push(idx);
    });

    const rightBlocks = buildGroup(rightIndices, 'right');
    const leftBlocks = buildGroup(leftIndices, 'left');

    const measureColumn = (cols: typeof rightBlocks) =>
      cols.length > 0
        ? cols.reduce((acc, b) => acc + b.blockH, 0) + (cols.length - 1) * groupGap
        : rootH;

    const rightTotalH = measureColumn(rightBlocks);
    const leftTotalH = measureColumn(leftBlocks);
    const maxColH = Math.max(rightTotalH, leftTotalH, rootH);
    const svgH = Math.max(580, maxColH + paddingY * 2);
    const rootX = (svgW - rootW) / 2;
    const rootY = (svgH - rootH) / 2;

    const placeColumn = (
      cols: typeof rightBlocks,
      colTotalH: number,
      branchX: number,
      leafX: number
    ): PositionedBranchLayout[] => {
      let cursorY = (svgH - colTotalH) / 2;
      return cols.map((b) => {
        const branchY = cursorY + (b.blockH - b.branchH) / 2;
        let leafY = cursorY + (b.blockH - b.leavesTotalH) / 2;

        const leaves = b.leafSpecs.map((spec) => {
          const item = {
            node: spec.node,
            x: leafX,
            y: leafY,
            w: leafW,
            h: spec.h,
            lines: spec.lines,
          };
          leafY += spec.h + leafGap;
          return item;
        });

        cursorY += b.blockH + groupGap;
        return {
          branch: b.branch,
          palette: b.palette,
          index: b.index,
          side: b.side,
          branchX,
          branchY,
          branchW,
          branchH: b.branchH,
          branchLines: b.branchLines,
          isCollapsed: b.isCollapsed,
          leaves,
        };
      });
    };

    const positioned = [
      ...placeColumn(rightBlocks, rightTotalH, rightBranchX, rightLeafX),
      ...placeColumn(leftBlocks, leftTotalH, leftBranchX, leftLeafX),
    ];

    return { svgW, svgH, rootX, rootY, rootW, rootH, rootLines, positioned };
  }, [mindMap, branches, collapsedBranches, displayMode]);

  const currentPresets = DEFAULT_PRESETS[currentGrade] || [];

  return (
    <div
      className={`flex flex-col min-h-[82vh] transition-colors rounded-2xl border select-none ${
        isDark ? 'bg-[#18181b] border-zinc-800 text-zinc-100' : 'bg-white border-slate-200 text-slate-900'
      }`}
    >
      {/* Top Banner & AI Generator Input */}
      <div className="p-4 md:p-5 border-b border-black/10 dark:border-zinc-800 shrink-0">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-semibold mb-1.5">
              <GitFork className="w-3.5 h-3.5" />
              <span>Sơ Đồ Tư Duy AI Vector · Chuẩn GDPT 2018 ({currentGrade})</span>
            </div>
            <h2 className="text-xl md:text-2xl font-bold tracking-tight">
              Hệ Thống Kiến Thức Bằng Sơ Đồ Tư Duy
            </h2>
            <p className="text-xs md:text-sm text-slate-500 dark:text-zinc-400">
              Vẽ trực tiếp bằng vector SVG sắc nét từ dữ liệu chuẩn SGK, hỗ trợ thu gọn nhánh, đổi kiểu bố cục và xuất ảnh PNG.
            </p>
          </div>

          {currentPresets.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 self-stretch lg:self-auto">
              <span className="text-xs text-slate-400 font-medium mr-1">Chủ đề mẫu:</span>
              {currentPresets.map((p) => {
                const isActive = mindMap.id === p.id;
                return (
                  <button
                    key={p.id}
                    onClick={() => {
                      setMindMap(p);
                      setCollapsedBranches({});
                      setVerifyFeedback(null);
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                      isActive
                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                        : isDark
                        ? 'bg-zinc-800 border-zinc-700 text-zinc-300 hover:text-white hover:border-emerald-500'
                        : 'bg-slate-100 border-slate-200 text-slate-700 hover:border-emerald-400'
                    }`}
                  >
                    {p.topic}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* AI Generator Input Bar with Subject Selector */}
        <div className="mt-4 pt-3 border-t border-black/5 dark:border-white/5 flex flex-col md:flex-row gap-2">
          <select
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
            aria-label="Chọn môn học"
            className={`px-3 py-2 text-xs md:text-sm rounded-xl border outline-none font-medium shrink-0 transition-all ${
              isDark
                ? 'bg-zinc-900 border-zinc-700 text-zinc-100 focus:border-emerald-500'
                : 'bg-slate-50 border-slate-300 text-slate-800 focus:border-emerald-500 focus:bg-white'
            }`}
          >
            {SUBJECT_OPTIONS.map((subj) => (
              <option key={subj} value={subj}>
                {subj}
              </option>
            ))}
          </select>

          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchTopic}
              onChange={(e) => setSearchTopic(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleGenerateMindMap()}
              placeholder="Nhập bài học cần vẽ sơ đồ (vd: Định lý Pytago, Chiếc lược ngà, Thì hiện tại hoàn thành...)"
              className={`w-full pl-9 pr-4 py-2 text-xs md:text-sm rounded-xl border outline-none transition-all ${
                isDark
                  ? 'bg-zinc-900 border-zinc-700 text-white placeholder-zinc-500 focus:border-emerald-500'
                  : 'bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400 focus:border-emerald-500 focus:bg-white'
              }`}
            />
          </div>

          <button
            onClick={() => handleGenerateMindMap()}
            disabled={loading || !searchTopic.trim()}
            className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all shrink-0 ${
              loading || !searchTopic.trim()
                ? 'bg-emerald-600/50 text-white/70 cursor-not-allowed'
                : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-xs cursor-pointer'
            }`}
          >
            {loading ? (
              <>
                <RotateCw className="w-3.5 h-3.5 animate-spin" />
                <span>Đang phân tích & vẽ SVG...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5" />
                <span>Tạo Sơ Đồ Bằng AI</span>
              </>
            )}
          </button>
        </div>

        {errorMsg && (
          <p className="text-xs text-rose-500 mt-2 font-medium flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
            <span>{errorMsg}</span>
          </p>
        )}

        {verifyFeedback && (
          <div
            className={`mt-2.5 px-3.5 py-2.5 rounded-xl border text-xs flex items-start justify-between gap-3 ${
              isDark
                ? 'bg-emerald-950/30 border-emerald-700/50 text-emerald-200'
                : 'bg-emerald-50 border-emerald-200 text-emerald-900'
            }`}
          >
            <div className="flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold">
                  Đã kiểm định kiến thức SGK
                  {verifyFeedback.addedCount > 0
                    ? ` · Đã bổ sung/chuẩn hóa ${verifyFeedback.addedCount} ý`
                    : ''}
                  :{' '}
                </span>
                <span>{verifyFeedback.summary}</span>
              </div>
            </div>
            <button
              onClick={() => setVerifyFeedback(null)}
              className="text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200 shrink-0"
              aria-label="Đóng thông báo kiểm tra"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Action Toolbar */}
      <div className="px-4 py-2.5 bg-black/5 dark:bg-white/5 flex flex-wrap items-center justify-between gap-2 border-b border-black/5 dark:border-white/5 text-xs">
        <div className="flex items-center gap-2 min-w-0">
          <span className="font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5 truncate">
            <Layers className="w-4 h-4 shrink-0" />
            <span className="truncate">{mindMap.centralTheme}</span>
          </span>
          <span className="text-slate-400 hidden lg:inline shrink-0">
            ({mindMap.grade} · {mindMap.subject})
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {/* Layout Mode Switcher */}
          <div
            className={`flex items-center rounded-lg p-0.5 border ${
              isDark ? 'bg-zinc-900 border-zinc-700' : 'bg-white border-slate-200'
            }`}
          >
            <button
              onClick={() => setDisplayMode('radial')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors ${
                displayMode === 'radial'
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
              }`}
              title="Sơ đồ tỏa tròn 2 bên"
            >
              <Network className="w-3.5 h-3.5" />
              <span>Tỏa tròn</span>
            </button>
            <button
              onClick={() => setDisplayMode('tree')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors ${
                displayMode === 'tree'
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
              }`}
              title="Sơ đồ cây phân cấp ngang"
            >
              <ListTree className="w-3.5 h-3.5" />
              <span>Cây ngang</span>
            </button>
          </div>

          {/* Collapse / Expand All Branches */}
          <button
            onClick={handleToggleAllBranches}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-[11px] font-medium transition-colors ${
              isDark
                ? 'bg-zinc-800 border-zinc-700 hover:bg-zinc-700 text-zinc-200'
                : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-700'
            }`}
            title={allCollapsed ? 'Mở rộng tất cả các nhánh' : 'Thu gọn tất cả các nhánh'}
          >
            {allCollapsed ? <Maximize2 className="w-3.5 h-3.5" /> : <Minimize2 className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{allCollapsed ? 'Mở tất cả' : 'Thu gọn'}</span>
          </button>

          {/* Zoom Controls */}
          <div className="flex items-center bg-black/5 dark:bg-white/5 rounded-lg p-0.5 border border-black/5 dark:border-white/5">
            <button
              onClick={() => setZoomLevel((z) => Math.max(0.6, Number((z - 0.1).toFixed(1))))}
              className="p-1 hover:bg-black/10 dark:hover:bg-white/10 rounded-md transition-colors"
              title="Thu nhỏ"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="px-1.5 text-[11px] font-mono tabular-nums">
              {Math.round(zoomLevel * 100)}%
            </span>
            <button
              onClick={() => setZoomLevel((z) => Math.min(1.6, Number((z + 0.1).toFixed(1))))}
              className="p-1 hover:bg-black/10 dark:hover:bg-white/10 rounded-md transition-colors"
              title="Phóng to"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setZoomLevel(1)}
              className="px-1.5 py-0.5 text-[10px] hover:bg-black/10 dark:hover:bg-white/10 rounded-md transition-colors"
              title="Khôi phục 100%"
            >
              100%
            </button>
          </div>

          {/* Fact-check & Supplement */}
          <button
            onClick={handleVerifyAndSupplement}
            disabled={verifying || loading}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border font-semibold transition-colors ${
              verifying
                ? 'bg-sky-600/60 text-white border-sky-500 cursor-wait'
                : isDark
                ? 'bg-sky-950/60 border-sky-700/70 text-sky-300 hover:bg-sky-900/70'
                : 'bg-sky-50 border-sky-200 text-sky-700 hover:bg-sky-100'
            }`}
            title="Kiểm tra độ chính xác theo SGK GDPT 2018 & bổ sung ý còn thiếu"
          >
            {verifying ? (
              <RotateCw className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <ShieldCheck className="w-3.5 h-3.5" />
            )}
            <span>{verifying ? 'Đang kiểm tra...' : 'Kiểm tra & Bổ sung ý'}</span>
          </button>

          {/* Export High-Res PNG */}
          <button
            onClick={handleExportPng}
            disabled={exportingPng}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border font-semibold transition-colors ${
              isDark
                ? 'bg-zinc-800 border-zinc-700 text-zinc-100 hover:bg-zinc-700'
                : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50'
            }`}
            title="Tải về máy ảnh PNG độ phân giải cao (2x)"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{exportingPng ? 'Đang xuất...' : 'Tải ảnh PNG'}</span>
          </button>

          {/* Copy Outline */}
          <button
            onClick={handleCopyOutline}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border transition-colors ${
              copiedOutline
                ? 'bg-emerald-500 text-white border-emerald-500'
                : isDark
                ? 'bg-zinc-800 border-zinc-700 hover:bg-zinc-700'
                : 'bg-white border-slate-200 hover:bg-slate-50'
            }`}
          >
            {copiedOutline ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Đã chép</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Chép dàn ý</span>
              </>
            )}
          </button>

          {/* Ask AI Tutor */}
          {onSendToChat && (
            <button
              onClick={() => handleAskAITutor(mindMap.topic)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold transition-colors shadow-2xs"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Hỏi Gia Sư</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Interactive Pure-Vector SVG Canvas */}
      <div
        className={`flex-1 overflow-auto p-3 md:p-5 ${
          isDark ? 'bg-[#0f172a]' : 'bg-slate-50/90'
        }`}
      >
        <div className="min-w-full flex flex-col items-center">
          <div
            style={{
              width: `${Math.round(svgGeometry.svgW * zoomLevel)}px`,
              maxWidth: zoomLevel <= 1 ? '100%' : 'none',
            }}
            className="transition-all duration-150"
          >
            <svg
              ref={svgRef}
              viewBox={`0 0 ${svgGeometry.svgW} ${svgGeometry.svgH}`}
              className={`w-full h-auto rounded-2xl border shadow-sm ${
                isDark ? 'border-slate-800 bg-[#0f172a]' : 'border-slate-200 bg-white'
              }`}
              role="img"
              aria-label={`Sơ đồ tư duy: ${mindMap.centralTheme}`}
            >
              <defs>
                <linearGradient id="mmStudioRootGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#059669" />
                  <stop offset="100%" stopColor="#0284c7" />
                </linearGradient>
                <pattern
                  id="mmDotGrid"
                  width="28"
                  height="28"
                  patternUnits="userSpaceOnUse"
                >
                  <circle
                    cx="2"
                    cy="2"
                    r="1"
                    fill={isDark ? '#1e293b' : '#e2e8f0'}
                  />
                </pattern>
              </defs>

              {/* Subtle dot grid background */}
              <rect
                x="0"
                y="0"
                width={svgGeometry.svgW}
                height={svgGeometry.svgH}
                fill={isDark ? '#0f172a' : '#ffffff'}
              />
              <rect
                x="0"
                y="0"
                width={svgGeometry.svgW}
                height={svgGeometry.svgH}
                fill="url(#mmDotGrid)"
                opacity="0.7"
              />

              {/* Curved Cubic Bézier Connector Lines: Root -> Branches -> Leaves */}
              {svgGeometry.positioned.map((bLayout) => {
                const startX =
                  bLayout.side === 'left'
                    ? svgGeometry.rootX
                    : svgGeometry.rootX + svgGeometry.rootW;
                const startY = svgGeometry.rootY + svgGeometry.rootH / 2;
                const endX =
                  bLayout.side === 'left'
                    ? bLayout.branchX + bLayout.branchW
                    : bLayout.branchX;
                const endY = bLayout.branchY + bLayout.branchH / 2;
                const ctrlOffset = Math.abs(endX - startX) * 0.48;
                const c1x = bLayout.side === 'left' ? startX - ctrlOffset : startX + ctrlOffset;
                const c2x = bLayout.side === 'left' ? endX + ctrlOffset : endX - ctrlOffset;

                return (
                  <g key={`edges-${bLayout.branch.id}`}>
                    <path
                      d={`M ${startX} ${startY} C ${c1x} ${startY}, ${c2x} ${endY}, ${endX} ${endY}`}
                      fill="none"
                      stroke={bLayout.palette.stroke}
                      strokeWidth="3.2"
                      strokeLinecap="round"
                      opacity="0.88"
                    />

                    {bLayout.leaves.map((leaf) => {
                      const lStartX =
                        bLayout.side === 'left'
                          ? bLayout.branchX
                          : bLayout.branchX + bLayout.branchW;
                      const lStartY = endY;
                      const lEndX =
                        bLayout.side === 'left' ? leaf.x + leaf.w : leaf.x;
                      const lEndY = leaf.y + leaf.h / 2;
                      const lCtrl = Math.abs(lEndX - lStartX) * 0.5;
                      const lc1x = bLayout.side === 'left' ? lStartX - lCtrl : lStartX + lCtrl;
                      const lc2x = bLayout.side === 'left' ? lEndX + lCtrl : lEndX - lCtrl;

                      return (
                        <path
                          key={`edge-${leaf.node.id}`}
                          d={`M ${lStartX} ${lStartY} C ${lc1x} ${lStartY}, ${lc2x} ${lEndY}, ${lEndX} ${lEndY}`}
                          fill="none"
                          stroke={bLayout.palette.stroke}
                          strokeWidth="2"
                          strokeLinecap="round"
                          opacity="0.72"
                        />
                      );
                    })}
                  </g>
                );
              })}

              {/* Central Root Node */}
              <g
                onClick={() => setInspectedNode(mindMap.root)}
                style={{ cursor: 'pointer' }}
              >
                <rect
                  x={svgGeometry.rootX}
                  y={svgGeometry.rootY}
                  width={svgGeometry.rootW}
                  height={svgGeometry.rootH}
                  rx="20"
                  fill="url(#mmStudioRootGrad)"
                  stroke={isDark ? '#34d399' : '#047857'}
                  strokeWidth="2.5"
                />
                <text
                  x={svgGeometry.rootX + svgGeometry.rootW / 2}
                  y={svgGeometry.rootY + 21}
                  textAnchor="middle"
                  fill="#d1fae5"
                  fontSize="10.5"
                  fontWeight="700"
                  fontFamily="Inter, system-ui, sans-serif"
                  letterSpacing="0.8"
                >
                  {`${mindMap.grade.toUpperCase()} · ${mindMap.subject.toUpperCase()}`}
                </text>
                <text
                  x={svgGeometry.rootX + svgGeometry.rootW / 2}
                  y={svgGeometry.rootY + 42}
                  textAnchor="middle"
                  fill="#ffffff"
                  fontSize="14.5"
                  fontWeight="800"
                  fontFamily="Inter, system-ui, sans-serif"
                >
                  {svgGeometry.rootLines.map((line, i) => (
                    <tspan
                      key={i}
                      x={svgGeometry.rootX + svgGeometry.rootW / 2}
                      dy={i === 0 ? 0 : 19}
                    >
                      {line}
                    </tspan>
                  ))}
                </text>
              </g>

              {/* Main Branches & Leaf Sub-nodes */}
              {svgGeometry.positioned.map((bLayout) => {
                const { branch, palette, branchX, branchY, branchW, branchH, branchLines } = bLayout;
                const childCount = branch.children?.length || 0;
                const toggleBtnX = bLayout.side === 'left' ? branchX : branchX + branchW;
                const toggleBtnY = branchY + branchH / 2;

                return (
                  <g key={branch.id}>
                    {/* Branch Card */}
                    <g
                      onClick={() => setInspectedNode(branch)}
                      style={{ cursor: 'pointer' }}
                    >
                      <rect
                        x={branchX}
                        y={branchY}
                        width={branchW}
                        height={branchH}
                        rx="14"
                        fill={isDark ? palette.darkFill : palette.lightFill}
                        stroke={isDark ? palette.darkBorder : palette.lightBorder}
                        strokeWidth="2"
                      />
                      {/* Number Badge */}
                      <circle
                        cx={branchX + 20}
                        cy={branchY + branchH / 2}
                        r="11"
                        fill={palette.badgeFill}
                      />
                      <text
                        x={branchX + 20}
                        y={branchY + branchH / 2 + 4}
                        textAnchor="middle"
                        fill="#ffffff"
                        fontSize="11"
                        fontWeight="800"
                        fontFamily="Inter, system-ui, sans-serif"
                      >
                        {bLayout.index + 1}
                      </text>
                      {/* Branch Title */}
                      <text
                        x={branchX + 40}
                        y={branchY + (branchH - (branchLines.length - 1) * 18) / 2 + 4}
                        fill={isDark ? palette.darkTitle : palette.lightTitle}
                        fontSize="13"
                        fontWeight="700"
                        fontFamily="Inter, system-ui, sans-serif"
                      >
                        {branchLines.map((line, i) => (
                          <tspan key={i} x={branchX + 40} dy={i === 0 ? 0 : 18}>
                            {line}
                          </tspan>
                        ))}
                      </text>
                    </g>

                    {/* Collapse / Expand Branch Circle Button */}
                    {childCount > 0 && (
                      <g
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleBranch(branch.id);
                        }}
                        style={{ cursor: 'pointer' }}
                      >
                        <circle
                          cx={toggleBtnX}
                          cy={toggleBtnY}
                          r="11"
                          fill={bLayout.isCollapsed ? palette.badgeFill : isDark ? '#1e293b' : '#ffffff'}
                          stroke={palette.stroke}
                          strokeWidth="2"
                        />
                        <text
                          x={toggleBtnX}
                          y={toggleBtnY + 4}
                          textAnchor="middle"
                          fill={bLayout.isCollapsed ? '#ffffff' : palette.stroke}
                          fontSize="12"
                          fontWeight="800"
                          fontFamily="Inter, system-ui, sans-serif"
                        >
                          {bLayout.isCollapsed ? `+${childCount}` : '−'}
                        </text>
                      </g>
                    )}

                    {/* Leaf Sub-nodes */}
                    {bLayout.leaves.map((leaf) => (
                      <g
                        key={leaf.node.id}
                        onClick={() => setInspectedNode(leaf.node)}
                        style={{ cursor: 'pointer' }}
                      >
                        <rect
                          x={leaf.x}
                          y={leaf.y}
                          width={leaf.w}
                          height={leaf.h}
                          rx="11"
                          fill={isDark ? palette.leafDarkFill : palette.leafLightFill}
                          stroke={isDark ? '#334155' : '#cbd5e1'}
                          strokeWidth="1.4"
                        />
                        <circle
                          cx={leaf.x + 14}
                          cy={leaf.y + leaf.h / 2}
                          r="4"
                          fill={palette.stroke}
                        />
                        <text
                          x={leaf.x + 25}
                          y={leaf.y + (leaf.h - (leaf.lines.length - 1) * 16) / 2 + 4}
                          fill={isDark ? '#e2e8f0' : '#1e293b'}
                          fontSize="12"
                          fontWeight="600"
                          fontFamily="Inter, system-ui, sans-serif"
                        >
                          {leaf.lines.map((line, i) => (
                            <tspan key={i} x={leaf.x + 25} dy={i === 0 ? 0 : 16}>
                              {line}
                            </tspan>
                          ))}
                        </text>
                      </g>
                    ))}
                  </g>
                );
              })}
            </svg>
          </div>

          <p className="mt-2.5 text-[11px] text-slate-500 dark:text-zinc-400 text-center">
            Mẹo: Nhấp vào từng ô trên sơ đồ để xem công thức/bẫy đề thi chi tiết, hoặc bấm nút (− / +) trên nhánh để thu gọn/mở rộng.
          </p>

          {/* Compact Summary & Exam Score 10 Takeaways */}
          <div className="w-full max-w-6xl mt-5 grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div
              className={`p-4 rounded-2xl border ${
                isDark
                  ? 'bg-zinc-900/90 border-zinc-800 text-zinc-200'
                  : 'bg-white border-slate-200 text-slate-800'
              }`}
            >
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-600 dark:text-emerald-400 mb-1.5">
                <BookOpen className="w-4 h-4" />
                <span>TÓM TẮT TRỌNG TÂM</span>
              </div>
              <p className="text-xs leading-relaxed text-slate-600 dark:text-zinc-300">
                {mindMap.summary}
              </p>
              {mindMap.textbookReference && (
                <p className="mt-2 text-[11px] font-medium text-slate-400">
                  Nguồn chuẩn: {mindMap.textbookReference}
                </p>
              )}
            </div>

            <div
              className={`p-4 rounded-2xl border ${
                isDark
                  ? 'bg-zinc-900/90 border-zinc-800 text-zinc-200'
                  : 'bg-white border-slate-200 text-slate-800'
              }`}
            >
              <div className="flex items-center gap-2 text-xs font-bold text-sky-600 dark:text-sky-400 mb-1.5">
                <Lightbulb className="w-4 h-4" />
                <span>CÁC BƯỚC GHI NHỚ CỐT LÕI</span>
              </div>
              <ul className="space-y-1 list-disc pl-4 text-xs text-slate-600 dark:text-zinc-300">
                {mindMap.keyTakeaways.map((takeaway, i) => (
                  <li key={i}>{takeaway}</li>
                ))}
              </ul>
            </div>

            <div
              className={`p-4 rounded-2xl border ${
                isDark
                  ? 'bg-amber-950/20 border-amber-800/40 text-amber-100'
                  : 'bg-amber-50/70 border-amber-200 text-amber-950'
              }`}
            >
              <div className="flex items-center gap-2 text-xs font-bold text-amber-700 dark:text-amber-400 mb-1.5">
                <AlertTriangle className="w-4 h-4" />
                <span>BẪY ĐỀ THI HAY TRỪ ĐIỂM</span>
              </div>
              <ul className="space-y-1 list-disc pl-4 text-xs text-amber-900 dark:text-amber-200">
                {mindMap.examScore10Tips.map((tip, i) => (
                  <li key={i}>{tip}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Node Detail Inspection Modal */}
      {inspectedNode && (
        <div
          onClick={() => setInspectedNode(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-lg rounded-3xl p-6 shadow-2xl relative transition-all ${
              isDark
                ? 'bg-zinc-900 text-zinc-100 border border-zinc-800'
                : 'bg-white text-slate-900 border border-slate-200'
            }`}
          >
            <button
              onClick={() => setInspectedNode(null)}
              className={`absolute top-4 right-4 p-2 rounded-full transition-colors ${
                isDark ? 'hover:bg-zinc-800 text-zinc-400' : 'hover:bg-slate-100 text-slate-500'
              }`}
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 mb-2 text-xs font-bold text-emerald-600 dark:text-emerald-400">
              <GitFork className="w-4 h-4" />
              <span>Chi Tiết Nhánh Sơ Đồ</span>
            </div>

            <h3 className="text-lg font-bold mb-3 pr-6">{inspectedNode.title}</h3>

            {inspectedNode.description && (
              <p className="text-sm text-slate-600 dark:text-zinc-300 leading-relaxed mb-4">
                {inspectedNode.description}
              </p>
            )}

            {inspectedNode.keyPoint && (
              <div className="mb-3 p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-xs">
                <div className="flex items-center gap-1.5 font-bold text-emerald-700 dark:text-emerald-400 mb-1">
                  <Lightbulb className="w-4 h-4" />
                  <span>Ý CỐT LÕI CẦN NHỚ:</span>
                </div>
                <p className="text-slate-700 dark:text-zinc-200">{inspectedNode.keyPoint}</p>
              </div>
            )}

            {inspectedNode.trapToAvoid && (
              <div className="mb-4 p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-xs">
                <div className="flex items-center gap-1.5 font-bold text-amber-700 dark:text-amber-400 mb-1">
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  <span>BẪY ĐỀ THI HAY TRỪ ĐIỂM:</span>
                </div>
                <p className="text-slate-700 dark:text-zinc-200">{inspectedNode.trapToAvoid}</p>
              </div>
            )}

            {!inspectedNode.description && !inspectedNode.keyPoint && !inspectedNode.trapToAvoid && (
              <p className="text-xs text-slate-500 dark:text-zinc-400 mb-4">
                {mindMap.summary}
              </p>
            )}

            <div className="flex items-center gap-2 pt-3 border-t border-black/10 dark:border-zinc-800">
              {onSendToChat && (
                <button
                  onClick={() => {
                    handleAskAITutor(inspectedNode.title);
                    setInspectedNode(null);
                  }}
                  className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-xl text-xs transition-all flex items-center justify-center gap-2 shadow-xs"
                >
                  <Zap className="w-4 h-4" />
                  <span>Hỏi Gia Sư Về Nhánh Này</span>
                </button>
              )}
              <button
                onClick={() => setInspectedNode(null)}
                className={`px-4 py-2.5 rounded-xl text-xs font-medium transition-colors ${
                  isDark ? 'hover:bg-zinc-800 text-zinc-300' : 'hover:bg-slate-100 text-slate-600'
                }`}
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
