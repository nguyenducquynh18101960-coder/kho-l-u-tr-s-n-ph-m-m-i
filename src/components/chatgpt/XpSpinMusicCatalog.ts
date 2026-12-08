export type MusicTier = 'free' | 'vip';

export type MusicSynthPreset =
  | 'lofi'
  | 'rpg'
  | 'pop'
  | 'folk'
  | 'edm'
  | 'phonk'
  | 'rock'
  | 'bolero'
  | 'epic'
  | 'jazz'
  | 'latin'
  | 'synthwave'
  | 'trap'
  | 'reggae'
  | 'celtic'
  | 'indian'
  | 'arabic'
  | 'cpop'
  | 'classical'
  | 'metal'
  | 'afrobeat';

export type LyricsLanguage = 'vi' | 'en';

export interface SpinMusicTrack {
  id: string;
  title: string;
  artists?: string;
  genre: string;
  region: string;
  tier: MusicTier;
  price: number; // 0 for free, VND for VIP
  bpm: number;
  description: string;
  lyrics: string[];
  lyricsEn?: string[];
  preset: MusicSynthPreset;
  semitoneShift?: number;
  melodyVariant?: number;
  customNotes?: number[];
  customBass?: number[];
}

export const STORAGE_KEY_UNLOCKED_VIP_TRACKS = 'max10_unlocked_vip_tracks_v1';
export const STORAGE_KEY_SELECTED_SPIN_TRACK = 'max10_selected_spin_track_v1';
export const STORAGE_KEY_SPIN_LYRICS_LANG = 'max10_spin_lyrics_lang_v1';

export const SPIN_MUSIC_CATALOG: SpinMusicTrack[] = [
  // ======================== 10 BÀI NHẠC MIỄN PHÍ (THẾ GIỚI & HỌC TẬP) ========================
  {
    id: 'free-rpg-adventure',
    title: 'Hành Trình Vòng Quay Thần Bí',
    genre: 'RPG · Phiêu Lưu',
    region: 'Game / Thế giới',
    tier: 'free',
    price: 0,
    bpm: 108,
    semitoneShift: 0,
    melodyVariant: 0,
    description: 'Sáo trúc và đàn hạc dạo bước qua từng vòng quay tích điểm XP.',
    lyrics: [
      'Cánh cổng tri thức mở ra giữa ánh sao đêm nay,',
      'Từng vòng quay khẽ xoay mang theo phép màu chiến thắng,',
      'Bước qua thử thách khó để chạm tới đỉnh vinh quang,',
      'Tích lũy điểm kinh nghiệm viết tiếp trang sử anh hùng.',
    ],
    lyricsEn: [
      'The gates of wisdom open wide beneath the starlit sky tonight,',
      'Every lucky spin carries the magic spark of victory ahead,',
      'Step across every tough challenge to reach the summit of glory,',
      'Gather precious XP and write the next heroic chapter.',
    ],
    preset: 'rpg',
  },
  {
    id: 'free-lofi-study',
    title: 'Phố Mưa Lofi Ôn Bài',
    genre: 'Lofi · Tiếng Mưa',
    region: 'Việt Nam / Chill',
    tier: 'free',
    price: 0,
    bpm: 74,
    semitoneShift: 0,
    melodyVariant: 0,
    description: 'Tiếng mưa rơi nhẹ hòa cùng piano điện ấm áp và nhịp trống chậm.',
    lyrics: [
      'Hạt mưa rơi bên khung cửa sổ khuya đèn vàng hắt hiu,',
      'Trang vở trắng thơm mùi giấy mới đợi nét bút nghiêng,',
      'Từng hợp âm êm đềm đưa tâm trí vào miền bình yên,',
      'Chậm lại một nhịp thở rồi ta tiến bước vững vàng.',
    ],
    lyricsEn: [
      'Soft raindrops tap against the window beneath a warm night lamp,',
      'Fresh white notebook pages await your steady pen strokes,',
      'Gentle chords guide your racing mind into deep calm focus,',
      'Take a slow steady breath and move forward with confidence.',
    ],
    preset: 'lofi',
  },
  {
    id: 'free-pop-upbeat',
    title: 'Nắng Sân Trường Tuổi Trẻ',
    genre: 'V-Pop · Sôi Nổi',
    region: 'Việt Nam',
    tier: 'free',
    price: 0,
    bpm: 118,
    semitoneShift: 0,
    melodyVariant: 0,
    description: 'Nhịp guitar quạt chả tươi vui cùng trống pop rộn rã giờ ra chơi.',
    lyrics: [
      'Nắng sớm mai rọi qua hàng phượng vĩ đỏ thắm sân trường,',
      'Tiếng cười vang rộn rã cùng bạn bè chung bước đến lớp,',
      'Mười điểm trong tầm tay khi ta hết mình chẳng ngại khó,',
      'Quay thêm một vòng may mắn cho ngày mới rạng ngời.',
    ],
    lyricsEn: [
      'Morning sunlight shines bright across the lively schoolyard,',
      'Laughter echoes down the hall as friends walk side by side,',
      'Perfect scores are within reach when we give our very best,',
      'Spin another lucky round to light up a brand new day.',
    ],
    preset: 'pop',
  },
  {
    id: 'free-folk-vietnam',
    title: 'Trăng Sáng Sông Quê',
    genre: 'Dân Ca · Đàn Tranh',
    region: 'Việt Nam',
    tier: 'free',
    price: 0,
    bpm: 84,
    semitoneShift: 0,
    melodyVariant: 0,
    description: 'Tiếng đàn tranh gảy ngũ cung quyện sáo diều thanh thoát.',
    lyrics: [
      'Dòng sông quê lững lờ soi bóng ánh trăng rằm tháng tám,',
      'Khúc hát ru ngọt ngào ngân vang khắp cánh đồng lúa chín,',
      'Nhớ lời thầy cô dạy dỗ chắp cánh ước mơ bay xa,',
      'Dù đi muôn phương vẫn giữ vẹn nguyên tình quê hương.',
    ],
    lyricsEn: [
      'The peaceful river reflects the golden autumn full moon,',
      'Sweet folk melodies float gently across the golden fields,',
      'Remembering teachers words that lift our dreams sky high,',
      'Wherever we journey we carry our homeland warmth inside.',
    ],
    preset: 'folk',
  },
  {
    id: 'free-classical-morning',
    title: 'Bình Minh Trên Phím Dương Cầm',
    genre: 'Cổ Điển · Piano Sonata',
    region: 'Châu Âu',
    tier: 'free',
    price: 0,
    bpm: 92,
    semitoneShift: 2,
    melodyVariant: 0,
    description: 'Âm hưởng Piano cổ điển Vienna thanh lịch giúp tập trung tối đa.',
    lyrics: [
      'Những nốt nhạc pha lê vang lên trong sảnh hòa nhạc cổ kính,',
      'Ngón tay lướt nhẹ trên phím ngà đánh thức nguồn cảm hứng,',
      'Bản sonata dịu dàng xua tan mọi âu lo bài vở,',
      'Tư duy bừng sáng như ánh bình minh rạng rỡ phương Đông.',
    ],
    lyricsEn: [
      'Crystal piano notes ring clear inside the timeless concert hall,',
      'Fingers glide across ivory keys awakening bright inspiration,',
      'A gentle classical sonata sweeps every study worry away,',
      'Clear thoughts shine brightly like sunrise across the horizon.',
    ],
    preset: 'classical',
  },
  {
    id: 'free-jazz-cafe',
    title: 'Quán Cà Phê Jazz Paris',
    genre: 'Jazz · Smooth Sax',
    region: 'Pháp / US-UK',
    tier: 'free',
    price: 0,
    bpm: 96,
    semitoneShift: -2,
    melodyVariant: 0,
    description: 'Tiếng kèn ấm áp cùng hợp âm Jazz 7th dạo bước phố cổ.',
    lyrics: [
      'Ánh đèn vàng hắt lên con phố lát đá cuội mùa thu,',
      'Ly ca cao nóng tỏa hương bên trang sách triết học cũ,',
      'Tiếng kèn đồng ngân nga điệu swing khoan thai nhẹ nhõm,',
      'Mỗi nhịp đung đưa là một ý tưởng hay chợt lóe sáng.',
    ],
    lyricsEn: [
      'Warm amber streetlamps glow along quiet autumn cobblestones,',
      'Steam rises from hot cocoa beside an open classic book,',
      'A mellow saxophone hums a smooth and effortless swing groove,',
      'Every gentle beat sparks another brilliant idea inside your mind.',
    ],
    preset: 'jazz',
  },
  {
    id: 'free-jpop-anime',
    title: 'Hoa Anh Đào Tháng Tư (J-Pop)',
    genre: 'J-Pop · Anime OST',
    region: 'Nhật Bản',
    tier: 'free',
    price: 0,
    bpm: 126,
    semitoneShift: 3,
    melodyVariant: 1,
    description: 'Giai điệu thanh xuân rực rỡ như cảnh anime mùa tựu trường Tokyo.',
    lyrics: [
      'Cánh hoa anh đào xoay tròn trong gió xuân xanh biếc,',
      'Chuyến tàu điện băng qua thành phố hướng về tương lai,',
      'Lời hứa tuổi học trò khắc sâu trong cuốn sổ tay nhỏ,',
      'Chạy hết tốc lực về phía ước mơ đang chờ đón ta.',
    ],
    lyricsEn: [
      'Pink sakura petals swirl gracefully across crisp spring skies,',
      'The morning train speeds through city lights toward tomorrow,',
      'Youthful promises stay written inside our small pocket notebook,',
      'Dash forward at full speed toward the dreams waiting ahead.',
    ],
    preset: 'pop',
  },
  {
    id: 'free-latin-bossa',
    title: 'Nắng Vàng Biển Rio (Bossa Nova)',
    genre: 'Bossa Nova · Latin Chill',
    region: 'Brazil',
    tier: 'free',
    price: 0,
    bpm: 102,
    semitoneShift: 0,
    melodyVariant: 0,
    description: 'Guitar mộc Brazil kết hợp bộ gõ nhẹ nhàng đầy nắng gió.',
    lyrics: [
      'Sóng biển xanh vỗ bờ cát trắng vịnh Rio rực nắng,',
      'Tiếng đàn dây mộc mạc ru êm từng nhịp tim rộn ràng,',
      'Thả hồn theo làn gió Nam Mỹ tươi mát và phóng khoáng,',
      'Học tập nhẹ tênh như điệu nhảy bên bờ đại dương.',
    ],
    lyricsEn: [
      'Turquoise ocean waves kiss golden sands along sunny Rio bay,',
      'Acoustic guitar strings sway smoothly with every joyful heartbeat,',
      'Let your spirit drift on the warm tropical ocean breeze,',
      'Studying feels breezy like dancing beside the sunlit shore.',
    ],
    preset: 'latin',
  },
  {
    id: 'free-celtic-meadow',
    title: 'Thảo Nguyên Xanh Ireland',
    genre: 'Celtic · Sáo & Đàn Hạc',
    region: 'Ireland / Scotland',
    tier: 'free',
    price: 0,
    bpm: 112,
    semitoneShift: 2,
    melodyVariant: 0,
    description: 'Sáo tin whistle và nhịp trống bodhran dân gian Bắc Âu.',
    lyrics: [
      'Đồi cỏ xanh trải dài tận chân trời mù sương sớm mai,',
      'Tiếng sáo đồng thảo nguyên réo rắt gọi bầy chim én bay,',
      'Bước chân du ca băng qua những lâu đài cổ huyền thoại,',
      'Mang lại tinh thần tự do và trí tuệ sáng suốt diệu kỳ.',
    ],
    lyricsEn: [
      'Emerald meadows stretch far toward misty morning horizons,',
      'Tin whistles call cheerfully to soaring swallows overhead,',
      'Wandering steps travel past ancient castles full of legend,',
      'Bringing fearless freedom and crystal clarity to your thoughts.',
    ],
    preset: 'celtic',
  },
  {
    id: 'free-reggae-island',
    title: 'Gió Biển Jamaica Tự Do',
    genre: 'Reggae · Dub Chill',
    region: 'Jamaica / Caribe',
    tier: 'free',
    price: 0,
    bpm: 88,
    semitoneShift: 0,
    melodyVariant: 0,
    description: 'Nhịp off-beat đặc trưng vùng Caribe cực thư giãn và lạc quan.',
    lyrics: [
      'Hàng dừa nghiêng bóng mát bên bờ biển xanh ngọc bích,',
      'Nhịp trống trầm ấm xua đi mọi áp lực trước giờ thi,',
      'Cười thật tươi vì mọi kiến thức khó đều đã nằm lòng,',
      'Bình tĩnh tự tin đón điểm mười tròn trĩnh hôm nay.',
    ],
    lyricsEn: [
      'Palm trees sway gently over shimmering jade island waters,',
      'Warm off-beat bass melts away every pre-exam tension,',
      'Smile bright knowing every tough lesson is mastered inside,',
      'Stay calm and confident to claim your perfect score today.',
    ],
    preset: 'reggae',
  },

  // ======================== TINH HÀ "SAY HI" & VŨ TRỤ SAY HI — MIỄN PHÍ 100% ========================
  {
    id: 'free-thsh-tre-gio-com',
    title: 'Trễ Giờ Cơm — Tinh Hà "Say Hi" (Chung Kết)',
    artists: 'Quang Hùng MasterD, WEAN, Sơn.K, Xuân Định K.Y',
    genre: 'Tinh Hà "Say Hi" · Chung Kết · Pop Ballad',
    region: 'Việt Nam · Tinh Hà "Say Hi"',
    tier: 'free',
    price: 0,
    bpm: 98,
    semitoneShift: 0,
    melodyVariant: 0,
    description: 'Ca khúc vòng Chung Kết (Livestage 5) của Team Quang Hùng MasterD, WEAN, Sơn.K, Xuân Định K.Y.',
    lyrics: [
      'Khi xưa tan trường con chẳng muốn đi về nhà, cùng mấy đứa bạn thân đạp xe đi khắp nơi,',
      'Ngồi quán net đến hai giờ trưa nói dối cha dối mẹ, trễ giờ cơm về nhà trốn ngoài cây rơm,',
      'Bàn chân cứ bước đi giữa đất trời vượt qua những trùng khơi, giờ đây nhớ lắm một bữa cơm nhà,',
      'Trọn vẹn điều quý giá là có mẹ có cha có chúng ta, trễ giờ cơm về nhanh thôi.',
    ],
    lyricsEn: [
      'Back after school I never hurried straight home, cycling everywhere with my closest friends,',
      'Hiding outside by the haystack after staying out late, whispering sorry for missing family dinner,',
      'Walking far across wide skies through highs and lows, how I deeply miss a warm meal at home,',
      'What truly matters most is having Mom, Dad, and us together — late for dinner, hurry home.',
    ],
    preset: 'pop',
    customNotes: [392.0, 440.0, 523.25, 0, 587.33, 523.25, 440.0, 392.0, 440.0, 523.25, 659.25, 0, 587.33, 523.25, 493.88, 392.0],
    customBass: [130.81, 0, 130.81, 0, 98.0, 0, 98.0, 0, 110.0, 0, 110.0, 0, 87.31, 0, 98.0, 0],
  },
  {
    id: 'free-thsh-hermosa',
    title: 'Hermosa — Vũ Trụ "Say Hi" (Latin Pop)',
    artists: 'Sơn.K, buitruonglinh, CONGB, Mason Nguyễn, Tez',
    genre: 'Anh Trai & Tinh Hà "Say Hi" · Latin Pop',
    region: 'Việt Nam · Vũ Trụ "Say Hi"',
    tier: 'free',
    price: 0,
    bpm: 112,
    semitoneShift: 0,
    melodyVariant: 1,
    description: 'Bản hit Latin Pop sôi động của Sơn.K, buitruonglinh, CONGB, Mason Nguyễn, Tez.',
    lyrics: [
      'Lạc vào sâu trong mắt em, nửa ly sao say mèm với gã si tình trót yêu quên mình,',
      'Từng ngày trôi qua cứ ôm cây đàn, tịch tịch tình tang nhớ nhung cô nàng,',
      'Hola hermosa tựa như tranh vẽ, làm cho trái tim anh rung động không ngừng hằng đêm thao thức,',
      'Đừng đi nhanh quá, đừng vội vàng xa rời đôi mắt anh đang si tình muốn bên em khắp thế gian này.',
    ],
    lyricsEn: [
      'Lost deep inside your captivating eyes, dizzy like half a glass of wine for a hopeless romantic,',
      'Day after day holding my acoustic guitar, strumming longing melodies dreaming of you,',
      'Hola hermosa, looking like a living painting making my heart beat nonstop through sleepless nights,',
      'Do not walk away too fast, stay close to these loving eyes wanting to roam the world with you.',
    ],
    preset: 'latin',
    customNotes: [440.0, 523.25, 659.25, 0, 622.25, 659.25, 587.33, 523.25, 493.88, 523.25, 587.33, 659.25, 698.46, 659.25, 587.33, 523.25],
    customBass: [110.0, 0, 0, 164.81, 146.83, 0, 0, 110.0, 130.81, 0, 0, 196.0, 164.81, 0, 146.83, 0],
  },
  {
    id: 'free-thsh-together-we-shine',
    title: 'Together We Shine — Tinh Hà "Say Hi" (Ca Khúc Chủ Đề)',
    artists: '24 Anh Trai Tinh Hà "Say Hi"',
    genre: 'Tinh Hà "Say Hi" · Theme Anthem',
    region: 'Việt Nam · Tinh Hà "Say Hi"',
    tier: 'free',
    price: 0,
    bpm: 124,
    semitoneShift: 2,
    melodyVariant: 1,
    description: 'Ca khúc chủ đề chính thức của Tinh Hà "Say Hi" quy tụ 24 Anh Trai bùng nổ sân khấu.',
    lyrics: [
      'Băng qua thêm bao nhiêu vấp ngã để tìm lại được thơ ngây, sương sa long lanh đâu tạo thành mình ngày hôm nay,',
      'Đừng vụt sáng rồi chợt tan khi những khát khao kia cũng sẽ lớn theo ngày tháng, từ bùn cát tạc thành thép gang,',
      'Đừng hỏi sao anh shine cứ shine như là ice, đây là kim sa trong thơ ca lấp lánh như là ice,',
      'Toàn là tinh hoa anh ngân nga như rót vào tai, sinh ra vinh hoa về cho tinh hà!',
    ],
    lyricsEn: [
      'Crossing countless stumbles to find pure innocence again, morning dew alone never shaped who we are today,',
      'Do not flash bright only to fade fast as ambitions grow stronger day by day, forging steel from dust and sand,',
      'Never ask why we shine bright just like ice, shimmering stardust woven into poetry sparkling like ice,',
      'Pure brilliance humming straight into every ear, bringing radiant glory home to the galaxy!',
    ],
    preset: 'pop',
    customNotes: [523.25, 523.25, 659.25, 783.99, 0, 880.0, 783.99, 659.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 0, 880.0, 783.99],
    customBass: [130.81, 130.81, 0, 196.0, 110.0, 110.0, 0, 164.81, 87.31, 87.31, 0, 130.81, 98.0, 98.0, 146.83, 98.0],
  },
  {
    id: 'free-thsh-50-cuoc-goi-nho',
    title: '50 Cuộc Gọi Nhỡ — Tinh Hà "Say Hi" (Livestage 1)',
    artists: 'CoolKid, Quang Hùng MasterD, Cody Nam Võ, Jaysonlei',
    genre: 'Tinh Hà "Say Hi" · R&B Chill',
    region: 'Việt Nam · Tinh Hà "Say Hi"',
    tier: 'free',
    price: 0,
    bpm: 86,
    semitoneShift: -2,
    melodyVariant: 3,
    description: 'Tiết mục Livestage 1 của CoolKid, Quang Hùng MasterD, Cody Nam Võ, Jaysonlei.',
    lyrics: [
      'Chỉ khi thức trắng mới biết đêm dài để nỗi nhớ nhân một thành hai, vệt ký ức kia lăn dài mãi,',
      'Thương thì ai chẳng thương mà buông thì vẫn phải buông vì số phận thường chẳng như ta muốn,',
      'Là hàng triệu nỗi nhớ anh đem chôn giấu trong nơi màn đêm, là từng cuộc gọi nhỡ không ai bắt máy năm mươi lần đếm,',
      'Năm mươi cuộc gọi giờ thay cho đáp án cuối cùng, chọn khóc thay cho cười chọn kết thúc một nỗi đau.',
    ],
    lyricsEn: [
      'Only sleepless nights reveal how long the dark stretches, doubling every ache as memories keep rolling on,',
      'Who would not love deeply yet still have to let go when destiny rarely unfolds the way we wish,',
      'Millions of hidden longings buried in midnight silence, fifty missed phone calls ringing with no one answering,',
      'Fifty missed calls now serve as the final answer, choosing tears over smiles to close one deep ache.',
    ],
    preset: 'lofi',
    customNotes: [493.88, 0, 440.0, 392.0, 329.63, 0, 392.0, 440.0, 493.88, 523.25, 493.88, 440.0, 392.0, 0, 329.63, 293.66],
    customBass: [82.41, 0, 0, 123.47, 110.0, 0, 0, 164.81, 98.0, 0, 0, 146.83, 82.41, 0, 73.42, 0],
  },
  {
    id: 'free-thsh-dancin-my-way',
    title: "Dancin' My Way — Tinh Hà \"Say Hi\" (Livestage 1)",
    artists: 'buitruonglinh, Song Luân, Sơn.K, HYO',
    genre: 'Tinh Hà "Say Hi" · Synth Pop Dance',
    region: 'Việt Nam · Tinh Hà "Say Hi"',
    tier: 'free',
    price: 0,
    bpm: 120,
    semitoneShift: 0,
    melodyVariant: 2,
    description: 'Tiết mục Livestage 1 sôi động đầy lôi cuốn của buitruonglinh, Song Luân, Sơn.K, HYO.',
    lyrics: [
      'Mới thức giấc sao anh lại say, cho anh qua đón em chiều nay giữa lấp lánh khi âm nhạc lên,',
      'Gạt nỗi lo đi cầm lấy tay anh, baby dancin my own way ngàn câu ca đang thay anh nói lời yêu,',
      'Lạc giữa tinh hà chỉ có riêng ta mình cùng khiêu vũ trong đêm nay theo nhịp đôi chân cứ đắm say,',
      'Ngàn vì tinh tú bủa vây nhưng anh chỉ xoay quanh em, in the moonlight I will make you feel alright.',
    ],
    lyricsEn: [
      'Just woke up yet already enchanted, let me pick you up this evening as sparkling music rises high,',
      'Brush your worries aside and take my hand, dancing my own way as a thousand songs speak my love,',
      'Lost amidst the galaxy with only the two of us waltzing tonight, swept along by breathless footsteps,',
      'Surrounded by a thousand bright stars yet orbiting only around you, in the moonlight I make you feel alright.',
    ],
    preset: 'pop',
    customNotes: [587.33, 659.25, 739.99, 0, 880.0, 739.99, 659.25, 587.33, 493.88, 587.33, 659.25, 739.99, 783.99, 739.99, 659.25, 587.33],
    customBass: [146.83, 0, 146.83, 0, 110.0, 0, 110.0, 0, 123.47, 0, 123.47, 0, 98.0, 0, 110.0, 0],
  },
  {
    id: 'free-thsh-idnat',
    title: 'IDNAT (Im Đợi Người Anh Thương) — Tinh Hà "Say Hi" (Livestage 1)',
    artists: 'Wren Evans, Captain Boy, IVAN, Thể Thiên',
    genre: 'Tinh Hà "Say Hi" · Melodic Trap',
    region: 'Việt Nam · Tinh Hà "Say Hi"',
    tier: 'free',
    price: 0,
    bpm: 118,
    semitoneShift: 1,
    melodyVariant: 1,
    description: 'Tiết mục Livestage 1 mang màu sắc melodic trap của Wren Evans, Captain Boy, IVAN, Thể Thiên.',
    lyrics: [
      'Im, muốn nói hết cho em nhưng thôi, những ước muốn bên nhau xa xôi sao kẹt lại ở đôi môi,',
      'Cứ lặng thầm bước phía sau để thấy nụ cười em sáng tươi giữa dòng người vội vã,',
      'Chờ một ánh mắt quay lại dù chỉ trong tích tắc khiến tim anh khẽ rung lên,',
      'Im đợi người anh thương dẫu biết con đường phía trước còn nhiều cách xa.',
    ],
    lyricsEn: [
      'Hush, wanting to tell you everything yet holding back, distant dreams of us tangled quietly on my lips,',
      'Walking silently behind just to watch your bright smile shine across crowded passing streets,',
      'Waiting for one backward glance even for a heartbeat that makes my chest tremble softly,',
      'Quietly waiting for the one I love even knowing miles of distance still lie ahead.',
    ],
    preset: 'trap',
    customNotes: [523.25, 0, 622.25, 587.33, 523.25, 0, 466.16, 392.0, 466.16, 0, 523.25, 587.33, 622.25, 587.33, 523.25, 0],
    customBass: [65.41, 0, 0, 65.41, 77.78, 0, 0, 77.78, 58.27, 0, 0, 58.27, 65.41, 0, 73.42, 0],
  },
  {
    id: 'free-thsh-xoay-vong',
    title: 'Xoay Vòng — Tinh Hà "Say Hi" (Livestage 1)',
    artists: 'HURRYKNG, CONGB, JSOL, Vương Bình',
    genre: 'Tinh Hà "Say Hi" · Electro Pop',
    region: 'Việt Nam · Tinh Hà "Say Hi"',
    tier: 'free',
    price: 0,
    bpm: 126,
    semitoneShift: 0,
    melodyVariant: 2,
    description: 'Tiết mục Livestage 1 đầy năng lượng của HURRYKNG, CONGB, JSOL, Vương Bình.',
    lyrics: [
      'Mỗi lần tim em thấy đau lại tìm về nơi anh, bờ vai đây chỉ để mi người vội khô nhanh,',
      'Phải xoay vòng xoay vòng xoay vòng đến bao giờ, chạy theo ngay sau mà sao em cứ xa mờ,',
      'Buông anh nơi chơi vơi để những mong chờ, chôn anh trong bao đêm cô đơn anh chỉ ước đây là mơ,',
      'Cứ thế trái tim anh quay cuồng theo từng bước chân em xa dần.',
    ],
    lyricsEn: [
      'Every time your heart aches you come running back to me, lending my shoulder just to dry those tears fast,',
      'Spinning round and round in circles until when, chasing close behind while you drift ever further,',
      'Leaving me adrift among quiet expectations, buried in lonely nights wishing this was only a dream,',
      'My heart keeps spinning wildly following every vanishing step you take.',
    ],
    preset: 'edm',
    customNotes: [659.25, 783.99, 659.25, 587.33, 659.25, 783.99, 880.0, 783.99, 587.33, 659.25, 587.33, 523.25, 493.88, 587.33, 659.25, 0],
    customBass: [110.0, 110.0, 110.0, 110.0, 87.31, 87.31, 87.31, 87.31, 130.81, 130.81, 130.81, 130.81, 98.0, 98.0, 98.0, 98.0],
  },
  {
    id: 'free-thsh-bad-night',
    title: 'Bad Night — Tinh Hà "Say Hi" (Livestage 1)',
    artists: 'Dương Domic, Pháp Kiều, Đặng Hồng Hải, Ali Hoàng Dương',
    genre: 'Tinh Hà "Say Hi" · Dark Synthwave',
    region: 'Việt Nam · Tinh Hà "Say Hi"',
    tier: 'free',
    price: 0,
    bpm: 112,
    semitoneShift: -1,
    melodyVariant: 0,
    description: 'Tiết mục Livestage 1 kịch tính của Dương Domic, Pháp Kiều, Đặng Hồng Hải, Ali Hoàng Dương.',
    lyrics: [
      'Nhìn đôi mắt bắt linh hồn, màn đêm xuống thân xác hao mòn, từng vết thương loang ra,',
      'Người đã cướp mất thiên đàng, từng đêm đến hóa nỗi kinh hoàng lời nói gieo đầy hoang mang,',
      'Tình yêu là ánh sáng dưới bóng đêm, khát khao nơi vực sâu tối tăm này,',
      'Là sợi dây duy nhất kéo anh lên giữa mê cung ảo giác đang bao vây.',
    ],
    lyricsEn: [
      'Gazing into eyes that capture my soul as nightfall wears me down and old scars spread deep,',
      'You stole heaven away leaving every midnight haunted by echoing words of doubt,',
      'Love becomes the lone beacon glowing under shadow, burning bright inside this dark abyss,',
      'The single lifeline pulling me upward out of swirling illusions closing in.',
    ],
    preset: 'synthwave',
    customNotes: [329.63, 392.0, 493.88, 440.0, 392.0, 329.63, 293.66, 329.63, 440.0, 523.25, 659.25, 587.33, 523.25, 493.88, 440.0, 392.0],
    customBass: [82.41, 82.41, 82.41, 82.41, 65.41, 65.41, 65.41, 65.41, 110.0, 110.0, 110.0, 110.0, 98.0, 98.0, 98.0, 98.0],
  },
  {
    id: 'free-thsh-co-don-anh-cung-vui',
    title: 'Cô Đơn Anh Cũng Vui — Tinh Hà "Say Hi" (Livestage 1)',
    artists: 'WEAN, Xuân Định K.Y, DILLAN, KIMLONG',
    genre: 'Tinh Hà "Say Hi" · Chill R&B Pop',
    region: 'Việt Nam · Tinh Hà "Say Hi"',
    tier: 'free',
    price: 0,
    bpm: 92,
    semitoneShift: 0,
    melodyVariant: 2,
    description: 'Tiết mục Livestage 1 nhẹ nhàng tích cực của WEAN, Xuân Định K.Y, DILLAN, KIMLONG.',
    lyrics: [
      'Đêm xuống phố lên đèn một mình bước đi qua bao góc quen lòng vẫn bình yên lạ thường,',
      'Không cần phải vội vàng chạy theo ai, tự do tận hưởng từng khoảnh khắc thuộc về riêng mình,',
      'Dẫu cô đơn anh cũng vui vì trong tim vẫn còn những giai điệu sưởi ấm tâm hồn,',
      'Cười thật tươi đón bình minh mới đang hé rạng sau ô cửa sổ.',
    ],
    lyricsEn: [
      'Streetlamps flicker on as I stroll solo past familiar corners feeling unexpectedly serene,',
      'No rush to chase anyone else, enjoying every unhurried moment that belongs purely to me,',
      'Even standing alone I stay smiling because warm melodies still glow inside my heart,',
      'Greeting the crisp golden sunrise breaking gently outside my window.',
    ],
    preset: 'lofi',
    customNotes: [523.25, 587.33, 659.25, 0, 587.33, 523.25, 440.0, 0, 493.88, 523.25, 587.33, 659.25, 440.0, 392.0, 440.0, 0],
    customBass: [130.81, 0, 130.81, 0, 110.0, 0, 110.0, 0, 87.31, 0, 87.31, 0, 98.0, 0, 98.0, 0],
  },
  {
    id: 'free-thsh-mong-duyen',
    title: 'Mộng Duyên — Tinh Hà "Say Hi" (Livestage 2)',
    artists: 'Quang Hùng MasterD, JSOL, Sơn.K, Song Luân, Emil Vergo',
    genre: 'Tinh Hà "Say Hi" · Dân Gian Đương Đại',
    region: 'Việt Nam · Tinh Hà "Say Hi"',
    tier: 'free',
    price: 0,
    bpm: 104,
    semitoneShift: 0,
    melodyVariant: 1,
    description: 'Tiết mục Livestage 2 dân gian đương đại của Quang Hùng MasterD, JSOL, Sơn.K, Song Luân, Emil Vergo.',
    lyrics: [
      'Duyên trời cho mình gặp nhau giữa nhân gian nhưng nợ đời đành đoạn đôi ta lỡ làng,',
      'Mộng duyên giữa đôi ta như cánh hoa nở trong đêm trăng tà đẹp mà mong manh,',
      'Tình yêu đến bên ta nhưng chóng phai ngỡ như đóa quỳnh hoa nở vội rồi tan,',
      'Tiếng đàn nguyệt hòa sáo trúc ngân vang khắc ghi một mối duyên sầu.',
    ],
    lyricsEn: [
      'Heaven granted our crossing paths across this mortal world, yet fate left our promise unfinished,',
      'Our dream bond blooms softly like midnight petals beneath the fading pale moon,',
      'Love arrives tenderly only to fade swiftly like a night-blooming cereus at dawn,',
      'Moon lute and bamboo flute echo timeless longing for an unforgettable destiny.',
    ],
    preset: 'folk',
    customNotes: [587.33, 659.25, 783.99, 659.25, 587.33, 440.0, 392.0, 440.0, 587.33, 659.25, 880.0, 783.99, 659.25, 587.33, 440.0, 0],
    customBass: [146.83, 0, 0, 146.83, 196.0, 0, 0, 196.0, 110.0, 0, 0, 110.0, 146.83, 0, 196.0, 0],
  },
  {
    id: 'free-thsh-the-gioi-cua-anh',
    title: 'Thế Giới Của Anh — Tinh Hà "Say Hi" (Livestage 2)',
    artists: 'Dương Domic, buitruonglinh, CONGB, WEAN, Vận Toàn',
    genre: 'Tinh Hà "Say Hi" · Nostalgic Pop Ballad',
    region: 'Việt Nam · Tinh Hà "Say Hi"',
    tier: 'free',
    price: 0,
    bpm: 92,
    semitoneShift: 2,
    melodyVariant: 0,
    description: 'Bản Pop Ballad hoài niệm của Dương Domic, buitruonglinh, CONGB, WEAN, Vận Toàn tại Livestage 2.',
    lyrics: [
      'Từ ngày em bước vào thế giới của anh, bầu trời xám bỗng hóa thành nắng vàng rực rỡ,',
      'Mỗi khung hình ký ức năm hai ngàn đều mang theo nụ cười dịu dàng của riêng em,',
      'Dẫu thời gian có đổi thay bao mùa lá rơi anh vẫn giữ nguyên góc nhỏ nơi đây,',
      'Trong thế giới của anh luôn có một chỗ bình yên dành trọn cho em.',
    ],
    lyricsEn: [
      'Since the day you walked into my world, gray horizons turned into radiant golden sunshine,',
      'Every nostalgic memory shines softly with your gentle unforgettable smile,',
      'Though seasons shift across falling leaves I keep this quiet corner unchanged,',
      'Inside my world there will always remain a peaceful shelter meant solely for you.',
    ],
    preset: 'pop',
    customNotes: [659.25, 587.33, 523.25, 0, 587.33, 659.25, 783.99, 659.25, 523.25, 587.33, 659.25, 523.25, 440.0, 493.88, 523.25, 0],
    customBass: [130.81, 0, 130.81, 0, 98.0, 0, 98.0, 0, 110.0, 0, 110.0, 0, 87.31, 0, 98.0, 0],
  },
  {
    id: 'free-thsh-co-gi-dau-ma-cay',
    title: 'Có Gì Đâu Mà Cay — Tinh Hà "Say Hi" (Livestage 2)',
    artists: 'Captain Boy, CoolKid, IVAN, Xuân Định K.Y, Leonsash',
    genre: 'Tinh Hà "Say Hi" · Hip-Hop Đàn Nguyệt',
    region: 'Việt Nam · Tinh Hà "Say Hi"',
    tier: 'free',
    price: 0,
    bpm: 128,
    semitoneShift: 1,
    melodyVariant: 3,
    description: 'Hip-Hop hiện đại pha đàn nguyệt của Captain Boy, CoolKid, IVAN, Xuân Định K.Y, Leonsash.',
    lyrics: [
      'Yeah we out the ghetto, just making our way, bước ra sân khấu khí chất chẳng ngại ai,',
      'Nếu mà chơi thì chơi cho nét luôn, có gì đâu mà cay, giữ cái đầu thật tỉnh bước tới,',
      'Team anh gọi là best luôn, có gì đâu mà cay, từng nhịp đàn nguyệt vang lên cực cuốn,',
      'Cứ thoải mái cháy hết mình cho đêm nay bùng nổ không giới hạn!',
    ],
    lyricsEn: [
      'Stepping out onto the spotlight fearless and focused, carving our own proud path forward,',
      'If we play we play sharp and clean, why get salty when you can smile and win,',
      'Everyone calls our squad the best, crisp moon-lute plucks riding heavy hip-hop bass,',
      'Stay cool and light up the arena with unstoppable energy tonight!',
    ],
    preset: 'trap',
    customNotes: [587.33, 587.33, 698.46, 587.33, 523.25, 0, 587.33, 698.46, 783.99, 698.46, 587.33, 523.25, 440.0, 523.25, 587.33, 0],
    customBass: [73.42, 0, 73.42, 0, 87.31, 0, 87.31, 0, 98.0, 0, 98.0, 0, 65.41, 0, 73.42, 0],
  },
  {
    id: 'free-thsh-mat-la-ban',
    title: 'Mất La Bàn — Tinh Hà "Say Hi" (Livestage 2)',
    artists: 'Pháp Kiều, Vương Bình, Thể Thiên, Đặng Hồng Hải, TorySax',
    genre: 'Tinh Hà "Say Hi" · Đàn Tranh & Saxophone',
    region: 'Việt Nam · Tinh Hà "Say Hi"',
    tier: 'free',
    price: 0,
    bpm: 106,
    semitoneShift: -1,
    melodyVariant: 2,
    description: 'Tiết mục dân gian đương đại kết hợp đàn tranh & saxophone của Pháp Kiều, Vương Bình, Thể Thiên, Đặng Hồng Hải.',
    lyrics: [
      'Nếu cả trái đất trong anh ngừng xoay, chẳng thấy nắng Đông trôi về Tây,',
      'Anh vẫn đứng nơi đây dù tìm không thấy được phương hướng giữa biển người,',
      'Có tất cả nhưng tim lại mất la bàn từ khoảnh khắc em quay lưng đi,',
      'Tiếng saxophone hòa đàn tranh ngân lên nỗi chơi vơi giữa màn sương.',
    ],
    lyricsEn: [
      'If the whole earth inside me stops spinning and morning sun no longer drifts from east to west,',
      'I remain standing right here searching endlessly for direction across crowded streets,',
      'Holding everything in my hands yet losing my heart compass the moment you walked away,',
      'Saxophone and silk zither weave aching longing through misty midnight air.',
    ],
    preset: 'jazz',
    customNotes: [523.25, 622.25, 587.33, 523.25, 466.16, 0, 523.25, 587.33, 698.46, 622.25, 587.33, 523.25, 466.16, 392.0, 440.0, 0],
    customBass: [130.81, 0, 196.0, 0, 116.54, 0, 174.61, 0, 103.83, 0, 155.56, 0, 98.0, 0, 146.83, 0],
  },
  {
    id: 'free-thsh-mvp',
    title: 'MVP (Mưa Vội Phóng) — Tinh Hà "Say Hi" (Livestage 2)',
    artists: 'Wren Evans, HYO, Cody Nam Võ, Ali Hoàng Dương, 2pillz',
    genre: 'Tinh Hà "Say Hi" · Pop Đàn Đá',
    region: 'Việt Nam · Tinh Hà "Say Hi"',
    tier: 'free',
    price: 0,
    bpm: 120,
    semitoneShift: 3,
    melodyVariant: 1,
    description: 'Bản Pop kết hợp tiếng đàn đá của Wren Evans, HYO, Cody Nam Võ, Ali Hoàng Dương, 2pillz.',
    lyrics: [
      'Mưa nhẹ rơi màn đêm, mình anh phóng qua nơi em giữa từng hàng cây con phố quen,',
      'Chờ anh chút thôi đừng vội buông tay khi chưa gặp nốt đêm nay,',
      'Người còn định dỗi anh đến bao giờ, xuống đây đi anh chờ dưới mái hiên mưa rơi,',
      'Mưa vội phóng băng qua màn đêm chỉ để được nhìn thấy nụ cười em.',
    ],
    lyricsEn: [
      'Raindrops fall softly through the night as I race past familiar streets straight toward you,',
      'Wait just one moment longer, do not let go before we meet tonight,',
      'How long will you stay upset, come downstairs while I wait beneath the rain-soaked eaves,',
      'Speeding fearlessly through the midnight rain just to catch one glimpse of your smile.',
    ],
    preset: 'pop',
    customNotes: [659.25, 659.25, 783.99, 659.25, 587.33, 523.25, 587.33, 659.25, 783.99, 880.0, 783.99, 659.25, 587.33, 659.25, 523.25, 0],
    customBass: [130.81, 130.81, 0, 196.0, 146.83, 146.83, 0, 220.0, 164.81, 164.81, 0, 196.0, 174.61, 0, 196.0, 0],
  },
  {
    id: 'free-thsh-gentleman',
    title: 'Gentleman — Tinh Hà "Say Hi" (Livestage 2)',
    artists: 'KIMLONG, HURRYKNG, Jaysonlei, Dillan & Los Fuegos Horns',
    genre: 'Tinh Hà "Say Hi" · Pop Brass Hiện Đại',
    region: 'Việt Nam · Tinh Hà "Say Hi"',
    tier: 'free',
    price: 0,
    bpm: 110,
    semitoneShift: 0,
    melodyVariant: 3,
    description: 'Tiết mục Livestage 2 kết hợp dàn kèn đồng Los Fuegos Horns của KIMLONG, HURRYKNG, Jaysonlei, Dillan.',
    lyrics: [
      'Hương nước hoa dẫn lối anh đến chốn này cho anh cảm giác mình được yêu thương,',
      'Nhìn nàng mà ánh mắt xuyến xao lời tỏ bày, mãi hôm nay anh mới được say như vậy,',
      'Phong thái lịch lãm hòa trong tiếng kèn đồng rộn rã khiến đêm nay khó quên,',
      'Trao trọn ánh nhìn say đắm giữa ánh đèn sân khấu lung linh.',
    ],
    lyricsEn: [
      'A trace of perfume guides me straight here, filling my heart with warmth and affection,',
      'Looking at you leaves words trembling in my eyes, never feeling so enchanted until tonight,',
      'Suave gentleman poise rides booming brass harmonies lighting up an unforgettable night,',
      'Sharing lingering glances beneath glowing stage spotlights.',
    ],
    preset: 'jazz',
    customNotes: [440.0, 523.25, 587.33, 659.25, 0, 659.25, 587.33, 523.25, 440.0, 493.88, 523.25, 587.33, 659.25, 783.99, 659.25, 0],
    customBass: [110.0, 0, 146.83, 0, 196.0, 0, 130.81, 0, 87.31, 0, 123.47, 0, 164.81, 0, 110.0, 0],
  },
  {
    id: 'free-thsh-run-to-you',
    title: 'Run To You — Tinh Hà "Say Hi" (Livestage 3 · EP Trạm Đến Em)',
    artists: 'Quang Hùng MasterD, Wren Evans, Cody Nam Võ, CONGB',
    genre: 'Tinh Hà "Say Hi" · R&B Pop (EP Trạm Đến Em)',
    region: 'Việt Nam · Tinh Hà "Say Hi"',
    tier: 'free',
    price: 0,
    bpm: 108,
    semitoneShift: 2,
    melodyVariant: 0,
    description: 'Ca khúc mở đường thuộc EP Trạm Đến Em (Journey To You) của Liên quân Quang Hùng MasterD tại Livestage 3.',
    lyrics: [
      'Dù đường xa cách trở anh vẫn chạy thật nhanh về phía có em đang đứng chờ,',
      'Chuyến tàu Trạm Đến Em lăn bánh xuyên qua bao mùa mưa nắng chẳng chút ngập ngừng,',
      'Mọi nỗi nhớ gom lại thành nhịp bước hối hả chỉ mong được ôm em thật chặt,',
      'Run to you, không điều gì có thể ngăn trái tim tìm về đúng bến đỗ.',
    ],
    lyricsEn: [
      'No matter how far the road stretches I race swiftly toward where you stand waiting,',
      'The train to Journey To You rolls straight through storms and sunlight without hesitation,',
      'Gathering every longing into hurried footsteps wishing only to hold you tight,',
      'Run to you — nothing can stop a faithful heart from reaching home.',
    ],
    preset: 'pop',
    customNotes: [523.25, 659.25, 783.99, 880.0, 783.99, 659.25, 587.33, 659.25, 523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 880.0, 0],
    customBass: [130.81, 0, 130.81, 196.0, 110.0, 0, 110.0, 164.81, 87.31, 0, 87.31, 130.81, 98.0, 0, 146.83, 0],
  },
  {
    id: 'free-thsh-tram-den-em',
    title: 'Trạm Đến Em (Journey To You) — Tinh Hà "Say Hi" (Livestage 3 EP)',
    artists: 'Liên quân Quang Hùng MasterD, Wren Evans, Cody Nam Võ, CONGB',
    genre: 'Tinh Hà "Say Hi" · R&B EP',
    region: 'Việt Nam · Tinh Hà "Say Hi"',
    tier: 'free',
    price: 0,
    bpm: 94,
    semitoneShift: 2,
    melodyVariant: 2,
    description: 'Chủ đề EP Trạm Đến Em (Journey To You) gồm Run To You, MRT, Secret tại Livestage 3.',
    lyrics: [
      'Chuyến tàu mang theo bao ký ức dừng lại tại trạm cuối nơi ánh mắt ta chạm nhau,',
      'Từ Đi Dạo đến Của Anh từng chặng đường đều lưu giữ trọn vẹn những rung động đầu tiên,',
      'Tiếng đàn R&B dịu êm vang lên giữa ga tàu đêm đầy ánh đèn vàng ấm áp,',
      'Hành trình Trạm Đến Em kết nối những trái tim đồng điệu qua âm nhạc.',
    ],
    lyricsEn: [
      'The train carrying countless memories pauses at the final station where our eyes meet,',
      'Every stop along the journey preserves the tender sparks of our very first feelings,',
      'Warm R&B chords echo softly across the midnight platform beneath amber lights,',
      'Journey To You connects kindred hearts together through timeless music.',
    ],
    preset: 'lofi',
    customNotes: [440.0, 523.25, 587.33, 659.25, 587.33, 523.25, 440.0, 392.0, 440.0, 493.88, 523.25, 659.25, 587.33, 523.25, 493.88, 0],
    customBass: [110.0, 0, 0, 164.81, 87.31, 0, 0, 130.81, 98.0, 0, 0, 146.83, 82.41, 0, 98.0, 0],
  },
  {
    id: 'free-thsh-secret',
    title: 'Secret — Tinh Hà "Say Hi" (Livestage 3 · EP Trạm Đến Em)',
    artists: 'Cody Nam Võ, Quang Hùng MasterD, Wren Evans, CONGB',
    genre: 'Tinh Hà "Say Hi" · R&B Pop',
    region: 'Việt Nam · Tinh Hà "Say Hi"',
    tier: 'free',
    price: 0,
    bpm: 96,
    semitoneShift: 3,
    melodyVariant: 1,
    description: 'Ca khúc trong EP Trạm Đến Em của Cody Nam Võ, Quang Hùng MasterD, Wren Evans, CONGB.',
    lyrics: [
      'Kể từ khi gặp em trí nhớ hơi bị kém, những món ăn thân quen sao nay bỗng dưng chẳng thèm,',
      'Dù bụng đói cồn cào lại chẳng thể nói lời nào vì gu em không thích người quá cao,',
      'Tình đầu ngây thơ mà em đúng không, còn chưa nắm tay chưa về tới phòng,',
      'Giữ một bí mật ngọt ngào chỉ hai ta biết dưới ánh trăng đêm nay.',
    ],
    lyricsEn: [
      'Ever since meeting you my memory gets dizzy, even favorite dishes suddenly lose their taste,',
      'Heart fluttering wildly yet tongue-tied unable to speak a single smooth word,',
      'Innocent sweet first love right here between us, keeping every shy heartbeat glowing,',
      'Holding a tender secret shared only by two under tonight silver moon.',
    ],
    preset: 'lofi',
    customNotes: [587.33, 659.25, 587.33, 523.25, 493.88, 523.25, 587.33, 0, 659.25, 783.99, 659.25, 587.33, 523.25, 493.88, 440.0, 0],
    customBass: [87.31, 0, 130.81, 0, 98.0, 0, 146.83, 0, 110.0, 0, 164.81, 0, 98.0, 0, 87.31, 0],
  },
  {
    id: 'free-thsh-mrt',
    title: 'MRT — Tinh Hà "Say Hi" (Livestage 3 · EP Trạm Đến Em)',
    artists: 'Xuân Định K.Y, buitruonglinh, Captain Boy, HYO',
    genre: 'Tinh Hà "Say Hi" · Hip-Hop Dance',
    region: 'Việt Nam · Tinh Hà "Say Hi"',
    tier: 'free',
    price: 0,
    bpm: 132,
    semitoneShift: 2,
    melodyVariant: 2,
    description: 'Ca khúc nhịp nhanh hiện đại thuộc EP Trạm Đến Em của Xuân Định K.Y, buitruonglinh, Captain Boy, HYO.',
    lyrics: [
      'Bước lên chuyến tàu MRT lao nhanh qua từng ga sáng rực ánh đèn đô thị,',
      'Nhịp flow trẻ trung phá cách hòa cùng tiếng bass dồn dập chẳng kịp chớp mắt,',
      'Gặp em ngay toa tàu cuối giờ làm trái tim lỡ nhịp muốn nói lời làm quen,',
      'Băng qua cả thành phố chỉ để kịp đứng chung một sân ga với người thương.',
    ],
    lyricsEn: [
      'Hopping aboard the MRT express tearing swiftly past sparkling midnight city stations,',
      'Fresh playful flows ride crisp basslines faster than the blink of an eye,',
      'Spotting you in the last train car stops my pulse making me long to say hello,',
      'Crossing the entire skyline just to share one glowing platform beside you.',
    ],
    preset: 'phonk',
    customNotes: [659.25, 659.25, 783.99, 0, 880.0, 783.99, 659.25, 587.33, 523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25, 0],
    customBass: [73.42, 73.42, 0, 110.0, 82.41, 82.41, 0, 123.47, 65.41, 65.41, 0, 98.0, 73.42, 0, 82.41, 0],
  },
  {
    id: 'free-thsh-tet-tinh',
    title: 'Tết Tình — Tinh Hà "Say Hi" (Livestage 3)',
    artists: 'Đặng Hồng Hải, Dillan Hoàng Phan, Jaysonlei, Sơn.K',
    genre: 'Tinh Hà "Say Hi" · V-Pop Tươi Vui',
    region: 'Việt Nam · Tinh Hà "Say Hi"',
    tier: 'free',
    price: 0,
    bpm: 114,
    semitoneShift: 5,
    melodyVariant: 0,
    description: 'Ca khúc rộn ràng tươi vui của Đặng Hồng Hải, Dillan Hoàng Phan, Jaysonlei, Sơn.K tại Livestage 3.',
    lyrics: [
      'Thế giới của chúng ta cũng chỉ bé thôi, một ngày có hai tư giờ thẫn thờ,',
      'Đến lúc mặt trời ghé chơi chớp mắt ánh trăng cũng dần tan theo gió mới,',
      'Hai bàn tay năm ngón ta đan nó vào cầu mong phước lành nơi đây,',
      'Tình đầy nơi tim đời đẹp như phim muộn sầu vụt tan theo mây.',
    ],
    lyricsEn: [
      'Our little world is wonderfully cozy across every twenty-four daydreaming hours,',
      'Until the morning sun drops by to visit and soft moonlight melts gently away,',
      'Interlacing five fingers hand in hand wishing warm blessings right here together,',
      'Hearts brimming with joy, life sparkling like cinema as worries float off with the clouds.',
    ],
    preset: 'pop',
    customNotes: [523.25, 587.33, 659.25, 783.99, 659.25, 783.99, 880.0, 783.99, 659.25, 587.33, 523.25, 659.25, 587.33, 523.25, 440.0, 0],
    customBass: [130.81, 0, 196.0, 0, 146.83, 0, 220.0, 0, 110.0, 0, 164.81, 0, 98.0, 0, 130.81, 0],
  },
  {
    id: 'free-thsh-mot-nguoi-nhu-the',
    title: 'Một Người Như Thế — Tinh Hà "Say Hi" (Livestage 3)',
    artists: 'WEAN, Pháp Kiều, CoolKid, HURRYKNG, Dương Domic',
    genre: 'Tinh Hà "Say Hi" · Ballad (EP Tình Thế Người)',
    region: 'Việt Nam · Tinh Hà "Say Hi"',
    tier: 'free',
    price: 0,
    bpm: 82,
    semitoneShift: -2,
    melodyVariant: 1,
    description: 'Ca khúc giàu tự sự thuộc EP Tình Thế Người của WEAN, Pháp Kiều, CoolKid, HURRYKNG, Dương Domic.',
    lyrics: [
      'Có một người như thế lặng lẽ bước qua cuộc đời mang theo bao điều chẳng nói thành lời,',
      'Đứng giữa ngã tư dòng người hối hả vẫn ngoái nhìn tìm lại một dáng hình quen,',
      'Tình thế người đổi thay theo năm tháng chỉ còn tiếng đàn chậm rãi giữ lại ký ức,',
      'Một người như thế mãi nằm trong ngăn tủ kỷ niệm không bao giờ phai.',
    ],
    lyricsEn: [
      'Someone like that walked quietly through life carrying feelings never fully spoken,',
      'Standing at bustling crossroads still glancing back hoping to recognize one familiar silhouette,',
      'Changing seasons reshape every twist of fate while slow chords keep warm memories alive,',
      'Someone like that forever stays tucked safely inside an unforgettable chapter.',
    ],
    preset: 'bolero',
    customNotes: [440.0, 523.25, 587.33, 523.25, 493.88, 440.0, 392.0, 0, 440.0, 493.88, 523.25, 587.33, 493.88, 440.0, 329.63, 0],
    customBass: [110.0, 0, 0, 164.81, 87.31, 0, 0, 130.81, 98.0, 0, 0, 146.83, 82.41, 0, 110.0, 0],
  },
  {
    id: 'free-thsh-nguoi-tren-day',
    title: 'Người Trên Dây — Tinh Hà "Say Hi" (Livestage 3)',
    artists: 'Dương Domic, JSOL, Thể Thiên, Vương Bình',
    genre: 'Tinh Hà "Say Hi" · Alt Rock Pop',
    region: 'Việt Nam · Tinh Hà "Say Hi"',
    tier: 'free',
    price: 0,
    bpm: 122,
    semitoneShift: 0,
    melodyVariant: 2,
    description: 'Tiết mục kịch tính của Dương Domic, JSOL, Thể Thiên, Vương Bình tại Livestage 3 Tinh Hà "Say Hi".',
    lyrics: [
      'Bước đi chênh vênh như người trên dây giữa khoảng không đầy gió lộng,',
      'Một bên là lý trí lạnh lùng một bên là con tim chẳng chịu nghe lời,',
      'Chỉ một bước lỡ nhịp cũng đủ rơi xuống vực sâu của nỗi nhớ,',
      'Vẫn cố giữ thăng bằng để đi trọn vẹn về phía ánh sáng có em.',
    ],
    lyricsEn: [
      'Stepping precariously like a tightrope walker suspended high amid sweeping winds,',
      'Cool reason pulling one side while a restless heart refuses to obey on the other,',
      'A single misstep threatens to plunge straight into deep aching longing,',
      'Still holding steady balance walking onward toward the bright glow where you wait.',
    ],
    preset: 'rock',
    customNotes: [392.0, 440.0, 493.88, 587.33, 523.25, 493.88, 440.0, 392.0, 440.0, 523.25, 587.33, 659.25, 587.33, 523.25, 493.88, 0],
    customBass: [98.0, 98.0, 146.83, 98.0, 110.0, 110.0, 164.81, 110.0, 87.31, 87.31, 130.81, 87.31, 98.0, 98.0, 146.83, 98.0],
  },
  {
    id: 'free-thsh-laviem',
    title: 'Laviêm — Tinh Hà "Say Hi" (Livestage 4)',
    artists: 'Quang Hùng MasterD, Pháp Kiều, Captain Boy, CoolKid, Danny Chung',
    genre: 'Tinh Hà "Say Hi" · Drill & Performance',
    region: 'Việt Nam · Tinh Hà "Say Hi"',
    tier: 'free',
    price: 0,
    bpm: 132,
    semitoneShift: -1,
    melodyVariant: 2,
    description: 'Bản hit Livestage 4 của Quang Hùng MasterD, Pháp Kiều, Captain Boy, CoolKid, Danny Chung.',
    lyrics: [
      'Trái tim anh chẳng còn cần thiết nữa, nói chi đến đây cũng thừa rượu vang pha với cơn mưa,',
      'Hàng trăm lý do cũng chẳng thể cứu vãn, biết sao hết cho vừa lòng nhau mới thấu đây em,',
      'Dệt hàng triệu vết thương tự vùi mình trước gương nhìn một người từng thương sao nay xa lạ,',
      'Cố gắng cũng chỉ bằng không, nước mắt ngược dòng chảy ngược tận sâu bên trong.',
    ],
    lyricsEn: [
      'This battered heart feels numb beyond words, red wine swirling beside pouring midnight rain,',
      'A hundred explanations fail to mend what broke, leaving silence echoing across the room,',
      'Facing a reflection woven with scars wondering how someone once beloved grew so distant,',
      'Trying in vain as quiet tears flow inward deep beneath the surface.',
    ],
    preset: 'trap',
    customNotes: [493.88, 0, 587.33, 523.25, 493.88, 440.0, 392.0, 0, 440.0, 523.25, 493.88, 440.0, 392.0, 369.99, 329.63, 0],
    customBass: [82.41, 0, 82.41, 0, 73.42, 0, 73.42, 0, 65.41, 0, 65.41, 0, 61.74, 0, 82.41, 0],
  },
  {
    id: 'free-thsh-5-thang',
    title: '5 Tháng — Tinh Hà "Say Hi" (Livestage 4)',
    artists: 'Wren Evans, WEAN, Ali Hoàng Dương, Jaysonlei, Softserveboy',
    genre: 'Tinh Hà "Say Hi" · Acoustic Pop',
    region: 'Việt Nam · Tinh Hà "Say Hi"',
    tier: 'free',
    price: 0,
    bpm: 88,
    semitoneShift: 2,
    melodyVariant: 3,
    description: 'Bản nhạc giàu cảm xúc Livestage 4 của Wren Evans, WEAN, Ali Hoàng Dương, Jaysonlei.',
    lyrics: [
      'Đừng quên rằng anh đã ở đây đến cuối, anh nâng niu nỗi nhớ về em,',
      'Vì em mà lòng anh nay đóng cửa cài then chẳng ai muốn xem,',
      'Chờ em càng lâu càng làm anh yếu đuối, anh gom đầy nỗi nhớ về em,',
      'Khóa em vào lòng dù chỉ là trong giấc mơ vô vọng suốt năm tháng qua.',
    ],
    lyricsEn: [
      'Never forget I stood right here until the very end, treasuring every memory of you,',
      'Because of you my heart locked its shutters tightly where nobody else can look inside,',
      'Waiting longer only leaves me more fragile as longing piles higher day after day,',
      'Holding you safe inside my heart even if only within distant dreams.',
    ],
    preset: 'folk',
    customNotes: [523.25, 587.33, 659.25, 0, 587.33, 523.25, 493.88, 440.0, 392.0, 440.0, 493.88, 523.25, 440.0, 392.0, 329.63, 0],
    customBass: [130.81, 0, 196.0, 0, 110.0, 0, 164.81, 0, 87.31, 0, 130.81, 0, 98.0, 0, 130.81, 0],
  },
  {
    id: 'free-thsh-vuot-nguong-tinh-yeu',
    title: 'Vượt Ngưỡng Tình Yêu — Tinh Hà "Say Hi" (Livestage 4)',
    artists: 'HURRYKNG, Dương Domic, KIMLONG, Xuân Định K.Y, FrancisGotHeat',
    genre: 'Tinh Hà "Say Hi" · Pop Alternative',
    region: 'Việt Nam · Tinh Hà "Say Hi"',
    tier: 'free',
    price: 0,
    bpm: 118,
    semitoneShift: -3,
    melodyVariant: 1,
    description: 'Tiết mục Livestage 4 của HURRYKNG, Dương Domic, KIMLONG, Xuân Định K.Y, FrancisGotHeat.',
    lyrics: [
      'Nếu như có lần sau ánh mắt ta chạm nhau, anh sẽ ôm chặt em chẳng buông đâu,',
      'Dẫu bão giông bủa vây có anh luôn ở đây, chẳng điều gì quý giá hơn chính em lúc này,',
      'Còn nhiều điều vẫn chưa dám nói chỉ đành dở dang để một tình yêu đẹp bay theo trời xa,',
      'Hóa ra bao giấc mơ đành ngậm ngùi tan vỡ vượt ngưỡng tình yêu.',
    ],
    lyricsEn: [
      'If fate grants one more glance where our eyes meet, I will hold you close and never let go,',
      'Though fierce storms surround us I stand right beside you, nothing shines brighter than you right now,',
      'So many unspoken words left unfinished watching a beautiful romance drift into distant skies,',
      'Bittersweet dreams shattering gently beyond the threshold of love.',
    ],
    preset: 'rock',
    customNotes: [440.0, 523.25, 659.25, 587.33, 523.25, 440.0, 392.0, 440.0, 493.88, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25, 0],
    customBass: [110.0, 0, 110.0, 0, 87.31, 0, 87.31, 0, 130.81, 0, 130.81, 0, 98.0, 0, 98.0, 0],
  },
  {
    id: 'free-thsh-giai-cuu-the-gioi',
    title: 'Giải Cứu Thế Giới — Tinh Hà "Say Hi" (Livestage 4)',
    artists: 'JSOL, Sơn.K, IVAN, HYO, Softest Hard',
    genre: 'Tinh Hà "Say Hi" · Tech House EDM',
    region: 'Việt Nam · Tinh Hà "Say Hi"',
    tier: 'free',
    price: 0,
    bpm: 134,
    semitoneShift: 0,
    melodyVariant: 3,
    description: 'Bản hit Tech House EDM rộn ràng Livestage 4 của JSOL, Sơn.K, IVAN, HYO, Softest Hard.',
    lyrics: [
      'Có phải anh đã cứu thế giới ở một cuộc đời trước đây, nên là em mới bước tới dịu dàng và nắm tay,',
      'Đi qua bão giông đang cuộn xoay những tâm tư bủa vây, người đã vì anh mà ôm lấy,',
      'Và giờ thì cả thế giới của anh đang ở đây, là người con gái đứng trước mắt anh lúc này,',
      'Tưởng như chính anh đang nằm mơ có đâu ngờ mình may mắn đến nhường này!',
    ],
    lyricsEn: [
      'Must I have saved the entire world in some past life for you to walk gently up and hold my hand,',
      'Stepping past swirling storms and heavy doubts while you wrapped your arms softly around me,',
      'Now my whole bright universe stands right here before my eyes tonight,',
      'Pinching myself wondering if I am dreaming to be this endlessly fortunate!',
    ],
    preset: 'edm',
    customNotes: [523.25, 659.25, 783.99, 783.99, 880.0, 783.99, 659.25, 523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 987.77, 880.0, 783.99],
    customBass: [130.81, 130.81, 87.31, 87.31, 110.0, 110.0, 98.0, 98.0, 130.81, 130.81, 87.31, 87.31, 98.0, 98.0, 130.81, 98.0],
  },
  {
    id: 'free-thsh-perfume',
    title: 'Perfume — Tinh Hà "Say Hi" (Livestage 4)',
    artists: 'CONGB, buitruonglinh, Đặng Hồng Hải, Cody Nam Võ, Dylan Matthew',
    genre: 'Tinh Hà "Say Hi" · Pop Funk',
    region: 'Việt Nam · Tinh Hà "Say Hi"',
    tier: 'free',
    price: 0,
    bpm: 122,
    semitoneShift: 4,
    melodyVariant: 0,
    description: 'Pop Funk quyến rũ của CONGB, buitruonglinh, Đặng Hồng Hải, Cody Nam Võ, Dylan Matthew tại Livestage 4.',
    lyrics: [
      'Mùi hương nước hoa em thoáng qua làm cả không gian bỗng trở nên vấn vương khó tả,',
      'Mỗi chuyển động nhịp nhàng theo tiếng bass pop funk đánh thức mọi giác quan,',
      'Chỉ một ánh nhìn lướt qua đã lưu giữ trọn vẹn hương thơm ấy trong tâm trí,',
      'Đêm nay ánh đèn sân khấu hòa cùng dư vị ngọt ngào chẳng thể nào quên.',
    ],
    lyricsEn: [
      'A passing trace of your signature perfume fills the entire room with irresistible charm,',
      'Smooth pop-funk basslines awaken every sense in effortless rhythmic motion,',
      'One fleeting glance captures that sweet lingering scent forever inside memory,',
      'Stage spotlights shimmer softly with an unforgettable sweet afterglow tonight.',
    ],
    preset: 'pop',
    customNotes: [587.33, 739.99, 880.0, 739.99, 659.25, 0, 587.33, 659.25, 739.99, 880.0, 987.77, 880.0, 739.99, 659.25, 587.33, 0],
    customBass: [146.83, 0, 146.83, 0, 123.47, 0, 123.47, 0, 98.0, 0, 98.0, 0, 110.0, 0, 110.0, 0],
  },
  {
    id: 'free-thsh-theu-hoa-det-gam',
    title: 'Thêu Hoa Dệt Gấm — Tinh Hà "Say Hi" (Chung Kết)',
    artists: 'buitruonglinh, HURRYKNG, JSOL, CONGB',
    genre: 'Tinh Hà "Say Hi" · Chung Kết · Dân Gian Hiện Đại',
    region: 'Việt Nam · Tinh Hà "Say Hi"',
    tier: 'free',
    price: 0,
    bpm: 116,
    semitoneShift: 1,
    melodyVariant: 0,
    description: 'Tiết mục Chung Kết (Livestage 5) của buitruonglinh, HURRYKNG, JSOL, CONGB kết hợp dân gian truyền thống.',
    lyrics: [
      'Khéo tay nâng sợi tơ vương tình mình kết nên một chữ duyên, thêu hoa dệt gấm,',
      'Thêu hoa dệt gấm như trăng với sao tình tứ cho nhau, ta đan mắt môi thề với non sâu,',
      'Ngập tràn bao ánh dương nhẹ ôm lấy nơi trái tim anh lâu ngày khi dáng em nhẹ bước qua đây,',
      'Ngàn hoa thơm ngát hương nguyện đan lót trong gấm nhung may mối duyên mình giữ trong tay.',
    ],
    lyricsEn: [
      'Skillful hands lift golden silk threads weaving fate into blossoming brocade,',
      'Embroidering flowers like moon and stars whispering vows beneath ancient mountains,',
      'Radiant sunlight warms my waiting heart the moment your graceful footsteps pass near,',
      'Fragrant blossoms woven softly into velvet silk keeping our destined bond forever in hand.',
    ],
    preset: 'folk',
    customNotes: [523.25, 587.33, 783.99, 659.25, 587.33, 523.25, 440.0, 523.25, 659.25, 783.99, 880.0, 783.99, 659.25, 587.33, 523.25, 0],
    customBass: [130.81, 0, 196.0, 0, 110.0, 0, 164.81, 0, 146.83, 0, 220.0, 0, 98.0, 0, 130.81, 0],
  },
  {
    id: 'free-thsh-sau-hinh-bong-ay',
    title: 'Sau Hình Bóng Ấy (Sau Hình Bóng Khác) — Tinh Hà "Say Hi" (Chung Kết)',
    artists: 'Dương Domic, Captain Boy, Jaysonlei, Cody Nam Võ ft. LYHAN',
    genre: 'Tinh Hà "Say Hi" · Chung Kết · R&B Trap Ballad',
    region: 'Việt Nam · Tinh Hà "Say Hi"',
    tier: 'free',
    price: 0,
    bpm: 94,
    semitoneShift: 0,
    melodyVariant: 2,
    description: 'Tiết mục Chung Kết (Livestage 5) của Dương Domic, Captain Boy, Jaysonlei, Cody Nam Võ ft. LYHAN.',
    lyrics: [
      'Hàng triệu cơn mưa đang rơi xuống lòng mình vỡ nát rồi, thật khó để quên đi hình bóng ấy,',
      'Hình bóng ấy đang ở nơi đâu, nếu người còn nghe được thì hãy tin,',
      'Giữ nguyên cả thế giới lại mất đi hình bóng nàng, đâu hay ngày em đi cơ đồ hóa tro tàn,',
      'Giữa muôn trùng phương hướng hằng hà nỗi nhớ anh cất lên, xin cho anh câu trả lời.',
    ],
    lyricsEn: [
      'A million raindrops pour down leaving my heart shattered, unable to forget that silhouette,',
      'Where has that shadow gone across the distance — if you can still hear, please believe me,',
      'Holding the entire world while losing your trace, watching kingdoms turn to ashes when you left,',
      'Across endless horizons my longing cries out hoping to receive one final answer.',
    ],
    preset: 'trap',
    customNotes: [440.0, 0, 523.25, 493.88, 440.0, 392.0, 349.23, 392.0, 440.0, 523.25, 587.33, 523.25, 493.88, 440.0, 329.63, 0],
    customBass: [110.0, 0, 0, 110.0, 87.31, 0, 0, 87.31, 65.41, 0, 0, 65.41, 82.41, 0, 110.0, 0],
  },
  {
    id: 'free-thsh-buc-tranh-thang-sau',
    title: 'Bức Tranh Tháng Sáu — Tinh Hà "Say Hi" (Chung Kết)',
    artists: 'CoolKid, Wren Evans, Pháp Kiều, Đặng Hồng Hải',
    genre: 'Tinh Hà "Say Hi" · Chung Kết · Pop R&B',
    region: 'Việt Nam · Tinh Hà "Say Hi"',
    tier: 'free',
    price: 0,
    bpm: 112,
    semitoneShift: 2,
    melodyVariant: 1,
    description: 'Tiết mục Chung Kết (Livestage 5) tươi sáng của CoolKid, Wren Evans, Pháp Kiều, Đặng Hồng Hải.',
    lyrics: [
      'Chắc đây là yêu vì người làm anh ngẩn ngơ mỗi sớm mai, dệt những thanh âm đắp lên bức tranh tình yêu,',
      'Yêu đấy thương đấy vấn vương mãi theo cô nàng ẩm ương ấy, đầu lâng lâng trên mây,',
      'Từ ngày em bước tới cho cuộc đời màu áo mới, để cô đơn nó ghen tuông với ta và nàng,',
      'Anh mang tất cả chân thành đổi lấy trái tim em dành riêng cho anh.',
    ],
    lyricsEn: [
      'Surely this is love leaving me daydreaming every sunrise, weaving bright melodies onto our canvas,',
      'Fond and smitten chasing your playful heart, floating weightlessly above the clouds,',
      'Since you arrived painting life in vibrant new hues even loneliness envies the two of us,',
      'Offering every ounce of sincerity just to win your heart completely.',
    ],
    preset: 'pop',
    customNotes: [523.25, 659.25, 587.33, 523.25, 659.25, 783.99, 880.0, 783.99, 659.25, 587.33, 523.25, 659.25, 783.99, 659.25, 587.33, 523.25],
    customBass: [130.81, 0, 196.0, 0, 110.0, 0, 164.81, 0, 87.31, 0, 130.81, 0, 98.0, 0, 146.83, 0],
  },
  {
    id: 'free-thsh-casting',
    title: 'Casting — Tinh Hà "Say Hi" (Chung Kết Solo)',
    artists: 'Quang Hùng MasterD (ft. Pháo Northside)',
    genre: 'Tinh Hà "Say Hi" · Chung Kết Solo',
    region: 'Việt Nam · Tinh Hà "Say Hi"',
    tier: 'free',
    price: 0,
    bpm: 124,
    semitoneShift: 3,
    melodyVariant: 2,
    description: 'Tiết mục Chung kết Solo của Quang Hùng MasterD (hỗ trợ: Pháo Northside) tại Tinh Hà "Say Hi".',
    lyrics: [
      'Em ơi có khi nào con tim này lỡ lạc vào ngàn vì sao kiêu sa lấp lánh trong đôi mắt em,',
      'Gọi cho anh khi em muốn khóc anh sẽ bay nhanh như cơn lốc xóa sạch bao nỗi buồn trong em,',
      'Giận hờn nhau xin em đừng block, bao ngày qua xem như công cốc đừng xem anh như kẻ ngốc,',
      'Nếu anh là nhân vật chính trong phim ngôn tình, là đạo diễn em có đặc cách cho anh casting?',
    ],
    lyricsEn: [
      'Oh darling has my heart wandered among a thousand sparkling stars shining inside your eyes,',
      'Call me whenever you want to cry and I will race swift as wind to sweep sorrow away,',
      'Never block me when upset leaving all those days wasted — do not treat me like a fool,',
      'If I starred as lead in your romance film, as director would you pass me through casting?',
    ],
    preset: 'trap',
    customNotes: [587.33, 698.46, 783.99, 698.46, 587.33, 0, 523.25, 587.33, 698.46, 880.0, 783.99, 698.46, 587.33, 523.25, 440.0, 0],
    customBass: [146.83, 0, 146.83, 0, 110.0, 0, 110.0, 0, 116.54, 0, 116.54, 0, 130.81, 0, 146.83, 0],
  },
  {
    id: 'free-thsh-tell-me-why',
    title: 'Tell Me Why — Tinh Hà "Say Hi" (Chung Kết Solo)',
    artists: 'Dương Domic',
    genre: 'Tinh Hà "Say Hi" · Chung Kết Solo',
    region: 'Việt Nam · Tinh Hà "Say Hi"',
    tier: 'free',
    price: 0,
    bpm: 116,
    semitoneShift: 1,
    melodyVariant: 1,
    description: 'Tiết mục Chung kết Solo của Dương Domic tại Tinh Hà "Say Hi".',
    lyrics: [
      'Đề bài này sai hay do anh sai sao cứ mãi vô nghiệm giữa bao dòng suy nghĩ ngổn ngang,',
      'Tell me why why, anh tìm mọi công thức vẫn không tìm ra em ở nơi đâu,',
      'Đêm dài trôi qua từng phép thử đều quay về con số không lạnh lẽo,',
      'Tell me why, hãy nói một lời cho anh biết đáp án thật sự của trái tim em.',
    ],
    lyricsEn: [
      'Is this equation flawed or did I miscalculate, forever left with no solution in tangled thoughts,',
      'Tell me why, searching every known formula yet still unable to solve where you are,',
      'Long nights tick by as every experiment returns back to a cold zero,',
      'Tell me why — speak one honest word revealing the real answer inside your heart.',
    ],
    preset: 'pop',
    customNotes: [493.88, 587.33, 659.25, 0, 739.99, 659.25, 587.33, 493.88, 440.0, 523.25, 587.33, 659.25, 587.33, 523.25, 493.88, 0],
    customBass: [123.47, 0, 123.47, 0, 98.0, 0, 98.0, 0, 110.0, 0, 110.0, 0, 82.41, 0, 98.0, 0],
  },
  {
    id: 'free-thsh-top-1',
    title: 'TOP 1 (Trong Mắt Em) — Tinh Hà "Say Hi" (Chung Kết Solo)',
    artists: 'buitruonglinh',
    genre: 'Tinh Hà "Say Hi" · Chung Kết Solo',
    region: 'Việt Nam · Tinh Hà "Say Hi"',
    tier: 'free',
    price: 0,
    bpm: 108,
    semitoneShift: 2,
    melodyVariant: 3,
    description: 'Tiết mục Chung kết Solo của buitruonglinh tại Live Stage 5 Tinh Hà "Say Hi".',
    lyrics: [
      'Chẳng cần đứng đầu bảng xếp hạng thế giới, anh chỉ mong được làm Top 1 ở trong mắt em,',
      'Dịu dàng giữ lấy từng khoảnh khắc bình yên khi hai bàn tay khẽ đan vào nhau,',
      'Bao sóng gió ngoài kia đều hóa nhỏ bé khi nhìn thấy nụ cười em tỏa nắng,',
      'Trong mắt em anh mãi là người duy nhất chẳng gì thay thế được.',
    ],
    lyricsEn: [
      'Never mind topping global charts, I only wish to stay number one in your eyes,',
      'Tenderly holding every peaceful moment when our fingers gently intertwine,',
      'All storms outside shrink away the instant your bright smile lights the room,',
      'Inside your eyes I hope to remain the irreplaceable one forever.',
    ],
    preset: 'pop',
    customNotes: [523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25, 0, 587.33, 659.25, 783.99, 880.0, 783.99, 659.25, 587.33, 0],
    customBass: [130.81, 0, 196.0, 0, 146.83, 0, 220.0, 0, 110.0, 0, 164.81, 0, 87.31, 0, 98.0, 0],
  },
  {
    id: 'free-thsh-1000-thac-mac',
    title: '1000 Thắc Mắc — Tinh Hà "Say Hi" (Chung Kết Solo)',
    artists: 'HURRYKNG (ft. Vương Bình)',
    genre: 'Tinh Hà "Say Hi" · Chung Kết Solo',
    region: 'Việt Nam · Tinh Hà "Say Hi"',
    tier: 'free',
    price: 0,
    bpm: 98,
    semitoneShift: -1,
    melodyVariant: 0,
    description: 'Tiết mục Chung kết Solo của HURRYKNG (ft. Vương Bình) tại Tinh Hà "Say Hi".',
    lyrics: [
      'Một nghìn thắc mắc xoay quanh câu chuyện hai ta chẳng biết hỏi ai cho thấu hết,',
      'Từ những ngày ngây ngô đầu tiên đến khi trưởng thành vẫn giữ nguyên sự chân thành,',
      'Flow rap tự sự hòa cùng giọng hát ấm áp gợi lại bao câu hỏi chưa có lời đáp,',
      'Để âm nhạc thay lời giải bày tất cả nỗi lòng bấy lâu cất giữ.',
    ],
    lyricsEn: [
      'A thousand lingering questions swirl around our story with nobody else able to explain,',
      'From naive early days into growing older still keeping every ounce of honesty,',
      'Reflective rap verses blend with warm vocals echoing questions still awaiting answers,',
      'Letting music softly voice everything held quiet inside the heart.',
    ],
    preset: 'lofi',
    customNotes: [440.0, 493.88, 523.25, 440.0, 392.0, 440.0, 493.88, 0, 523.25, 587.33, 659.25, 587.33, 523.25, 493.88, 440.0, 0],
    customBass: [110.0, 0, 164.81, 0, 98.0, 0, 146.83, 0, 87.31, 0, 130.81, 0, 82.41, 0, 110.0, 0],
  },
  {
    id: 'free-thsh-vo-tinh-danh-roi',
    title: 'Vô Tình Đánh Rơi — Tinh Hà "Say Hi" (Chung Kết Solo)',
    artists: 'Captain Boy',
    genre: 'Tinh Hà "Say Hi" · Chung Kết Solo',
    region: 'Việt Nam · Tinh Hà "Say Hi"',
    tier: 'free',
    price: 0,
    bpm: 102,
    semitoneShift: 0,
    melodyVariant: 2,
    description: 'Tiết mục Chung kết Solo của Captain Boy tại Live Stage 5 Tinh Hà "Say Hi".',
    lyrics: [
      'Hà Nội lang thang chiều nay cớ sao chẳng thấy em ở đây, tình cảm lâu nay chỉ thế thôi à,',
      'Chợt nhận ra nước mắt rơi trong lòng anh mới biết tình yêu ấy chỉ có ở đa vũ trụ,',
      'Dù gì thì anh cũng vẫn phải bước tiếp thôi, giật mình nhận ra anh đã vô tình đánh rơi,',
      'Đánh rơi bông tuyết trên đời, chẳng có cơ hội anh đã đánh mất em rồi.',
    ],
    lyricsEn: [
      'Wandering Hanoi streets this evening wondering why you are nowhere in sight,',
      'Swallowing quiet tears realizing our love could only survive in some alternate universe,',
      'No matter what I must keep walking on, startled to realize I accidentally dropped you,',
      'Dropped a delicate snowflake in this life, missing my chance and losing you forever.',
    ],
    preset: 'pop',
    customNotes: [392.0, 440.0, 523.25, 493.88, 440.0, 392.0, 329.63, 0, 392.0, 440.0, 523.25, 587.33, 523.25, 493.88, 440.0, 0],
    customBass: [130.81, 0, 196.0, 0, 98.0, 0, 146.83, 0, 110.0, 0, 164.81, 0, 87.31, 0, 98.0, 0],
  },
  {
    id: 'free-thsh-yeu',
    title: 'YEU — Tinh Hà "Say Hi" (Chung Kết Solo)',
    artists: 'Wren Evans (ft. itsnk)',
    genre: 'Tinh Hà "Say Hi" · Chung Kết Solo',
    region: 'Việt Nam · Tinh Hà "Say Hi"',
    tier: 'free',
    price: 0,
    bpm: 122,
    semitoneShift: 4,
    melodyVariant: 1,
    description: 'Tiết mục Chung kết Solo điện tử phá cách của Wren Evans (ft. itsnk) tại Tinh Hà "Say Hi".',
    lyrics: [
      'Bóng dáng em yêu kiều mình đăm chiêu nhìn em phiêu chẳng thể phớt lờ,',
      'Tình đơn phương mình đã tới đây rồi anh muốn thấy em quan tâm đừng có để mình bơ vơ,',
      'Nhịp synth bùng cháy cuốn theo từng rung động chân thật không giấu giếm,',
      'Ba chữ đơn giản mà gói trọn cả bầu trời cảm xúc dành cho em.',
    ],
    lyricsEn: [
      'Watching your graceful silhouette leaves me spellbound unable to look away,',
      'Secret devotion brought me right here hoping you notice instead of leaving me adrift,',
      'Electric synth waves carry raw unfiltered heartbeat rhythms straight into the night,',
      'Three simple letters holding an entire sky full of affection for you.',
    ],
    preset: 'synthwave',
    customNotes: [587.33, 587.33, 739.99, 880.0, 739.99, 659.25, 587.33, 0, 659.25, 739.99, 880.0, 987.77, 880.0, 739.99, 659.25, 0],
    customBass: [146.83, 146.83, 146.83, 146.83, 110.0, 110.0, 110.0, 110.0, 123.47, 123.47, 123.47, 123.47, 98.0, 98.0, 98.0, 98.0],
  },
  {
    id: 'free-thsh-khong-tin-vao-anh',
    title: 'Không Tin Vào Anh Thì Anh Đây Tin Vào Ai — Tinh Hà "Say Hi" (Chung Kết Solo)',
    artists: 'WEAN',
    genre: 'Tinh Hà "Say Hi" · Chung Kết Solo',
    region: 'Việt Nam · Tinh Hà "Say Hi"',
    tier: 'free',
    price: 0,
    bpm: 130,
    semitoneShift: -2,
    melodyVariant: 3,
    description: 'Tiết mục Chung kết Solo của WEAN tại Live Stage 5 Tinh Hà "Say Hi".',
    lyrics: [
      'Âm nhạc anh từ tim âm nhạc anh nào đâu từ stream, cứ thấy núi là trèo rồi cứ thế vượt đèo,',
      'Sau bao lần đi kiếm nó anh công nhận anh hiếm có, ăn no mà đói mau dù chưa bao giờ đói flow,',
      'Baby woah không tin vào anh thì anh đây tin vào ai, không tin vào anh tin vào ai,',
      'Tự tin bước lên bằng chính con người thật và niềm đam mê cháy bỏng của mình.',
    ],
    lyricsEn: [
      'My music comes straight from the heart never chased for streams, climbing every mountain peak ahead,',
      'Through countless miles I earned my rare voice, forever hungry to drop razor-sharp flows,',
      'If I do not believe in myself then who on earth am I supposed to trust,',
      'Standing tall on authentic truth and burning creative passion.',
    ],
    preset: 'trap',
    customNotes: [523.25, 0, 523.25, 622.25, 587.33, 523.25, 466.16, 0, 523.25, 622.25, 698.46, 622.25, 587.33, 523.25, 466.16, 0],
    customBass: [65.41, 0, 65.41, 0, 77.78, 0, 77.78, 0, 58.27, 0, 58.27, 0, 65.41, 0, 77.78, 0],
  },
  {
    id: 'free-thsh-cho-chut',
    title: 'Chờ Chút... — Tinh Hà "Say Hi" (Chung Kết Solo)',
    artists: 'CONGB',
    genre: 'Tinh Hà "Say Hi" · Chung Kết Solo',
    region: 'Việt Nam · Tinh Hà "Say Hi"',
    tier: 'free',
    price: 0,
    bpm: 118,
    semitoneShift: 5,
    melodyVariant: 0,
    description: 'Tiết mục Chung kết Solo của CONGB tại Live Stage 5 Tinh Hà "Say Hi".',
    lyrics: [
      'Đêm đêm anh vẫn ngồi đếm còn bao tháng ngày trôi qua thì mình sẽ hết yêu xa,',
      'Trời bên ấy tạnh mưa chưa vẫn còn đây một chút nắng gửi đến em thay anh ở bên cạnh em,',
      'Chờ anh chút thôi khi mùa đông vừa sang xếp lại hết ngổn ngang rồi anh sẽ tìm tới,',
      'Vẫn gần em thôi dù xa cách khung trời, bước thêm vài bước anh đã về đây rồi.',
    ],
    lyricsEn: [
      'Night after night I count how many days remain until long distance finally ends,',
      'Has the rain stopped where you are — sending warm sunshine across to keep you company,',
      'Hold on just a little longer as winter arrives, tidying every worry till I rush to your side,',
      'Still close at heart despite distant skies, just a few more steps and I am home.',
    ],
    preset: 'pop',
    customNotes: [659.25, 783.99, 880.0, 0, 783.99, 659.25, 587.33, 659.25, 783.99, 880.0, 987.77, 880.0, 783.99, 659.25, 587.33, 0],
    customBass: [130.81, 0, 130.81, 0, 146.83, 0, 146.83, 0, 164.81, 0, 164.81, 0, 110.0, 0, 146.83, 0],
  },
  {
    id: 'free-thsh-do-4-love',
    title: 'Do 4 Love — Tinh Hà "Say Hi" (Chung Kết Solo)',
    artists: 'Cody Nam Võ',
    genre: 'Tinh Hà "Say Hi" · Chung Kết Solo',
    region: 'Việt Nam · Tinh Hà "Say Hi"',
    tier: 'free',
    price: 0,
    bpm: 125,
    semitoneShift: 2,
    melodyVariant: 2,
    description: 'Tiết mục Chung kết Solo vũ đạo bùng nổ của Cody Nam Võ tại Live Stage 5.',
    lyrics: [
      'I am so lonely, màn sương mù che phủ kín cả lối về, tìm em mà sao anh lại không thấy,',
      'Hằng đêm thầm mong được em cạnh bên để không lạnh buốt đôi vai,',
      'Anh đi từng bước chậm nhưng anh sẽ không dừng chân, so do not you ever give up,',
      'Hãy theo anh baby, follow me — tất cả những gì anh làm đều vì tình yêu.',
    ],
    lyricsEn: [
      'Mist blankets the path home as I wander lonely searching everywhere for a glimpse of you,',
      'Nightly wishing you were beside me keeping the winter chill away from my shoulders,',
      'Taking steady steps forward without ever halting my stride, never giving up,',
      'Follow my lead tonight — every move I make is purely out of love.',
    ],
    preset: 'edm',
    customNotes: [587.33, 698.46, 783.99, 0, 880.0, 783.99, 698.46, 587.33, 523.25, 587.33, 698.46, 783.99, 880.0, 783.99, 698.46, 0],
    customBass: [146.83, 146.83, 116.54, 116.54, 130.81, 130.81, 110.0, 110.0, 146.83, 146.83, 116.54, 116.54, 130.81, 130.81, 110.0, 110.0],
  },
  {
    id: 'free-thsh-2179',
    title: '2179 — Tinh Hà "Say Hi" (Chung Kết Solo)',
    artists: 'JSOL',
    genre: 'Tinh Hà "Say Hi" · Chung Kết Solo',
    region: 'Việt Nam · Tinh Hà "Say Hi"',
    tier: 'free',
    price: 0,
    bpm: 114,
    semitoneShift: 1,
    melodyVariant: 3,
    description: 'Tiết mục Chung kết Solo mang màu sắc viễn tưởng của JSOL tại Live Stage 5 Tinh Hà "Say Hi".',
    lyrics: [
      'Du hành xuyên thời gian đến năm hai một bảy chín giữa không gian rực rỡ ánh sao,',
      'Dẫu thế giới ngoài kia thay hình đổi dạng qua hàng trăm năm dài đằng đẵng,',
      'Ký ức và lời hẹn ước ngày hôm nay vẫn phát sáng như tín hiệu vượt thiên hà,',
      'Gửi lại một bản tình ca tương lai cho người anh luôn thương nhớ.',
    ],
    lyricsEn: [
      'Voyaging forward across time into 2179 beneath luminous futuristic constellations,',
      'Though cities and skies transform beyond recognition across an entire century,',
      'Today cherished promises still beam brightly like signals crossing deep space,',
      'Leaving behind a timeless future love song for the one always in mind.',
    ],
    preset: 'synthwave',
    customNotes: [440.0, 587.33, 659.25, 880.0, 659.25, 587.33, 523.25, 440.0, 493.88, 659.25, 783.99, 987.77, 783.99, 659.25, 587.33, 0],
    customBass: [110.0, 110.0, 110.0, 110.0, 98.0, 98.0, 98.0, 98.0, 87.31, 87.31, 87.31, 87.31, 82.41, 82.41, 82.41, 82.41],
  },
  {
    id: 'free-thsh-bot-xinh-yeu',
    title: 'Bớt Xinh Yêu — Tinh Hà "Say Hi" (Chung Kết Solo)',
    artists: 'Pháp Kiều',
    genre: 'Tinh Hà "Say Hi" · Chung Kết Solo',
    region: 'Việt Nam · Tinh Hà "Say Hi"',
    tier: 'free',
    price: 0,
    bpm: 128,
    semitoneShift: 3,
    melodyVariant: 1,
    description: 'Tiết mục Chung kết Solo cuốn hút của Pháp Kiều tại Live Stage 5 Tinh Hà "Say Hi".',
    lyrics: [
      'Đồ rê mi pha ly sangria khi em yêu đang đi qua, lỡ anh muốn ở đây cả đêm,',
      'Mùi hương ấy nồng nàn làm xao xuyến, là anh say em chứ không phải say men,',
      'Bớt xinh lại bớt xinh yêu lại đi, bớt xinh lại em bớt xinh anh bớt nhìn,',
      'Nhịp trap sắc sảo hòa cùng điệu nhảy quyến rũ khuấy đảo cả khán phòng.',
    ],
    lyricsEn: [
      'Do-re-mi pouring sweet sangria the moment you stroll by making me want to stay all night,',
      'That captivating fragrance steals my breath — intoxicated by you, never by the glass,',
      'Tone down that dazzling charm just a bit before I cannot take my eyes off you,',
      'Sharp trap rhythms fuse with magnetic poise lighting up the whole arena.',
    ],
    preset: 'trap',
    customNotes: [523.25, 587.33, 659.25, 698.46, 0, 659.25, 587.33, 523.25, 659.25, 698.46, 783.99, 698.46, 659.25, 587.33, 523.25, 0],
    customBass: [73.42, 0, 73.42, 0, 82.41, 0, 82.41, 0, 65.41, 0, 65.41, 0, 73.42, 0, 82.41, 0],
  },
  {
    id: 'free-thsh-ta-khong-nen',
    title: 'Ta Không Nên — Tinh Hà "Say Hi" (Chung Kết Solo)',
    artists: 'Jaysonlei ft. Saabirose',
    genre: 'Tinh Hà "Say Hi" · Chung Kết Solo',
    region: 'Việt Nam · Tinh Hà "Say Hi"',
    tier: 'free',
    price: 0,
    bpm: 90,
    semitoneShift: -3,
    melodyVariant: 2,
    description: 'Tiết mục Chung kết Solo của Jaysonlei ft. Saabirose tại Live Stage 5 Tinh Hà "Say Hi".',
    lyrics: [
      'Ta không nên thấy nhau vào một ngày nắng vì sợ chói chang lên tiếng yêu từ con tim,',
      'Ta không nên nắm tay vào một chiều mưa vì niềm đau sẽ đến sau ngàn lời hứa,',
      'Tiếng yêu nơi ánh mặt trời rọi vào từng giọt lệ để thấy cuộc đời đang gọi mời,',
      'Lý trí cấu xé bảo rằng ta không nên để con tim cả hai phải đau thương thêm.',
    ],
    lyricsEn: [
      'We should not meet on a blazing sunny day lest bright light exposes every trembling beat,',
      'We should not hold hands beneath evening rain fearing hurt behind countless promises,',
      'Love bathed in sunlight glistens through falling tears as life keeps calling out,',
      'Reason whispers torn warnings telling both hearts not to ache any deeper.',
    ],
    preset: 'lofi',
    customNotes: [440.0, 523.25, 493.88, 440.0, 392.0, 349.23, 392.0, 0, 440.0, 493.88, 523.25, 587.33, 523.25, 493.88, 440.0, 0],
    customBass: [110.0, 0, 164.81, 0, 87.31, 0, 130.81, 0, 98.0, 0, 146.83, 0, 82.41, 0, 110.0, 0],
  },
  {
    id: 'free-thsh-cay-cau-tinh-ai',
    title: 'Cây Cầu Tình Ái — Tinh Hà "Say Hi" (Chung Kết Solo)',
    artists: 'Sơn.K (ft. Yeolan)',
    genre: 'Tinh Hà "Say Hi" · Chung Kết Solo',
    region: 'Việt Nam · Tinh Hà "Say Hi"',
    tier: 'free',
    price: 0,
    bpm: 96,
    semitoneShift: 0,
    melodyVariant: 1,
    description: 'Tiết mục Chung kết Solo mang âm hưởng trữ tình của Sơn.K (ft. Yeolan) tại Tinh Hà "Say Hi".',
    lyrics: [
      'Đợi lá vào thu anh về gặp em, một chiều không mưa nắng rơi tóc mềm,',
      'Đò ai qua sông ngóng trông màu mắt, mắt em cười thương nhớ ai,',
      'Mắt em cười thương nhớ tôi — tình yêu là chi hỡi người tình ơi,',
      'Cây cầu tình ái bắc qua dòng sông quê dịu dàng ngân vang câu hát.',
    ],
    lyricsEn: [
      'Waiting until autumn leaves fall to meet you on a rainless afternoon with sunlight in your hair,',
      'A riverboat glides quietly by watching your smiling eyes, wondering who they miss,',
      'Smiling softly remembering me — oh love, what spell do you cast on this heart,',
      'A gentle bridge of affection spans across calm waters echoing sweet folk melodies.',
    ],
    preset: 'folk',
    customNotes: [523.25, 587.33, 659.25, 587.33, 523.25, 440.0, 392.0, 440.0, 523.25, 659.25, 783.99, 659.25, 587.33, 440.0, 392.0, 0],
    customBass: [130.81, 0, 196.0, 0, 146.83, 0, 220.0, 0, 110.0, 0, 164.81, 0, 98.0, 0, 130.81, 0],
  },
  {
    id: 'free-thsh-ai-cung-muon-lam-phao-hoa',
    title: 'Ai Cũng Muốn Làm Pháo Hoa — Tinh Hà "Say Hi" (Chung Kết Solo)',
    artists: 'Đặng Hồng Hải',
    genre: 'Tinh Hà "Say Hi" · Chung Kết Solo',
    region: 'Việt Nam · Tinh Hà "Say Hi"',
    tier: 'free',
    price: 0,
    bpm: 112,
    semitoneShift: 2,
    melodyVariant: 0,
    description: 'Tiết mục Chung kết Solo bừng sáng khát vọng của Đặng Hồng Hải tại Live Stage 5 Tinh Hà "Say Hi".',
    lyrics: [
      'Từng nghĩ phải rực rỡ trở thành vì sao sáng nhất mà bước chân thời gian khiến bao lần ta lung lay,',
      'Ai cũng chỉ muốn mình được trở thành pháo hoa rực sáng ngay trong màn đêm giữa những tinh hà,',
      'Nhưng sẽ có ai ở đây ngắm lấy bầu trời đêm nay như là anh thắp sáng hy vọng trong tim,',
      'Và chẳng thể nào tàn nhanh, ngọn đuốc ấm áp nơi tình yêu luôn luôn cháy mãi.',
    ],
    lyricsEn: [
      'Once dreaming of becoming the brightest star even when passing time tested every step,',
      'Everyone longs to bloom like brilliant fireworks illuminating midnight skies among constellations,',
      'Who will look up tonight watching the sky glow as I kindle warm hope deep inside,',
      'Never fading out too fast, an eternal warm torch of love forever burning bright.',
    ],
    preset: 'epic',
    customNotes: [440.0, 523.25, 659.25, 783.99, 880.0, 0, 783.99, 659.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 880.0, 783.99, 0],
    customBass: [110.0, 0, 110.0, 164.81, 87.31, 0, 87.31, 130.81, 130.81, 0, 130.81, 196.0, 98.0, 0, 146.83, 0],
  },
  {
    id: 'free-thsh-1-ke-dang-thuong',
    title: '1 Kẻ Đáng Thương 1 Người Đáng Trách — Tinh Hà "Say Hi" (Chung Kết Solo)',
    artists: 'CoolKid (ft. Ánh Sáng AZA)',
    genre: 'Tinh Hà "Say Hi" · Chung Kết Solo',
    region: 'Việt Nam · Tinh Hà "Say Hi"',
    tier: 'free',
    price: 0,
    bpm: 85,
    semitoneShift: -2,
    melodyVariant: 3,
    description: 'Tiết mục Chung kết Solo giàu nội tâm của CoolKid (ft. Ánh Sáng AZA) tại Live Stage 5.',
    lyrics: [
      'Lòng vu vơ với mớ tâm sự rất đời, tình cảm em trao lâu nay chỉ là nhất thời,',
      'Mây đen phủ trời nắng tắt một màu bi thương, quán cũ anh ghé vào lối cũ hoài niệm cô liêu,',
      'Vậy ta phải trách kẻ vô tình hay là trách mình ngu ngốc trao em trọn trái tim,',
      'Họ nhìn anh như một kẻ đáng thương, ương bướng đâm đầu thương kẻ đáng trách.',
    ],
    lyricsEn: [
      'Drifting through quiet heavy thoughts realizing your fleeting affection lasted just a season,',
      'Dark clouds gather as sunlight fades over the familiar old cafe filled with lonely echoes,',
      'Should we blame the heartless one or blame ourselves for giving away a whole fragile heart,',
      'Looking on as one pitiable fool stubbornly keeps loving someone unworthy of blame.',
    ],
    preset: 'lofi',
    customNotes: [392.0, 440.0, 493.88, 440.0, 392.0, 329.63, 293.66, 0, 349.23, 392.0, 440.0, 392.0, 349.23, 329.63, 293.66, 0],
    customBass: [82.41, 0, 123.47, 0, 110.0, 0, 164.81, 0, 87.31, 0, 130.81, 0, 98.0, 0, 82.41, 0],
  },
  {
    id: 'free-thsh-u-thi-anh-da-lon',
    title: 'Ừ Thì Anh Đã Lớn — Tinh Hà "Say Hi" (Chung Kết Solo)',
    artists: 'Xuân Định K.Y',
    genre: 'Tinh Hà "Say Hi" · Chung Kết Solo',
    region: 'Việt Nam · Tinh Hà "Say Hi"',
    tier: 'free',
    price: 0,
    bpm: 95,
    semitoneShift: 1,
    melodyVariant: 2,
    description: 'Tiết mục Chung kết Solo của Xuân Định K.Y tại Live Stage 5 Tinh Hà "Say Hi".',
    lyrics: [
      'Lối vào tim em hơi quanh co nhiều cạm bẫy lấp ló bày trò chẳng điều gì cản được tình anh,',
      'Người hẹn anh sang bên Đông mà người chạy sang bên Tây, khi con tim chẳng muốn nghe lời,',
      'Đừng vờn anh như thế bé anh chẳng chịu được đâu, mới gặp nhau mà sao em cứ vẩn vơ trong đầu,',
      'Ừ thì anh đã lớn bé đừng có phụ tình anh, dập dìu như con sóng đánh em vỗ về lòng anh.',
    ],
    lyricsEn: [
      'The path to your heart winds through playful twists yet nothing holds my devotion back,',
      'Promising to meet in the east while dashing west whenever a restless heart refuses rules,',
      'Quit teasing me like that before I lose my cool — just met yet filling every thought,',
      'Yes I have grown up so never break my trust, let gentle waves soothe my beating heart.',
    ],
    preset: 'pop',
    customNotes: [523.25, 587.33, 659.25, 587.33, 523.25, 440.0, 493.88, 523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25, 493.88, 0],
    customBass: [130.81, 0, 130.81, 0, 98.0, 0, 98.0, 0, 110.0, 0, 110.0, 0, 87.31, 0, 98.0, 0],
  },
  {
    id: 'free-thsh-the-stars',
    title: 'The Stars — Anh Trai "Say Hi" (Theme Song Mùa 1)',
    artists: '30 Anh Trai "Say Hi"',
    genre: 'Vũ Trụ "Say Hi" · Theme Anthem',
    region: 'Việt Nam · Vũ Trụ "Say Hi"',
    tier: 'free',
    price: 0,
    bpm: 126,
    semitoneShift: 4,
    melodyVariant: 0,
    description: 'Ca khúc chủ đề chính thức của Anh Trai "Say Hi" Mùa 1, hòa giọng bùng nổ cùng 30 Anh Trai.',
    lyrics: [
      'Bầu trời đêm bừng sáng bởi ánh hào quang của những ngôi sao không ngại thử thách,',
      'Đứng chung một sân khấu cất cao lời ca tuổi trẻ rực rỡ chẳng thể phai mờ,',
      'Vươn tay chạm tới những vì tinh tú sáng nhất giữa biển lightstick lung linh,',
      'Say Hi chào đón hành trình mới viết nên kỳ tích âm nhạc Việt Nam.',
    ],
    lyricsEn: [
      'Midnight skies blaze bright with radiant starlight from fearless dreamers,',
      'Standing together on one grand stage raising youthful anthems that never fade,',
      'Reaching skyward to touch the brightest stars above shimmering oceans of lightsticks,',
      'Say Hi to a bold new chapter writing milestones across Vietnamese music.',
    ],
    preset: 'epic',
    customNotes: [523.25, 659.25, 783.99, 1046.5, 880.0, 783.99, 659.25, 783.99, 880.0, 987.77, 1046.5, 880.0, 783.99, 659.25, 587.33, 0],
    customBass: [130.81, 0, 130.81, 0, 110.0, 0, 110.0, 0, 87.31, 0, 87.31, 0, 98.0, 0, 98.0, 0],
  },
  {
    id: 'free-thsh-all-eyes-on-us',
    title: 'All Eyes On Us — Anh Trai "Say Hi" Mùa 2 (Final Stage)',
    artists: '30 Anh Trai "Say Hi" Mùa 2',
    genre: 'Vũ Trụ "Say Hi" · Future Bass EDM',
    region: 'Việt Nam · Vũ Trụ "Say Hi"',
    tier: 'free',
    price: 0,
    bpm: 128,
    semitoneShift: 1,
    melodyVariant: 3,
    description: 'Ca khúc trình diễn chung đêm Chung Kết của 30 Anh Trai "Say Hi" Mùa 2.',
    lyrics: [
      'Mọi ánh nhìn đều hướng về tâm điểm sân khấu rực lửa trong đêm chung kết,',
      'Từng bước nhảy đồng điệu bùng nổ năng lượng mạnh mẽ chẳng thể cản bước,',
      'All eyes on us — tỏa khí chất dẫn đầu khẳng định bản lĩnh thế hệ mới,',
      'Cùng nhau nâng cúp vinh quang giữa biển reo hò rực sáng.',
    ],
    lyricsEn: [
      'All eyes lock straight onto the blazing grand finale stage tonight,',
      'Synchronized choreography unleashes unstoppable electric momentum across the arena,',
      'All eyes on us — radiating bold leadership and fearless next-generation flair,',
      'Celebrating radiant triumph together beneath thunderous cheers.',
    ],
    preset: 'edm',
    customNotes: [659.25, 659.25, 783.99, 880.0, 659.25, 0, 587.33, 659.25, 783.99, 880.0, 1046.5, 880.0, 783.99, 659.25, 587.33, 0],
    customBass: [110.0, 110.0, 87.31, 87.31, 130.81, 130.81, 98.0, 98.0, 110.0, 110.0, 87.31, 87.31, 130.81, 130.81, 98.0, 98.0],
  },
  {
    id: 'free-thsh-the-real-aura',
    title: 'The Real Aura — Em Xinh "Say Hi" (Theme Song)',
    artists: 'Dàn Em Xinh "Say Hi"',
    genre: 'Vũ Trụ "Say Hi" · Synthwave',
    region: 'Việt Nam · Vũ Trụ "Say Hi"',
    tier: 'free',
    price: 0,
    bpm: 120,
    semitoneShift: -3,
    melodyVariant: 1,
    description: 'Ca khúc chủ đề The Real Aura thuộc chương trình Em Xinh "Say Hi" trong Vũ Trụ "Say Hi".',
    lyrics: [
      'Tỏa ra hào quang chân thật từ chính phong cách và bản lĩnh riêng biệt,',
      'Ánh đèn neon rực rỡ phản chiếu nét cuốn hút đầy tự tin trên sân khấu,',
      'Không rập khuôn bất kỳ ai, mỗi cô gái là một mảnh ghép tỏa sáng độc bản,',
      'The Real Aura — bừng sáng rạng ngời trong từng giai điệu hiện đại.',
    ],
    lyricsEn: [
      'Radiating an authentic golden aura born from fearless originality and poise,',
      'Bright neon lights reflect magnetic confidence shining across the stage,',
      'Breaking every mold as each artist sparkles with unmistakable individuality,',
      'The Real Aura — glowing brightly through sleek modern synth grooves.',
    ],
    preset: 'synthwave',
    customNotes: [523.25, 659.25, 587.33, 523.25, 493.88, 523.25, 659.25, 783.99, 659.25, 587.33, 523.25, 493.88, 440.0, 523.25, 587.33, 0],
    customBass: [110.0, 110.0, 110.0, 110.0, 130.81, 130.81, 130.81, 130.81, 87.31, 87.31, 87.31, 87.31, 98.0, 98.0, 98.0, 98.0],
  },

  // ======================== 100 BÀI NHẠC VIP ĐA THỂ LOẠI THẾ GIỚI ========================
  // --- NHÓM 1: VIỆT NAM (1 - 10) ---
  {
    id: 'vip-001',
    title: 'Lưu Bút Đêm Xanh',
    genre: 'Bolero · Guitar Thùng',
    region: 'Việt Nam',
    tier: 'vip',
    price: 10000,
    bpm: 76,
    semitoneShift: 0,
    melodyVariant: 0,
    description: 'Điệu Bolero chậm rãi, dây bass trầm ấm và đàn dây trữ tình.',
    lyrics: [
      'Đêm nay ngồi viết mấy dòng lưu bút gửi lại tháng năm,',
      'Kỷ niệm xưa còn mãi trong trang giấy ép nhành hoa tím,',
      'Điệu nhạc buồn man mác theo tiếng đàn ngân nga sâu lắng,',
      'Hẹn ngày mai gặp lại khi ước mơ nở hoa rực rỡ.',
    ],
    preset: 'bolero',
  },
  {
    id: 'vip-002',
    title: 'Đêm Hội Quan Họ Kinh Bắc',
    genre: 'Quan Họ · Sáo & Đàn Nguyệt',
    region: 'Việt Nam',
    tier: 'vip',
    price: 12000,
    bpm: 88,
    semitoneShift: 2,
    melodyVariant: 1,
    description: 'Ngũ cung Bắc Bộ luyến láy duyên dáng trên nhịp trống hội.',
    lyrics: [
      'Người ơi người ở đừng về nghe câu hát giao duyên đầu xuân,',
      'Áo tứ thân bay nhẹ trên bến nước đình làng rêu phong,',
      'Nón quai thao nghiêng che nụ cười thắm tình quê hương,',
      'Ngân vang lời ca cổ truyền thấm đẫm hồn Việt ngàn năm.',
    ],
    preset: 'folk',
  },
  {
    id: 'vip-003',
    title: 'Bến Ninh Kiều Đêm Trăng',
    genre: 'Cải Lương · Đàn Kìm & Tranh',
    region: 'Việt Nam',
    tier: 'vip',
    price: 12000,
    bpm: 78,
    semitoneShift: -2,
    melodyVariant: 2,
    description: 'Âm hưởng vọng cổ phương Nam sâu lắng hòa quyện tiếng sông nước.',
    lyrics: [
      'Gió Hậu Giang thổi mát ánh đèn hoa đăng lung linh mặt nước,',
      'Tiếng đàn kìm rao nhịp mở đầu câu vọng cổ ngọt ngào,',
      'Nhớ miền Tây phù sa màu mỡ nuôi lớn bao thế hệ,',
      'Mang chữ hiếu nghĩa tình vào từng trang sách luyện thi.',
    ],
    preset: 'folk',
  },
  {
    id: 'vip-004',
    title: 'Cung Đình Nhã Nhạc Huế',
    genre: 'Nhã Nhạc · Sáo & Nhị',
    region: 'Việt Nam',
    tier: 'vip',
    price: 15000,
    bpm: 82,
    semitoneShift: 4,
    melodyVariant: 3,
    description: 'Di sản âm nhạc cung đình Huế trang nghiêm mà thanh thoát.',
    lyrics: [
      'Cửa Ngọ Môn trầm mặc soi bóng dòng sông Hương êm ả,',
      'Tiếng nhã nhạc cung đình vang vọng khí phách cố đô xưa,',
      'Từng nhịp phách khoan thai khơi dậy lòng tự hào dân tộc,',
      'Vững bước nối tiếp truyền thống hiếu học ngàn đời.',
    ],
    preset: 'folk',
  },
  {
    id: 'vip-005',
    title: 'Áo Dài Phố Cổ Hà Nội',
    genre: 'V-Pop · Ballad Dương Cầm',
    region: 'Việt Nam',
    tier: 'vip',
    price: 12000,
    bpm: 86,
    semitoneShift: -3,
    melodyVariant: 2,
    description: 'Ballad Việt dịu êm gợi nhớ mùa thu hoa sữa và hồ Hoàn Kiếm.',
    lyrics: [
      'Mùa thu Hà Nội phủ vàng lá sấu rơi đầy vỉa hè quen,',
      'Tà áo dài trắng tinh khôi lướt qua cầu Thê Húc sớm mai,',
      'Hương cốm mới thoang thoảng trong làn gió heo may nhẹ,',
      'Ghi lại dấu ấn thanh xuân tươi đẹp nhất đời học sinh.',
    ],
    preset: 'pop',
  },
  {
    id: 'vip-006',
    title: 'Sài Gòn Đêm Không Ngủ (V-Rap)',
    genre: 'V-HipHop · Trap Việt',
    region: 'Việt Nam',
    tier: 'vip',
    price: 18000,
    bpm: 136,
    semitoneShift: 1,
    melodyVariant: 1,
    description: 'Beat Rap Việt hiện đại với bass 808 căng đét và hi-hat dồn dập.',
    lyrics: [
      'Ánh đèn thành phố rực sáng từ đại lộ ra bờ sông đêm,',
      'Flow nhanh chuẩn nhịp đập tan mọi hoài nghi bản thân,',
      'Luyện đề tới khuya nhưng nụ cười luôn giữ trên môi,',
      'Từ thành phố mang tên Bác vươn tầm thế hệ mới.',
    ],
    preset: 'trap',
  },
  {
    id: 'vip-007',
    title: 'Tây Nguyên Tiếng Cồng Chiêng',
    genre: 'Dân Gian · Cồng Chiêng & Trống',
    region: 'Việt Nam',
    tier: 'vip',
    price: 15000,
    bpm: 110,
    semitoneShift: -4,
    melodyVariant: 2,
    description: 'Âm thanh đại ngàn hùng tráng hòa cùng nhịp trống hội nhà Rông.',
    lyrics: [
      'Lửa trại bập bùng giữa núi rừng Tây Nguyên bao la gió lộng,',
      'Tiếng cồng chiêng ngân vang đánh thức đại ngàn hùng vĩ,',
      'Vòng xoang nắm tay kết nối tinh thần đoàn kết bất diệt,',
      'Truyền lửa quyết tâm chinh phục đỉnh cao tri thức mới.',
    ],
    preset: 'epic',
  },
  {
    id: 'vip-008',
    title: 'Mưa Rừng Trường Sơn',
    genre: 'Bolero · Slow Guitar',
    region: 'Việt Nam',
    tier: 'vip',
    price: 12000,
    bpm: 72,
    semitoneShift: 3,
    melodyVariant: 1,
    description: 'Tiếng guitar thùng réo rắt mang hồn quê hương qua từng nốt trầm.',
    lyrics: [
      'Mưa giăng trắng đỉnh đèo mây phủ kín lối mòn năm xưa,',
      'Tiếng đàn thùng gảy nhẹ sưởi ấm lòng người lữ khách xa,',
      'Uống nước nhớ nguồn khắc ghi công lao cha ông đi trước,',
      'Học tập chăm chỉ xứng đáng truyền thống anh hùng bất khuất.',
    ],
    preset: 'bolero',
  },
  {
    id: 'vip-009',
    title: 'Vinh Quang Bến Nhà Rồng',
    genre: 'Cách Mạng · Giao Hưởng Hào Hùng',
    region: 'Việt Nam',
    tier: 'vip',
    price: 15000,
    bpm: 106,
    semitoneShift: 2,
    melodyVariant: 1,
    description: 'Hành khúc khí thế sục sôi tiếp thêm động lực bứt phá điểm số.',
    lyrics: [
      'Sóng vỗ bến cảng xưa ghi dấu bước chân người đi tìm đường,',
      'Ngọn cờ đỏ sao vàng tung bay rạng rỡ trời xanh tự do,',
      'Tuổi trẻ hôm nay mang tri thức dựng xây non sông gấm vóc,',
      'Vững tin tiến bước viết tiếp bản anh hùng ca thời đại.',
    ],
    preset: 'epic',
  },
  {
    id: 'vip-010',
    title: 'Vinahouse Siêu Bùng Nổ',
    genre: 'Vinahouse · Club Remix',
    region: 'Việt Nam',
    tier: 'vip',
    price: 20000,
    bpm: 136,
    semitoneShift: 5,
    melodyVariant: 2,
    description: 'Bass nảy đặc trưng sân khấu đêm Việt Nam cực sung cho giờ giải lao.',
    lyrics: [
      'Nhịp bass nảy tưng bừng khuấy động cả căn phòng học nhóm,',
      'Bật đèn led rực rỡ chào đón kỷ lục XP mới vừa lập,',
      'Quên hết mệt mỏi sau hàng giờ giải toán hình học hóc búa,',
      'Quay ngay vòng may mắn hốt trọn rương quà Thần Thoại.',
    ],
    preset: 'edm',
  },

  // --- NHÓM 2: EDM, HOUSE, TRANCE, DUBSTEP, DNB, PHONK (11 - 28) ---
  {
    id: 'vip-011',
    title: 'Sân Khấu Ánh Sáng (EDM Drop)',
    genre: 'EDM · Festival',
    region: 'Hà Lan / Châu Âu',
    tier: 'vip',
    price: 15000,
    bpm: 128,
    semitoneShift: 0,
    melodyVariant: 0,
    description: 'Trống kick dồn dập kết hợp hợp âm supersaw bùng nổ năng lượng.',
    lyrics: [
      'Đếm ngược ba hai một cả khán đài bừng sáng ánh neon,',
      'Nhịp bass rung chuyển đất trời thổi bùng ngọn lửa đam mê,',
      'Giơ cao đôi tay đón cơn mưa sao băng rơi xuống đêm nay,',
      'Bứt phá mọi giới hạn chinh phục ngôi vương Thần Thoại!',
    ],
    preset: 'edm',
  },
  {
    id: 'vip-012',
    title: 'Tốc Độ Phonk Bất Bại',
    genre: 'Phonk · Cowbell 808',
    region: 'Memphis / Toàn cầu',
    tier: 'vip',
    price: 20000,
    bpm: 138,
    semitoneShift: 0,
    melodyVariant: 0,
    description: 'Tiếng chuông cowbell đặc trưng kết hợp sub-bass 808 cực căng.',
    lyrics: [
      'Bật chế độ tăng tốc lao vút qua màn đêm rực lửa,',
      'Không lùi bước trước đối thủ trên đường đua điểm số cao,',
      'Mỗi cú quay là một pha bứt tốc ngoạn mục không tưởng,',
      'Giữ vững phong độ nhà vô địch chẳng ai cản nổi!',
    ],
    preset: 'phonk',
  },
  {
    id: 'vip-013',
    title: 'Tokyo Drift Night Phonk',
    genre: 'Drift Phonk · Siêu Căng',
    region: 'Nhật Bản / Phonk',
    tier: 'vip',
    price: 22000,
    bpm: 144,
    semitoneShift: 3,
    melodyVariant: 1,
    description: 'Tiết tấu drift tốc độ cao qua những khúc cua đèo Hakone đêm khuya.',
    lyrics: [
      'Đèn pha xé màn sương trên con đèo uốn lượn núi Phú Sĩ,',
      'Ống xả rền vang theo tiếng chuông cowbell dồn dập liên hồi,',
      'Phản xạ chớp nhoáng xử lý mọi câu hỏi khó trong một giây,',
      'Cán đích đầu tiên bỏ xa bảng xếp hạng phía sau lưng.',
    ],
    preset: 'phonk',
  },
  {
    id: 'vip-014',
    title: 'Brazil Funk Phonk Carnaval',
    genre: 'Brazilian Phonk · Baile',
    region: 'Brazil',
    tier: 'vip',
    price: 22000,
    bpm: 132,
    semitoneShift: -2,
    melodyVariant: 2,
    description: 'Bass Brazil Funk giật mạnh hòa cùng cowbell Nam Mỹ bùng cháy.',
    lyrics: [
      'Nhịp điệu Rio bùng nổ khắp đường phố lễ hội rực sắc màu,',
      'Sub-bass gõ nhịp dồn dập khiến trái tim đập nhanh hứng khởi,',
      'Tung cú sút huyền thoại xuyên thủng mọi thử thách học đường,',
      'Ăn mừng chiến thắng vang dội như sân vận động Maracanã.',
    ],
    preset: 'phonk',
  },
  {
    id: 'vip-015',
    title: 'Ibiza Sunset Deep House',
    genre: 'Deep House · Chill Club',
    region: 'Tây Ban Nha',
    tier: 'vip',
    price: 15000,
    bpm: 122,
    semitoneShift: -3,
    melodyVariant: 1,
    description: 'Bassline trầm ấm cùng tiếng organ Deep House hoàng hôn Địa Trung Hải.',
    lyrics: [
      'Mặt trời lặn dần xuống mặt biển Địa Trung Hải tím biếc,',
      'Nhịp kick bốn phách đều đặn dẫn lối tâm trí vào trạng thái tập trung,',
      'Không ồn ào vội vã mà đầy sức sống và cảm hứng sáng tạo,',
      'Giải quyết trọn vẹn đề thi thử với tâm thế thư thái nhất.',
    ],
    preset: 'edm',
  },
  {
    id: 'vip-016',
    title: 'Biển Xanh Tropical House',
    genre: 'Tropical House · Marimba',
    region: 'Na Uy / Bắc Âu',
    tier: 'vip',
    price: 14000,
    bpm: 114,
    semitoneShift: 4,
    melodyVariant: 2,
    description: 'Tiếng sáo pan flute & marimba rộn ràng tràn đầy vitamin D mùa hè.',
    lyrics: [
      'Ánh nắng vùng vịnh xanh ngát mang theo tiếng đàn gõ gỗ vui tai,',
      'Gió biển thổi tung trang sách mở ra chân trời kiến thức mới,',
      'Tâm trạng phơi phới giúp ghi nhớ từ vựng nhanh gấp ba lần,',
      'Học mà như đang du lịch quanh những hòn đảo thiên đường.',
    ],
    preset: 'edm',
  },
  {
    id: 'vip-017',
    title: 'Berlin Underground Techno',
    genre: 'Acid Techno · Industrial',
    region: 'Đức',
    tier: 'vip',
    price: 18000,
    bpm: 138,
    semitoneShift: -4,
    melodyVariant: 3,
    description: 'Bassline 303 dồn dập chuẩn hộp đêm Berlin tăng tốc phản xạ não bộ.',
    lyrics: [
      'Đèn strobe chớp nhịp đều trong không gian công nghiệp tối giản,',
      'Tần số cộng hưởng kích hoạt chế độ tập trung thép không mệt mỏi,',
      'Từng giây đếm ngược trên đồng hồ hóa thành sức mạnh bứt phá,',
      'Lập trình tư duy sắc bén như cỗ máy chính xác người Đức.',
    ],
    preset: 'edm',
  },
  {
    id: 'vip-018',
    title: 'Ánh Sao Trance Thiên Hà',
    genre: 'Uplifting Trance · Synth',
    region: 'Hà Lan',
    tier: 'vip',
    price: 18000,
    bpm: 138,
    semitoneShift: 2,
    melodyVariant: 1,
    description: 'Arpeggio bay bổng đưa bạn bay xuyên qua những tinh vân rực rỡ.',
    lyrics: [
      'Bay vút qua dải Ngân Hà giữa ngàn vì sao lấp lánh ánh bạc,',
      'Dải synth arpeggio dâng trào nâng bước khát vọng vươn cao,',
      'Mọi giới hạn cấp độ đều tan biến khi năng lượng dâng tràn,',
      'Chạm tay tới bầu trời Thủ Khoa giữa tiếng nhạc thiên đường.',
    ],
    preset: 'synthwave',
  },
  {
    id: 'vip-019',
    title: 'Future Bass Cầu Vồng',
    genre: 'Future Bass · Kawaii Drop',
    region: 'Mỹ / Nhật Bản',
    tier: 'vip',
    price: 16000,
    bpm: 145,
    semitoneShift: 5,
    melodyVariant: 2,
    description: 'Hợp âm wobble LFO rực rỡ màu sắc cùng tiếng chuông điện tử dễ thương.',
    lyrics: [
      'Bảy sắc cầu vồng nở rộ sau cơn mưa rào buổi chiều rực rỡ,',
      'Tiếng synth nhấp nhô vui nhộn thắp sáng cả góc bàn học nhỏ,',
      'Mỗi câu trả lời đúng là một bông pháo giấy tung bay rạng ngời,',
      'Tạo nên bộ sưu tập huy hiệu rực rỡ sắc màu tương lai.',
    ],
    preset: 'edm',
  },
  {
    id: 'vip-020',
    title: 'Sấm Sét Dubstep Vũ Trụ',
    genre: 'Dubstep · Heavy Wobble Bass',
    region: 'Anh Quốc',
    tier: 'vip',
    price: 20000,
    bpm: 140,
    semitoneShift: -5,
    melodyVariant: 3,
    description: 'Tiếng bass gầm nặng đô London bẻ gãy mọi bài toán hóc búa.',
    lyrics: [
      'Sấm sét rạch ngang bầu trời báo hiệu cú drop kinh thiên động địa,',
      'Sóng âm trầm mạnh mẽ phá tan mọi rào cản khó khăn trước mắt,',
      'Dữ dội quyết đoán nhưng vẫn chuẩn xác tới từng phép tính,',
      'Khẳng định bản lĩnh bậc thầy giải đề không đối thủ.',
    ],
    preset: 'metal',
  },
  {
    id: 'vip-021',
    title: 'London Drum & Bass Siêu Tốc',
    genre: 'Drum & Bass · Liquid 172',
    region: 'Anh Quốc',
    tier: 'vip',
    price: 19000,
    bpm: 168,
    semitoneShift: 1,
    melodyVariant: 2,
    description: 'Breakbeat nhanh như chớp hòa cùng hợp âm Liquid êm mượt.',
    lyrics: [
      'Nhịp trống breakbeat lao đi như đoàn tàu cao tốc xuyên màn đêm,',
      'Vừa tốc độ chóng mặt vừa mượt mà như dòng suối ánh trăng,',
      'Gõ đáp án minigame nhanh hơn cả tốc độ ánh sáng trên màn hình,',
      'Chiến thắng vang dội bảng vàng Top 10 toàn quốc.',
    ],
    preset: 'edm',
  },
  {
    id: 'vip-022',
    title: 'Defqon Hardstyle Chiến Binh',
    genre: 'Hardstyle · Reverse Bass',
    region: 'Hà Lan',
    tier: 'vip',
    price: 21000,
    bpm: 150,
    semitoneShift: -1,
    melodyVariant: 0,
    description: 'Kick cứng thép & melody sử thi bùng nổ cực hạn đấu trường.',
    lyrics: [
      'Hàng vạn ngọn đuốc thắp sáng đấu trường chiến binh bất khuất,',
      'Nhịp kick dội thẳng lồng ngực tiếp thêm ý chí sắt đá ngàn cân,',
      'Không bao giờ bỏ cuộc dù bài tập có dài và khó tới đâu,',
      'Giơ cao chiếc cúp vô địch giữa biển ánh sáng rực rỡ.',
    ],
    preset: 'epic',
  },
  {
    id: 'vip-023',
    title: 'Synthwave 1984 Đêm Neon',
    genre: 'Synthwave · Retrowave',
    region: 'Mỹ / Retro',
    tier: 'vip',
    price: 15000,
    bpm: 112,
    semitoneShift: 0,
    melodyVariant: 0,
    description: 'Âm thanh analog thập niên 80 lướt xe qua đại lộ ánh đèn tím hồng.',
    lyrics: [
      'Đường chân trời hồng tím phản chiếu trên kính chắn gió xe cổ,',
      'Tiếng trống gated reverb vang vọng ký ức thập niên tám tư,',
      'Băng cassette quay đều phát ra giai điệu vượt thời gian,',
      'Lập kỷ lục mới dưới ánh hoàng hôn kỹ thuật số huyền ảo.',
    ],
    preset: 'synthwave',
  },
  {
    id: 'vip-024',
    title: 'Cyberpunk 2099 Mưa Thép',
    genre: 'Dark Synthwave · Cyberpunk',
    region: 'Tương lai / Toàn cầu',
    tier: 'vip',
    price: 20000,
    bpm: 124,
    semitoneShift: -3,
    melodyVariant: 2,
    description: 'Bass công nghiệp u tối giữa thành phố chọc trời đầy biển quảng cáo.',
    lyrics: [
      'Mưa neon rơi trên mái nhà kính thành phố tương lai năm hai không chín chín,',
      'Dữ liệu số chạy dọc tầm nhìn đánh thức trí tuệ nhân tạo tối thượng,',
      'Mở khóa mọi thuật toán bí ẩn bằng tư duy logic sắc bén,',
      'Làm chủ kỷ nguyên công nghệ với điểm số hoàn hảo tuyệt đối.',
    ],
    preset: 'synthwave',
  },
  {
    id: 'vip-025',
    title: 'Vaporwave Giấc Mơ Băng Từ',
    genre: 'Vaporwave · Dream Chill',
    region: 'Internet / Retro',
    tier: 'vip',
    price: 13000,
    bpm: 78,
    semitoneShift: -4,
    melodyVariant: 1,
    description: 'Nhịp chậm mơ màng phong cách băng VHS cổ điển đầy hoài niệm.',
    lyrics: [
      'Những bức tượng cẩm thạch đứng giữa trung tâm thương mại vắng lặng,',
      'Ánh hoàng hôn nhân tạo nhuộm hồng dòng suối ký ức tuổi thơ,',
      'Thời gian trôi chậm lại để tâm trí nghỉ ngơi và hồi phục,',
      'Nhẹ nhàng nạp lại năng lượng trước chặng đua nước rút.',
    ],
    preset: 'lofi',
  },
  {
    id: 'vip-026',
    title: 'Progressive House Bình Minh',
    genre: 'Progressive House · Anthem',
    region: 'Thụy Điển',
    tier: 'vip',
    price: 17000,
    bpm: 126,
    semitoneShift: 3,
    melodyVariant: 1,
    description: 'Giai điệu piano dâng trào chuyển sang drop lễ hội đậm chất Stockholm.',
    lyrics: [
      'Hợp âm piano rải đều như những tia nắng đầu tiên xuyên mây,',
      'Nỗi nhớ bạn bè cùng lớp hóa thành bản thánh ca tuổi trẻ,',
      'Cùng nhau nâng cúp chiến thắng trên đỉnh cao học đường,',
      'Khoảnh khắc tỏa sáng rực rỡ sẽ mãi không bao giờ phai.',
    ],
    preset: 'edm',
  },
  {
    id: 'vip-027',
    title: 'Eurodance Bão Tuyết 90s',
    genre: 'Eurodance · Retro Dance',
    region: 'Đức / Ý',
    tier: 'vip',
    price: 14000,
    bpm: 134,
    semitoneShift: 4,
    melodyVariant: 0,
    description: 'Nhịp nhảy sôi động thập niên 90 làm bừng tỉnh mọi giác quan.',
    lyrics: [
      'Quả cầu gương xoay tròn chiếu ngàn tia sáng khắp sàn nhảy,',
      'Nhịp điệu sôi động từ châu Âu khiến đôi chân không thể đứng yên,',
      'Tỉnh táo tuyệt đối cho buổi ôn luyện ban đêm thêm hào hứng,',
      'Quay liền năm lượt săn kho báu XP cực đỉnh.',
    ],
    preset: 'edm',
  },
  {
    id: 'vip-028',
    title: 'Sigma Male Phonk Vô Địch',
    genre: 'Sigma Phonk · Bass Boost',
    region: 'Đông Âu / Phonk',
    tier: 'vip',
    price: 24000,
    bpm: 136,
    semitoneShift: -2,
    melodyVariant: 3,
    description: 'Bass nặng trầm ổn định phong cách kỷ luật thép và tập trung cao độ.',
    lyrics: [
      'Im lặng rèn luyện mỗi ngày khi cả thế giới đang say giấc,',
      'Kỷ luật sắt đá biến từng giọt mồ hôi thành điểm số mười phân vẹn mười,',
      'Ánh mắt kiên định hướng thẳng về mục tiêu thủ khoa danh giá,',
      'Thành công vang dội tự khắc lên tiếng thay ngàn lời hoa mỹ.',
    ],
    preset: 'phonk',
  },

  // --- NHÓM 3: HIP-HOP, TRAP, DRILL, R&B, SOUL, FUNK (29 - 40) ---
  {
    id: 'vip-029',
    title: 'Atlanta Trap Vương Giả',
    genre: 'Trap · 808 & Hi-Hat',
    region: 'Mỹ (Atlanta)',
    tier: 'vip',
    price: 16000,
    bpm: 140,
    semitoneShift: 0,
    melodyVariant: 0,
    description: 'Hi-hat roll tốc độ cao quyện cùng bass 808 sâu thẳm.',
    lyrics: [
      'Tiếng chuông bell lạnh lùng mở màn hiệp đấu trí tuệ tối cao,',
      'Bass 808 rung nhẹ theo từng nhịp gõ phím tự tin dứt khoát,',
      'Bản lĩnh vượt qua mọi cạm bẫy đề thi trắc nghiệm hóc búa,',
      'Bước lên bục cao nhất với thần thái điềm tĩnh phi thường.',
    ],
    preset: 'trap',
  },
  {
    id: 'vip-030',
    title: 'New York Boom Bap 1995',
    genre: 'Old School Hip-Hop · Boom Bap',
    region: 'Mỹ (New York)',
    tier: 'vip',
    price: 15000,
    bpm: 92,
    semitoneShift: -2,
    melodyVariant: 1,
    description: 'Trống mộc vinyl bụi bặm kết hợp vòng hợp âm jazz kinh điển Brooklyn.',
    lyrics: [
      'Tàu điện ngầm Brooklyn lướt qua ánh đèn đường vàng vọt,',
      'Nhịp trống boom bap gõ chắc nịch từng câu chữ thuộc nằm lòng,',
      'Gieo vần công thức toán học biến kiến thức thành nghệ thuật,',
      'Chất riêng cổ điển không bao giờ lỗi thời qua năm tháng.',
    ],
    preset: 'lofi',
  },
  {
    id: 'vip-031',
    title: 'London Drill Màn Đêm',
    genre: 'UK Drill · Sliding 808',
    region: 'Anh Quốc',
    tier: 'vip',
    price: 18000,
    bpm: 142,
    semitoneShift: -3,
    melodyVariant: 2,
    description: 'Sliding bass trượt quãng tám đặc trưng đường phố London.',
    lyrics: [
      'Sương mù bao phủ cầu Tháp London trong đêm đông lạnh giá,',
      'Bass trượt điệu nghệ sắc bén như lưỡi kiếm trí tuệ ngàn cân,',
      'Phá giải từng câu đố hóc búa trong nháy mắt không chút do dự,',
      'Khẳng định đẳng cấp cao thủ giữa bảng vàng vinh danh.',
    ],
    preset: 'trap',
  },
  {
    id: 'vip-032',
    title: 'Đêm Nhung R&B Quyến Rũ',
    genre: 'R&B · Neo-Soul',
    region: 'Mỹ',
    tier: 'vip',
    price: 15000,
    bpm: 82,
    semitoneShift: 2,
    melodyVariant: 2,
    description: 'Rhodes êm mượt và nhịp snare tinh tế mang lại cảm giác thư giãn sâu.',
    lyrics: [
      'Ánh nến ấm áp phản chiếu qua ô cửa kính đêm yên bình,',
      'Giai điệu Neo-Soul mượt mà như dòng suối mật ngọt ngào,',
      'Ôn lại từng trang văn học bằng tất cả rung cảm chân thành,',
      'Để từng câu chữ thấm sâu vào trái tim không bao giờ quên.',
    ],
    preset: 'lofi',
  },
  {
    id: 'vip-033',
    title: 'Motown Soul Sức Sống Mới',
    genre: 'Classic Soul · Groove',
    region: 'Mỹ (Detroit)',
    tier: 'vip',
    price: 14000,
    bpm: 108,
    semitoneShift: 1,
    melodyVariant: 2,
    description: 'Nhịp bass đi bộ ấm áp cùng hòa âm kèn đồng rộn ràng.',
    lyrics: [
      'Ánh mặt trời Detroit rọi sáng phòng thu huyền thoại năm nào,',
      'Tiếng vỗ tay hòa cùng kèn đồng nâng bước tinh thần lạc quan,',
      'Học tập với niềm vui tràn đầy giúp trí não tiếp thu thần tốc,',
      'Tỏa sáng rạng ngời như ngôi sao nhạc Soul bất hủ.',
    ],
    preset: 'jazz',
  },
  {
    id: 'vip-034',
    title: 'Funk Groove Sân Khấu Disco',
    genre: 'Funk · Disco Bass',
    region: 'Mỹ / Châu Âu',
    tier: 'vip',
    price: 16000,
    bpm: 116,
    semitoneShift: 3,
    melodyVariant: 1,
    description: 'Bass slap giật cực nảy cùng hợp âm guitar funk 16th note.',
    lyrics: [
      'Đôi giày trượt sáng bóng lướt đi dưới ánh đèn disco bảy sắc,',
      'Cú gảy bass slap giòn tan khiến ai cũng muốn nhún nhảy ngay,',
      'Đánh bay cơn buồn ngủ giữa giờ tự học buổi tối muộn,',
      'Giữ trọn năng lượng tích cực tới tận bài cuối cùng.',
    ],
    preset: 'pop',
  },
  {
    id: 'vip-035',
    title: 'West Coast G-Funk Hoàng Hôn',
    genre: 'Hip-Hop · G-Funk Synth',
    region: 'Mỹ (California)',
    tier: 'vip',
    price: 16000,
    bpm: 96,
    semitoneShift: 2,
    melodyVariant: 3,
    description: 'Tiếng synth lead uốn lượn dọc đại lộ hàng cọ California.',
    lyrics: [
      'Hàng cọ cao vút nghiêng mình dưới nắng vàng Los Angeles,',
      'Tiếng synth réo rắt thư thái lướt êm trên từng dặm đường biển,',
      'Tự tin kiểm soát thời gian làm bài chuẩn từng phút giây,',
      'Thuận buồm xuôi gió chinh phục mọi cột mốc điểm cao.',
    ],
    preset: 'synthwave',
  },
  {
    id: 'vip-036',
    title: 'French Rap Paris Đêm Sương',
    genre: 'French Hip-Hop · Cloud',
    region: 'Pháp',
    tier: 'vip',
    price: 16000,
    bpm: 118,
    semitoneShift: -1,
    melodyVariant: 3,
    description: 'Cloud Rap lãng mạn pha trộn tiếng piano buồn man mác bên sông Seine.',
    lyrics: [
      'Tháp Eiffel lấp lánh ánh vàng bên dòng sông Seine yên ả,',
      'Nhịp trap nhẹ nhàng quyện cùng giai điệu piano kiểu Pháp tinh tế,',
      'Từng phép tính khó dần lộ diện đáp án rõ ràng sáng tỏ,',
      'Bản lĩnh học giả tỏa sáng giữa kinh đô ánh sáng hoa lệ.',
    ],
    preset: 'trap',
  },
  {
    id: 'vip-037',
    title: 'Jazz Hop Mèo Ngủ Bên Đèn',
    genre: 'Chillhop · Jazz Beats',
    region: 'Nhật / Mỹ',
    tier: 'vip',
    price: 12000,
    bpm: 80,
    semitoneShift: 2,
    melodyVariant: 3,
    description: 'Lofi pha Jazz êm ái cho giờ học khuya không căng thẳng.',
    lyrics: [
      'Chú mèo mướp cuộn tròn bên chiếc đèn bàn ấm ánh cam,',
      'Hợp âm Jazz nhẹ rơi đều đặn như nhịp đồng hồ quả lắc,',
      'Đầu óc minh mẫn ghi nhớ nhanh mọi công thức vật lý hóa học,',
      'Đêm ôn thi bỗng trở nên dịu dàng và đầy thi vị.',
    ],
    preset: 'lofi',
  },
  {
    id: 'vip-038',
    title: 'Trap Cổ Điển Symphony 808',
    genre: 'Orchestral Trap · Epic 808',
    region: 'Toàn cầu',
    tier: 'vip',
    price: 20000,
    bpm: 134,
    semitoneShift: 4,
    melodyVariant: 0,
    description: 'Dàn dây giao hưởng kịch tính va chạm cùng bass 808 hiện đại.',
    lyrics: [
      'Tiếng vĩ cầm sắc lẹm mở đường cho cú nổ bass tám linh tám,',
      'Giao thoa hoàn mỹ giữa tinh hoa cổ điển và nhịp đập hiện đại,',
      'Đánh thức khí thế chiến thắng vang dội trên mọi đấu trường,',
      'Tích lũy hàng ngàn XP tiến thẳng tới cấp bậc cao nhất.',
    ],
    preset: 'trap',
  },
  {
    id: 'vip-039',
    title: 'Phonk Học Đường Siêu Tốc',
    genre: 'House Phonk · Drift',
    region: 'Toàn cầu',
    tier: 'vip',
    price: 19000,
    bpm: 130,
    semitoneShift: 5,
    melodyVariant: 2,
    description: 'Kết hợp nhịp House 4/4 cùng âm sắc cowbell cực bắt tai.',
    lyrics: [
      'Chuông reo vào lớp nhưng tốc độ giải bài đã về đích trước,',
      'Nhịp House Phonk chắc khỏe giữ vững phong độ suốt sáu mươi giây,',
      'Combo nhân ba điểm số bật sáng liên tiếp trên màn hình,',
      'Danh hiệu Cao Thủ Thuộc Bài chắc chắn nằm gọn trong tay.',
    ],
    preset: 'phonk',
  },
  {
    id: 'vip-040',
    title: 'Gospel Choir Niềm Tin Chiến Thắng',
    genre: 'Gospel · Hợp Xướng & Organ',
    region: 'Mỹ',
    tier: 'vip',
    price: 16000,
    bpm: 98,
    semitoneShift: 3,
    melodyVariant: 1,
    description: 'Đàn Organ nhà thờ ấm áp cùng hợp âm vỗ tay truyền cảm hứng.',
    lyrics: [
      'Tiếng đàn Organ vang vọng thắp lên niềm tin rực sáng trong tim,',
      'Cả hội trường cùng hòa ca bài ca hy vọng và nghị lực,',
      'Không có đỉnh núi nào là không thể vượt qua khi ta đồng lòng,',
      'Chúc mừng mỗi bước tiến vững chắc của bạn hôm nay.',
    ],
    preset: 'jazz',
  },

  // --- NHÓM 4: ROCK, METAL, INDIE, PUNK, COUNTRY (41 - 52) ---
  {
    id: 'vip-041',
    title: 'Ngọn Lửa Thủ Khoa (Rock)',
    genre: 'Rock · Guitar Điện',
    region: 'US-UK',
    tier: 'vip',
    price: 25000,
    bpm: 132,
    semitoneShift: 0,
    melodyVariant: 0,
    description: 'Riff guitar điện méo tiếng cực gắt hòa cùng trống dồn sân vận động.',
    lyrics: [
      'Xé toang màn sương mù bằng tiếng gầm vang dội núi sông,',
      'Đôi chân không biết mỏi tiến thẳng về phía mặt trời mọc,',
      'Mồ hôi rơi trên trang sách hóa thành vương miện chiến thắng,',
      'Hét vang tên nhà vô địch giữa biển người reo hò!',
    ],
    preset: 'rock',
  },
  {
    id: 'vip-042',
    title: 'Seattle Grunge 1991',
    genre: 'Grunge · Alternative Rock',
    region: 'Mỹ (Seattle)',
    tier: 'vip',
    price: 18000,
    bpm: 120,
    semitoneShift: -2,
    melodyVariant: 1,
    description: 'Guitar riff bụi bặm chuyển đổi giữa đoạn trầm lắng và điệp khúc bùng nổ.',
    lyrics: [
      'Mưa phùn Seattle gõ nhịp lên mái tôn nhà kho cổ cũ,',
      'Tiếng guitar điện vỡ òa năng lượng tuổi trẻ đầy cá tính,',
      'Dám nghĩ khác biệt để tìm ra cách giải toán thông minh nhất,',
      'Không rập khuôn máy móc mà luôn sáng tạo bứt phá.',
    ],
    preset: 'rock',
  },
  {
    id: 'vip-043',
    title: 'Heavy Metal Thiết Giáp',
    genre: 'Heavy Metal · Double Kick',
    region: 'Anh / Bắc Âu',
    tier: 'vip',
    price: 24000,
    bpm: 152,
    semitoneShift: 0,
    melodyVariant: 0,
    description: 'Trống đạp đôi tốc độ bàn thờ cùng riff Metal thép nung đỏ.',
    lyrics: [
      'Thanh gươm tri thức rèn trong ngọn lửa ý chí bất diệt,',
      'Tiếng trống double kick như vó ngựa phi nước đại giữa sa trường,',
      'Chặt đứt mọi sự lười biếng bằng kỷ luật và quyết tâm sắt đá,',
      'Hạ gục mọi thử thách khó nhằn chỉ trong một nốt nhạc.',
    ],
    preset: 'metal',
  },
  {
    id: 'vip-044',
    title: 'Symphonic Metal Rồng Thiêng',
    genre: 'Symphonic Metal · Sử Thi',
    region: 'Phần Lan',
    tier: 'vip',
    price: 24000,
    bpm: 146,
    semitoneShift: 3,
    melodyVariant: 1,
    description: 'Dàn dây Bắc Âu huyền bí hòa quyện cùng guitar điện siêu tốc.',
    lyrics: [
      'Rồng băng sải cánh bay qua những đỉnh núi tuyết Phần Lan,',
      'Dàn hợp xướng uy nghiêm hòa giọng cùng tiếng đàn điện rực lửa,',
      'Sức mạnh thần thoại thức tỉnh trong từng vòng quay định mệnh,',
      'Mang về phần thưởng lấp lánh rực sáng bầu trời đêm.',
    ],
    preset: 'metal',
  },
  {
    id: 'vip-045',
    title: 'Skate Punk Năng Lượng Trẻ',
    genre: 'Pop Punk · Nhanh Khỏe',
    region: 'Mỹ (California)',
    tier: 'vip',
    price: 16000,
    bpm: 156,
    semitoneShift: 4,
    melodyVariant: 2,
    description: 'Power chord nhanh dồn dập đầy tinh thần ván trượt nắng hè.',
    lyrics: [
      'Ván trượt lao vun vút dọc bờ biển nắng gió ngập tràn,',
      'Tiếng trống nhanh tưng bừng xua tan mọi cơn ngái ngủ,',
      'Sai một câu chẳng sao vì ta đứng dậy mạnh mẽ gấp đôi,',
      'Chơi hết mình và học hết sức chính là phương châm tuổi trẻ.',
    ],
    preset: 'rock',
  },
  {
    id: 'vip-046',
    title: 'Indie Dream Cửa Sổ Chiều',
    genre: 'Indie Rock · Shoegaze',
    region: 'Anh Quốc',
    tier: 'vip',
    price: 14000,
    bpm: 108,
    semitoneShift: 2,
    melodyVariant: 3,
    description: 'Guitar sạch reverb lung linh cùng bass dịu êm đầy chất thơ.',
    lyrics: [
      'Ánh nắng chiều nghiêng qua tán cây rọi lên trang sách mở,',
      'Tiếng guitar Indie mộc mạc khẽ rung những giấc mơ xanh ngát,',
      'Chầm chậm nhẩm lại từng đoạn thơ hay trước kỳ thi quan trọng,',
      'Tâm hồn thư thái đón nhận tri thức một cách tự nhiên nhất.',
    ],
    preset: 'pop',
  },
  {
    id: 'vip-047',
    title: 'Blues Phố Cổ Mississippi',
    genre: 'Electric Blues · 12-Bar',
    region: 'Mỹ',
    tier: 'vip',
    price: 15000,
    bpm: 86,
    semitoneShift: -3,
    melodyVariant: 2,
    description: 'Điệu Blues 12 ô nhịp đậm chất đồng bằng sông Mississippi.',
    lyrics: [
      'Hoàng hôn buông xuống bến phà cũ bên dòng sông phù sa đỏ,',
      'Cây đàn guitar ngân lên nốt xanh đầy trải nghiệm và sâu sắc,',
      'Mỗi lần vấp ngã là một bài học quý giá giúp ta trưởng thành,',
      'Điềm đạm giải từng bài toán khó với nụ cười tự tin.',
    ],
    preset: 'jazz',
  },
  {
    id: 'vip-048',
    title: 'Country Thảo Nguyên Texas',
    genre: 'Country · Guitar & Banjo',
    region: 'Mỹ',
    tier: 'vip',
    price: 13000,
    bpm: 104,
    semitoneShift: 2,
    melodyVariant: 1,
    description: 'Tiếng đàn gảy đồng quê rộn ràng đầy hơi thở tự do miền Tây.',
    lyrics: [
      'Ngồi bên hàng rào gỗ ngắm đàn ngựa phi trên đồng cỏ vàng,',
      'Tiếng đàn đồng quê giòn giã như bước chân cao bồi lạc quan,',
      'Mang hành trang kiến thức chinh phục những vùng đất mới lạ,',
      'Mỗi ngày ôn bài là một chuyến phiêu lưu thú vị bất tận.',
    ],
    preset: 'pop',
  },
  {
    id: 'vip-049',
    title: 'Post-Rock Bầu Trời Vô Tận',
    genre: 'Post-Rock · Ambient Guitar',
    region: 'Iceland',
    tier: 'vip',
    price: 17000,
    bpm: 94,
    semitoneShift: 5,
    melodyVariant: 3,
    description: 'Âm vang rộng lớn như cực quang trên bầu trời băng đảo Iceland.',
    lyrics: [
      'Dải cực quang xanh lục uốn lượn giữa bầu trời đêm vùng cực,',
      'Âm thanh guitar hòa cùng tiếng gió biển rộng mở vô biên,',
      'Mở rộng tầm nhìn vượt khỏi khuôn khổ những bài toán quen thuộc,',
      'Khơi nguồn tư duy sáng tạo cho bài văn nghị luận xuất sắc.',
    ],
    preset: 'classical',
  },
  {
    id: 'vip-050',
    title: 'J-Rock Chiến Binh Anime',
    genre: 'J-Rock · Opening Anime',
    region: 'Nhật Bản',
    tier: 'vip',
    price: 20000,
    bpm: 150,
    semitoneShift: 3,
    melodyVariant: 2,
    description: 'Riff guitar sắc bén kết hợp hợp âm chuyển giọng kịch tính kiểu anime.',
    lyrics: [
      'Màn đêm tan biến khi thanh kiếm ánh sáng vung lên rực rỡ,',
      'Những người đồng đội kề vai sát cánh không ngại gian nguy,',
      'Sức mạnh tình bạn biến điều không thể thành chiến thắng vang dội,',
      'Cộng thêm ngàn XP bứt phá thẳng lên đỉnh bảng xếp hạng.',
    ],
    preset: 'rock',
  },
  {
    id: 'vip-051',
    title: 'Britpop London Đêm Mưa',
    genre: 'Britpop · Guitar Anthem',
    region: 'Anh Quốc',
    tier: 'vip',
    price: 15000,
    bpm: 118,
    semitoneShift: -1,
    melodyVariant: 3,
    description: 'Hợp âm guitar vang dội mang tinh thần ban nhạc đường phố Manchester.',
    lyrics: [
      'Xe buýt hai tầng đỏ rực lăn bánh qua quảng trường rộn rã,',
      'Cả sân vận động cùng hát vang câu điệp khúc thanh xuân bất tận,',
      'Không điều gì có thể dập tắt ngọn lửa nhiệt huyết tuổi trẻ,',
      'Ngẩng cao đầu tự hào đón nhận kết quả xứng đáng nhất.',
    ],
    preset: 'rock',
  },
  {
    id: 'vip-052',
    title: 'Viking Folk Metal Bắc Hải',
    genre: 'Viking Folk · Chiến Trận',
    region: 'Na Uy / Thụy Điển',
    tier: 'vip',
    price: 22000,
    bpm: 138,
    semitoneShift: -4,
    melodyVariant: 2,
    description: 'Kèn tù và Bắc Âu hòa quyện trống chiến và guitar gầm vang.',
    lyrics: [
      'Con thuyền rồng rẽ sóng băng qua vịnh hẹp phương Bắc hùng vĩ,',
      'Tiếng tù và vang vọng hiệu triệu tinh thần dũng cảm phi thường,',
      'Đối đầu trực diện với kỳ thi lớn không một chút run sợ,',
      'Mang chiến lợi phẩm điểm mười rực rỡ trở về vinh quang.',
    ],
    preset: 'metal',
  },

  // --- NHÓM 5: CỔ ĐIỂN, GIAO HƯỞNG, JAZZ, OPERA (53 - 65) ---
  {
    id: 'vip-053',
    title: 'Khải Hoàn Ca Huyền Thoại',
    genre: 'Giao Hưởng · Điện Ảnh',
    region: 'Châu Âu / Hollywood',
    tier: 'vip',
    price: 30000,
    bpm: 104,
    semitoneShift: 0,
    melodyVariant: 0,
    description: 'Trống trận hùng tráng, kèn đồng vang dội và dàn hợp xướng hoành tráng.',
    lyrics: [
      'Hồi kèn đồng ngân vang báo hiệu giây phút đăng quang lẫy lừng,',
      'Trống trận dồn dập đánh thức sức mạnh tiềm ẩn trong tim,',
      'Từ bậc thang đầu tiên vươn mình chạm đỉnh cao hai bốn một hai,',
      'Vinh quang gọi tên người kiên trì đến phút cuối cùng.',
    ],
    preset: 'epic',
  },
  {
    id: 'vip-054',
    title: 'Bản Giao Hưởng Mùa Thu (Vivaldi)',
    genre: 'Baroque · Violin Concerto',
    region: 'Ý',
    tier: 'vip',
    price: 18000,
    bpm: 116,
    semitoneShift: 4,
    melodyVariant: 1,
    description: 'Tiếng kéo vĩ cầm Baroque dồn dập sắc nét tăng cường trí nhớ dài hạn.',
    lyrics: [
      'Những chùm nốt vĩ cầm đan xen tinh xảo như kiến trúc La Mã,',
      'Nhịp điệu cân đối kích thích hai bán cầu não hoạt động tối đa,',
      'Đọc hiểu văn bản nhanh nhạy và phân tích số liệu chuẩn xác,',
      'Khúc nhạc bất hủ hàng trăm năm vẫn làm say đắm lòng người.',
    ],
    preset: 'classical',
  },
  {
    id: 'vip-055',
    title: 'Dạ Khúc Ánh Trăng (Nocturne)',
    genre: 'Lãng Mạn · Piano Solo',
    region: 'Ba Lan',
    tier: 'vip',
    price: 16000,
    bpm: 72,
    semitoneShift: -3,
    melodyVariant: 2,
    description: 'Ngón đàn Piano mộng mơ sâu lắng mang hồn thơ Chopin.',
    lyrics: [
      'Ánh trăng bạc rọi qua rèm cửa sổ đêm yên tĩnh tuyệt đối,',
      'Bản dạ khúc ngân lên dịu dàng vỗ về tâm trí sau ngày dài,',
      'Ghi nhớ nhẹ nhàng từng dòng sử vàng và bài thơ sâu sắc,',
      'Sự điềm tĩnh luôn là bí quyết dẫn lối đến thành công.',
    ],
    preset: 'classical',
  },
  {
    id: 'vip-056',
    title: 'Độc Tấu Cello Hoàng Gia',
    genre: 'Cổ Điển · Cello & Đàn Dây',
    region: 'Đức',
    tier: 'vip',
    price: 17000,
    bpm: 84,
    semitoneShift: -5,
    melodyVariant: 3,
    description: 'Âm trầm ấm áp của đàn Cello giúp tư duy sâu sắc và mạch lạc.',
    lyrics: [
      'Tiếng đàn Cello trầm ấm vang vọng giữa thánh đường cổ kính,',
      'Từng cung bậc cảm xúc sâu lắng dẫn dắt suy nghĩ thấu đáo,',
      'Giải bài toán chứng minh chặt chẽ từng bước lập luận sắc sảo,',
      'Vẻ đẹp của tri thức tỏa sáng rực rỡ hơn mọi ngọc ngà.',
    ],
    preset: 'classical',
  },
  {
    id: 'vip-057',
    title: 'Vũ Điệu Waltz Viên (Waltz 3/4)',
    genre: 'Waltz · Khiêu Vũ Cổ Điển',
    region: 'Áo (Vienna)',
    tier: 'vip',
    price: 15000,
    bpm: 108,
    semitoneShift: 3,
    melodyVariant: 1,
    description: 'Nhịp 3/4 uyển chuyển quý phái của phòng khiêu vũ hoàng cung Áo.',
    lyrics: [
      'Đèn chùm pha lê lấp lánh trên trần sảnh vàng cung điện xưa,',
      'Bước chân xoay tròn uyển chuyển theo nhịp ba bốn dìu dặt,',
      'Mỗi vòng quay XP như một vũ điệu may mắn đầy duyên dáng,',
      'Đem lại niềm vui bất ngờ và điểm thưởng quý giá.',
    ],
    preset: 'classical',
  },
  {
    id: 'vip-058',
    title: 'Big Band Swing Thập Niên 40',
    genre: 'Swing Jazz · Brass Band',
    region: 'Mỹ',
    tier: 'vip',
    price: 16000,
    bpm: 132,
    semitoneShift: 2,
    melodyVariant: 2,
    description: 'Dàn kèn đồng rộn ràng với nhịp ride cymbal lắc lư đầy hứng khởi.',
    lyrics: [
      'Cả dàn kèn đồng đồng loạt cất tiếng vang rộn rã phòng hòa nhạc,',
      'Nhịp trống swing nảy lửa thổi bùng sinh khí cho buổi chiều ôn tập,',
      'Lật thẻ ghi nhớ nhanh thoăn thoắt không sót một cặp nào,',
      'Phấn khởi chạm mốc kỷ lục mới với nụ cười rạng rỡ.',
    ],
    preset: 'jazz',
  },
  {
    id: 'vip-059',
    title: 'Bebop Saxophone Tốc Độ',
    genre: 'Bebop · Fast Jazz',
    region: 'Mỹ (Harlem)',
    tier: 'vip',
    price: 18000,
    bpm: 158,
    semitoneShift: 4,
    melodyVariant: 3,
    description: 'Câu solo ngẫu hứng nhanh nhạy kích thích phản xạ tư duy siêu tốc.',
    lyrics: [
      'Ngón kèn nhảy múa qua hàng loạt hợp âm chuyển tông chớp nhoáng,',
      'Đòi hỏi sự tập trung tuyệt đối từng mili giây không lơi là,',
      'Rèn luyện đôi mắt tinh tường và đôi tay bấm đáp án chuẩn xác,',
      'Chinh phục đấu trường sáu mươi giây ngoạn mục khó tin.',
    ],
    preset: 'jazz',
  },
  {
    id: 'vip-060',
    title: 'Đêm Độc Tấu Đàn Hạc Thiên Thần',
    genre: 'Harp · Chamber Music',
    region: 'Pháp',
    tier: 'vip',
    price: 14000,
    bpm: 88,
    semitoneShift: 5,
    melodyVariant: 0,
    description: 'Tiếng đàn hạc arpeggio trong trẻo như giọt sương mai rơi trên lá.',
    lyrics: [
      'Bốn mươi bảy dây đàn hạc ngân rung như suối nguồn tinh khiết,',
      'Rửa trôi mọi căng thẳng áp lực trước giờ bước vào phòng thi,',
      'Tâm trí trong veo như mặt hồ thu phản chiếu trời xanh thẳm,',
      'Nhớ rõ từng chi tiết nhỏ nhất trong sách giáo khoa.',
    ],
    preset: 'rpg',
  },
  {
    id: 'vip-061',
    title: 'Opera La Scala Hùng Tráng',
    genre: 'Opera · Nhạc Kịch Ý',
    region: 'Ý',
    tier: 'vip',
    price: 20000,
    bpm: 96,
    semitoneShift: 1,
    melodyVariant: 2,
    description: 'Khúc dạo đầu nhà hát lớn Milan kết hợp đàn dây và kèn đồng.',
    lyrics: [
      'Bức màn nhung đỏ thẫm từ từ kéo lên trên sân khấu nguy nga,',
      'Cao trào cảm xúc dâng lên mãnh liệt qua từng trường đoạn kịch tính,',
      'Khoảnh khắc lật ngược thế cờ ghi điểm vàng phút chót trận đấu,',
      'Khán giả đứng dậy vỗ tay vang dội chúc mừng nhà vô địch.',
    ],
    preset: 'epic',
  },
  {
    id: 'vip-062',
    title: 'Jazz Noir Mưa Phố Thám Tử',
    genre: 'Dark Jazz · Piano & Bass',
    region: 'Mỹ',
    tier: 'vip',
    price: 15000,
    bpm: 78,
    semitoneShift: -4,
    melodyVariant: 1,
    description: 'Contrabass búng dây chậm rãi hòa cùng hợp âm bí ẩn đầy chiều sâu.',
    lyrics: [
      'Ánh đèn đường hắt bóng dài trên vỉa hè ướt mưa lúc nửa đêm,',
      'Như thám tử tài ba lần theo từng manh mối giải mã ẩn số,',
      'Đuổi hình bắt chữ tìm ra đáp án chính xác sau lớp sương mờ,',
      'Mỗi bí mật được hé lộ là một bước tiến gần tới đỉnh cao.',
    ],
    preset: 'jazz',
  },
  {
    id: 'vip-063',
    title: 'Minimalist Piano Giọt Thời Gian',
    genre: 'Modern Classical · Piano',
    region: 'Ý / Nhật Bản',
    tier: 'vip',
    price: 16000,
    bpm: 100,
    semitoneShift: 0,
    melodyVariant: 2,
    description: 'Nét lặp piano hiện đại tinh tế giống nhạc phim điện ảnh nghệ thuật.',
    lyrics: [
      'Từng giọt âm thanh rơi đều đặn đong đếm dòng chảy thời gian,',
      'Đơn giản nhưng chất chứa sức mạnh lay động sâu thẳm tâm hồn,',
      'Kiên nhẫn giải từng bước bài tập nâng cao không vội vàng,',
      'Kết quả ngọt ngào luôn dành cho những người bền bỉ nhất.',
    ],
    preset: 'classical',
  },
  {
    id: 'vip-064',
    title: 'Hành Khúc Hoàng Gia Anh',
    genre: 'March · Kèn Đồng & Trống',
    region: 'Anh Quốc',
    tier: 'vip',
    price: 17000,
    bpm: 116,
    semitoneShift: 3,
    melodyVariant: 3,
    description: 'Nhịp hành khúc trang nghiêm chuẩn nghi lễ cung điện Buckingham.',
    lyrics: [
      'Bước chân đều tăm tắp vang dội đại lộ trước cung điện cổ kính,',
      'Tiếng trống hành khúc và kèn đồng vang lừng đầy khí thế trang nghiêm,',
      'Tác phong đĩnh đạc tự tin bước vào mọi kỳ thi học sinh giỏi,',
      'Mang vinh dự rạng danh về cho gia đình và mái trường thân yêu.',
    ],
    preset: 'epic',
  },
  {
    id: 'vip-065',
    title: 'Bản Romance Cổ Điển Tây Ban Nha',
    genre: 'Classical Guitar · Romance',
    region: 'Tây Ban Nha',
    tier: 'vip',
    price: 15000,
    bpm: 84,
    semitoneShift: -1,
    melodyVariant: 3,
    description: 'Guitar dây nylon rải hợp âm ba thanh thoát đầy lãng mạn.',
    lyrics: [
      'Sáu dây đàn cổ điển ngân lên khúc nhạc tình ca xứ Andalusia,',
      'Ánh trăng chiếu xuống sân gạch lát hoa hồng thơm ngát đêm hè,',
      'Dịu dàng lắng đọng giúp tâm trí ghi sâu những vần thơ tuyệt tác,',
      'Cảm xúc thăng hoa viết nên bài văn giàu hình ảnh và chiều sâu.',
    ],
    preset: 'bolero',
  },

  // --- NHÓM 6: K-POP, J-POP, C-POP, Á ĐÔNG (66 - 78) ---
  {
    id: 'vip-066',
    title: 'Seoul Neon Idol (K-Pop)',
    genre: 'K-Pop · Dance Synth',
    region: 'Hàn Quốc',
    tier: 'vip',
    price: 20000,
    bpm: 126,
    semitoneShift: 4,
    melodyVariant: 1,
    description: 'Hook bắt tai chuẩn nhóm nhạc thần tượng Seoul cực sung.',
    lyrics: [
      'Ánh lightstick lấp lánh biến cả khán đài thành biển sao rực rỡ,',
      'Vũ đạo đồng đều chuẩn từng nhịp bass sôi động khắp Seoul đêm nay,',
      'Tự tin tỏa sáng theo phong cách riêng không lẫn với bất kỳ ai,',
      'Đứng hạng nhất trên bảng vàng cao thủ Max10 tuần này.',
    ],
    preset: 'pop',
  },
  {
    id: 'vip-067',
    title: 'Gangnam Club Beat (K-HipHop)',
    genre: 'K-HipHop · Trap Dance',
    region: 'Hàn Quốc',
    tier: 'vip',
    price: 19000,
    bpm: 132,
    semitoneShift: 2,
    melodyVariant: 2,
    description: 'Beat K-HipHop thời thượng kết hợp synth sắc bén và 808 mạnh mẽ.',
    lyrics: [
      'Biển hiệu rực sáng khu phố thời trang sầm uất bậc nhất Á Đông,',
      'Nhịp điệu dứt khoát tiếp thêm thần thái ngút ngàn cho người dẫn đầu,',
      'Mỗi câu trả lời nhanh chuẩn xác như một bước nhảy điêu luyện,',
      'Quay vòng thưởng lớn rinh ngay huy hiệu Thần Thoại.',
    ],
    preset: 'trap',
  },
  {
    id: 'vip-068',
    title: 'City Pop Tokyo 1988',
    genre: 'J-Pop · City Pop Funk',
    region: 'Nhật Bản',
    tier: 'vip',
    price: 18000,
    bpm: 112,
    semitoneShift: 1,
    melodyVariant: 3,
    description: 'Âm hưởng đô thị Nhật Bản thập niên 80 rực rỡ đầy nắng và bass funk.',
    lyrics: [
      'Ánh đèn cao ốc Ginza phản chiếu trên mặt đường sau cơn mưa tối,',
      'Bass funk mềm mại hòa cùng tiếng phím điện lấp lánh đầy chất thơ,',
      'Nghe nhạc Nhật cổ điển biến buổi tối ôn bài thành khoảnh khắc chill,',
      'Vừa thư giãn tuyệt đối vừa thuộc làu công thức nâng cao.',
    ],
    preset: 'synthwave',
  },
  {
    id: 'vip-069',
    title: 'Đảo Ngàn Hoa Shinkansen (J-Pop)',
    genre: 'J-Pop · Electro Pop',
    region: 'Nhật Bản',
    tier: 'vip',
    price: 17000,
    bpm: 134,
    semitoneShift: 5,
    melodyVariant: 0,
    description: 'Giai điệu vui tươi tràn đầy năng lượng lễ hội Shibuya.',
    lyrics: [
      'Đoàn tàu siêu tốc lướt qua chân núi Phú Sĩ phủ tuyết trắng xóa,',
      'Âm thanh điện tử trong trẻo thổi bùng sức sống tuổi mười lăm,',
      'Không ngại thử thách khó khăn vì phía trước luôn là ánh sáng,',
      'Bứt phá giới hạn bản thân chinh phục mọi môn học dễ dàng.',
    ],
    preset: 'pop',
  },
  {
    id: 'vip-070',
    title: 'Koto Đêm Tuyết Kyoto',
    genre: 'Dân Gian Nhật · Koto & Shakuhachi',
    region: 'Nhật Bản',
    tier: 'vip',
    price: 17000,
    bpm: 84,
    semitoneShift: -2,
    melodyVariant: 2,
    description: 'Tiếng đàn Koto ngũ cung Nhật thanh tịnh bên ngôi đền cổ Kyoto.',
    lyrics: [
      'Tuyết trắng rơi khẽ trên mái ngói cong khu vườn thiền cổ kính,',
      'Tiếng đàn Koto gảy từng nốt trầm bổng gợi sự tĩnh tại sâu xa,',
      'Giữ tâm trí vững vàng như ngọn núi trước mọi áp lực thi cử,',
      'Mỗi câu trả lời đều toát lên sự điềm tĩnh và chính xác.',
    ],
    preset: 'cpop',
  },
  {
    id: 'vip-071',
    title: 'Kiếm Hiệp Cổ Phong Giang Hồ',
    genre: 'Cổ Phong · Đàn Tranh & Tiêu',
    region: 'Trung Hoa',
    tier: 'vip',
    price: 19000,
    bpm: 94,
    semitoneShift: 0,
    melodyVariant: 0,
    description: 'Tiếng đàn Cổ Tranh réo rắt kết hợp sáo Tiêu và trống trận giang hồ.',
    lyrics: [
      'Sương mù giăng kín đỉnh Hoa Sơn nơi anh hùng hội tụ tranh tài,',
      'Một khúc sáo tiêu vang lên làm lắng dịu phong ba bão táp,',
      'Luyện bí kíp thuộc bài thần tốc như cao thủ võ lâm xuất thế,',
      'Ghi danh bảng vàng hào kiệt không phụ công mài sắt thành kim.',
    ],
    preset: 'cpop',
  },
  {
    id: 'vip-072',
    title: 'Đàn Nhị Mưa Bụi Trường An',
    genre: 'C-Pop · Cổ Phong Nhị Hồ',
    region: 'Trung Hoa',
    tier: 'vip',
    price: 18000,
    bpm: 82,
    semitoneShift: -3,
    melodyVariant: 1,
    description: 'Ngũ cung Trung Hoa da diết gợi nhớ kinh đô Trường An nghìn năm.',
    lyrics: [
      'Đèn lồng đỏ treo cao dọc con phố cổ kính dưới làn mưa bụi,',
      'Tiếng đàn nhị ngân nga khắc khoải kể lại chuyện sử xưa oai hùng,',
      'Học sử thuộc văn mượt mà qua từng cung bậc ngũ cung truyền cảm,',
      'Để từng dấu ấn lịch sử in sâu trong ký ức không phai.',
    ],
    preset: 'cpop',
  },
  {
    id: 'vip-073',
    title: 'Thượng Hải Jazz Thập Niên 30',
    genre: 'C-Pop · Retro Jazz',
    region: 'Trung Hoa',
    tier: 'vip',
    price: 16000,
    bpm: 96,
    semitoneShift: 2,
    melodyVariant: 3,
    description: 'Sự giao thoa độc đáo giữa ngũ cung phương Đông và Jazz phương Tây.',
    lyrics: [
      'Bến Thượng Hải rực rỡ ánh đèn màu phản chiếu dòng Hoàng Phố,',
      'Ngũ cung Á Đông hòa quyện điệu Jazz phóng khoáng tạo nét riêng,',
      'Thư thái nhâm nhi ngụm trà hoa nhài giữa giờ ôn luyện căng thẳng,',
      'Tìm thấy cảm hứng tươi mới cho từng bài viết sáng tạo.',
    ],
    preset: 'jazz',
  },
  {
    id: 'vip-074',
    title: 'C-Pop Thanh Xuân Vườn Trường',
    genre: 'C-Pop · Acoustic Ballad',
    region: 'Trung Hoa / Đài Loan',
    tier: 'vip',
    price: 15000,
    bpm: 90,
    semitoneShift: 3,
    melodyVariant: 2,
    description: 'Guitar acoustic mộc mạc và tiếng chuông gió sân trường đầy kỷ niệm.',
    lyrics: [
      'Hàng cây long não xanh rì rào ngoài khung cửa sổ tầng ba,',
      'Chiếc xe đạp cọc cạch chở đầy mơ ước thuở học trò ngây thơ,',
      'Cùng nhau giải chung một bài toán khó suốt cả giờ ra chơi,',
      'Lưu giữ mãi tình bạn trong sáng đẹp nhất đời người.',
    ],
    preset: 'pop',
  },
  {
    id: 'vip-075',
    title: 'Giai Điệu Hangul Truyền Thống',
    genre: 'Dân Gian Hàn · Gayageum',
    region: 'Hàn Quốc',
    tier: 'vip',
    price: 16000,
    bpm: 88,
    semitoneShift: 4,
    melodyVariant: 2,
    description: 'Tiếng đàn Gayageum mộc mạc hòa cùng nhịp trống Janggu.',
    lyrics: [
      'Cung điện Gyeongbok uy nghiêm dưới sắc lá phong đỏ rực mùa thu,',
      'Tiếng đàn mười hai dây ngân rung nhịp nhàng đầy thanh tao,',
      'Truyền thống hiếu học ngàn đời của xứ sở Kim Chi hiện lên sống động,',
      'Tiếp lửa nỗ lực không ngừng vươn tới đỉnh cao học vấn.',
    ],
    preset: 'cpop',
  },
  {
    id: 'vip-076',
    title: 'Lễ Hội Đèn Lồng Đài Bắc',
    genre: 'C-Pop · Festival Pop',
    region: 'Đài Loan',
    tier: 'vip',
    price: 16000,
    bpm: 120,
    semitoneShift: 1,
    melodyVariant: 3,
    description: 'Nhịp pop rộn ràng kết hợp âm sắc sáo trúc lễ hội thả thiên đăng.',
    lyrics: [
      'Ngàn chiếc đèn trời bay cao mang theo điều ước đậu đại học,',
      'Phố cổ Thập Phần rực sáng tiếng cười nói và nhạc hội tưng bừng,',
      'Mọi mong ước sẽ thành hiện thực khi ta chăm chỉ từng ngày,',
      'Quay thêm vòng quay may mắn đón nhận mưa XP rực rỡ.',
    ],
    preset: 'cpop',
  },
  {
    id: 'vip-077',
    title: 'K-Ballad Mùa Đông Seoul',
    genre: 'K-Ballad · Nhạc Phim',
    region: 'Hàn Quốc',
    tier: 'vip',
    price: 15000,
    bpm: 76,
    semitoneShift: -2,
    melodyVariant: 2,
    description: 'Piano và dàn dây sâu lắng chuẩn nhạc phim truyền hình Hàn Quốc.',
    lyrics: [
      'Tuyết đầu mùa khẽ rơi phủ trắng ngọn tháp Namsan lãng mạn,',
      'Bản nhạc phim da diết nâng niu từng kỷ niệm khó quên,',
      'Bình tâm sắp xếp lại kiến thức trọng tâm trước kỳ kiểm tra,',
      'Thành công rực rỡ sẽ mỉm cười với người kiên tâm bền chí.',
    ],
    preset: 'classical',
  },
  {
    id: 'vip-078',
    title: 'Mông Cổ Thảo Nguyên Mã Đầu Cầm',
    genre: 'Thảo Nguyên · Du Mục',
    region: 'Mông Cổ / Trung Á',
    tier: 'vip',
    price: 18000,
    bpm: 114,
    semitoneShift: -5,
    melodyVariant: 3,
    description: 'Âm hưởng vó ngựa tung bụi trên thảo nguyên mênh mông gió lộng.',
    lyrics: [
      'Vó ngựa du mục sải bước phóng khoáng giữa thảo nguyên xanh ngút ngàn,',
      'Đàn mã đầu cầm ngân nga khúc hát tự do của trời cao đất rộng,',
      'Ý chí mạnh mẽ như đại bàng sải cánh vượt bão giông thử thách,',
      'Mở rộng tâm thế sẵn sàng chinh phục mọi chân trời tri thức.',
    ],
    preset: 'cpop',
  },

  // --- NHÓM 7: LATIN, TÂY BAN NHA, BRAZIL, ARGENTINA (79 - 88) ---
  {
    id: 'vip-079',
    title: 'Salsa Cuồng Nhiệt Havana',
    genre: 'Salsa · Kèn & Conga',
    region: 'Cuba',
    tier: 'vip',
    price: 17000,
    bpm: 132,
    semitoneShift: 2,
    melodyVariant: 1,
    description: 'Trống Conga, claves và dàn kèn đồng Cuba cực kỳ sôi động.',
    lyrics: [
      'Nhịp trống Conga rộn rã vang khắp quảng trường cổ kính La Habana,',
      'Điệu nhảy Salsa xoay vòng rực cháy sức sống vùng biển Caribe,',
      'Tinh thần sảng khoái lan tỏa khiến mọi bài tập trở nên nhẹ nhàng,',
      'Chinh phục đỉnh cao điểm số trong không khí lễ hội rộn ràng.',
    ],
    preset: 'latin',
  },
  {
    id: 'vip-080',
    title: 'Reggaeton Đêm San Juan',
    genre: 'Reggaeton · Dembow Beat',
    region: 'Puerto Rico',
    tier: 'vip',
    price: 18000,
    bpm: 96,
    semitoneShift: -2,
    melodyVariant: 2,
    description: 'Nhịp trống Dembow gây nghiện kết hợp bass Latin cực cuốn.',
    lyrics: [
      'Nhịp Dembow đặc trưng khiến cả khán phòng nhún nhảy theo ngay,',
      'Bờ biển Puerto Rico rực ánh đuốc lễ hội thâu đêm suốt sáng,',
      'Giữ vững nhịp độ giải đề nhanh gọn chính xác từng câu hỏi,',
      'Tạo nên cơn sốt XP kỷ lục khiến bạn bè phải trầm trồ.',
    ],
    preset: 'latin',
  },
  {
    id: 'vip-081',
    title: 'Tango Đam Mê Buenos Aires',
    genre: 'Tango · Bandoneon & Violin',
    region: 'Argentina',
    tier: 'vip',
    price: 19000,
    bpm: 118,
    semitoneShift: -3,
    melodyVariant: 3,
    description: 'Tiếng đàn phong cầm và bước chân dứt khoát đầy kịch tính Nam Mỹ.',
    lyrics: [
      'Ánh đèn sân khấu hắt lên đôi vũ công Tango đầy kiêu hãnh,',
      'Từng nhịp ngắt dứt khoát sắc lạnh như đường kiếm nghệ thuật,',
      'Tập trung cao độ như bước nhảy không cho phép một sai sót nhỏ,',
      'Chạm tới điểm tuyệt đối mười trên mười đầy tự hào.',
    ],
    preset: 'latin',
  },
  {
    id: 'vip-082',
    title: 'Flamenco Lửa Đỏ Seville',
    genre: 'Flamenco · Guitar Tây Ban Nha',
    region: 'Tây Ban Nha',
    tier: 'vip',
    price: 19000,
    bpm: 124,
    semitoneShift: 1,
    melodyVariant: 2,
    description: 'Ngón đàn quạt rasgueado điêu luyện cùng tiếng vỗ tay palmas giòn giã.',
    lyrics: [
      'Ngón tay lướt trên dây đàn Flamenco nhanh như tia lửa bùng cháy,',
      'Tiếng gót giày gõ nhịp dồn dập giữa quảng trường Seville rực nắng,',
      'Đam mê cháy bỏng biến kiến thức khô khan thành niềm vui sống động,',
      'Tỏa sáng rực rỡ trên đấu trường trí tuệ Max10.',
    ],
    preset: 'latin',
  },
  {
    id: 'vip-083',
    title: 'Samba Lễ Hội Carnival Rio',
    genre: 'Samba · Batucada',
    region: 'Brazil',
    tier: 'vip',
    price: 18000,
    bpm: 136,
    semitoneShift: 4,
    melodyVariant: 1,
    description: 'Bộ gõ Carnival Brazil rộn ràng tung hoa giấy mừng chiến thắng.',
    lyrics: [
      'Hàng trăm tay trống Batucada cùng đánh lên khúc khải hoàn Carnival,',
      'Vũ điệu Samba rực rỡ sắc màu vàng xanh hòa cùng tiếng còi hội,',
      'Ăn mừng chuỗi combo năm câu đúng liên tiếp pháo hoa tưng bừng,',
      'Khí thế rộn ràng lan tỏa khắp cộng đồng học tập.',
    ],
    preset: 'latin',
  },
  {
    id: 'vip-084',
    title: 'Bachata Hoàng Hôn Caribe',
    genre: 'Bachata · Guitar Điện Mượt',
    region: 'Cộng Hòa Dominica',
    tier: 'vip',
    price: 15000,
    bpm: 112,
    semitoneShift: 3,
    melodyVariant: 0,
    description: 'Tiếng guitar tỉa réo rắt đặc trưng vùng vịnh ngọt ngào.',
    lyrics: [
      'Gió biển chiều êm dịu thổi qua dãy nhà sắc màu ven vịnh,',
      'Tiếng guitar Bachata ngọt ngào gảy nhịp khoan thai dễ chịu,',
      'Thư giãn nhẹ nhàng sau giờ làm đề thi căng thẳng trí óc,',
      'Giúp trí nhớ lắng đọng bền lâu suốt nhiều tuần liền.',
    ],
    preset: 'latin',
  },
  {
    id: 'vip-085',
    title: 'Mariachi Rực Nắng Mexico',
    genre: 'Mariachi · Kèn Trumpet & Vihuela',
    region: 'Mexico',
    tier: 'vip',
    price: 16000,
    bpm: 122,
    semitoneShift: 5,
    melodyVariant: 3,
    description: 'Dàn kèn trumpet Mexico vui nhộn mang lại tiếng cười và năng lượng.',
    lyrics: [
      'Kèn trumpet Mexico vang rộn rã chào đón buổi chiều nắng đẹp,',
      'Chiếc mũ rộng vành và nụ cười rạng rỡ mang lại vận may bất tận,',
      'Giải đố vui trí tuệ nhanh nhẹn không vướng bận lo âu,',
      'Quay một vòng liền tay nhận ngay phần quà huyền thoại.',
    ],
    preset: 'latin',
  },
  {
    id: 'vip-086',
    title: 'Cumbia Sông Nước Colombia',
    genre: 'Cumbia · Sáo & Bộ Gõ',
    region: 'Colombia',
    tier: 'vip',
    price: 15000,
    bpm: 100,
    semitoneShift: -1,
    melodyVariant: 1,
    description: 'Nhịp lắc nhẹ vui tươi kết hợp sáo dân gian Nam Mỹ.',
    lyrics: [
      'Ngọn đèn nến lung linh trong đêm hội ven biển Cartagena cổ,',
      'Nhịp bộ gõ Cumbia đều đặn giữ tinh thần lạc quan suốt buổi học,',
      'Khám phá kho tàng tri thức năm châu qua từng giai điệu mới lạ,',
      'Vững bước trở thành công dân toàn cầu năng động.',
    ],
    preset: 'latin',
  },
  {
    id: 'vip-087',
    title: 'Sáo Andes Đỉnh Machu Picchu',
    genre: 'Andean Folk · Pan Flute',
    region: 'Peru / Bolivia',
    tier: 'vip',
    price: 15000,
    bpm: 86,
    semitoneShift: -4,
    melodyVariant: 2,
    description: 'Tiếng sáo trúc Zampona vang vọng giữa mây mù dãy núi Andes.',
    lyrics: [
      'Đứng trên thành cổ đá huyền thoại ngắm mây trắng trôi dưới chân,',
      'Tiếng sáo Andes thanh khiết hòa cùng gió ngàn đỉnh núi cao,',
      'Sự tĩnh lặng vĩ đại giúp tâm trí tập trung đọc hiểu sâu sắc,',
      'Khám phá những bí ẩn kỳ thú của Địa lí và Lịch sử nhân loại.',
    ],
    preset: 'folk',
  },
  {
    id: 'vip-088',
    title: 'Latin Pop Điệu Nhảy Mùa Hè',
    genre: 'Latin Pop · Summer Hit',
    region: 'Mỹ Latin',
    tier: 'vip',
    price: 17000,
    bpm: 118,
    semitoneShift: 2,
    melodyVariant: 0,
    description: 'Sức nóng mùa hè Latin khuấy đảo mọi vòng quay thưởng.',
    lyrics: [
      'Mặt trời nhiệt đới tỏa sáng rực rỡ trên làn nước xanh biếc,',
      'Giai điệu Latin Pop cuốn hút khiến trái tim ngập tràn phấn khởi,',
      'Mỗi lượt quay thưởng là một lễ hội sắc màu bùng nổ,',
      'Nạp đầy năng lượng tích cực cho hành trình chinh phục cấp cao.',
    ],
    preset: 'pop',
  },

  // --- NHÓM 8: CHÂU PHI, ẤN ĐỘ, TRUNG ĐÔNG, BẮC ÂU, GAME, THIỀN (89 - 100) ---
  {
    id: 'vip-089',
    title: 'Afrobeats Lagos Rực Lửa',
    genre: 'Afrobeats · Trống Log & Shaker',
    region: 'Nigeria / Tây Phi',
    tier: 'vip',
    price: 18000,
    bpm: 108,
    semitoneShift: 0,
    melodyVariant: 0,
    description: 'Nhịp bộ gõ Tây Phi cực cuốn kết hợp kèn đồng và bass ấm.',
    lyrics: [
      'Nhịp trống Afrobeats sôi động lan tỏa khắp đường phố Lagos,',
      'Bước nhảy tự tin đầy nội lực đánh tan mọi mệt mỏi học hành,',
      'Giữ vững nhịp độ ổn định vượt qua hàng chục câu hỏi hóc búa,',
      'Mang về chiến thắng giòn giã giữa tiếng reo hò.',
    ],
    preset: 'afrobeat',
  },
  {
    id: 'vip-090',
    title: 'Amapiano Log Drum Nam Phi',
    genre: 'Amapiano · Deep Log Bass',
    region: 'Nam Phi',
    tier: 'vip',
    price: 19000,
    bpm: 114,
    semitoneShift: -2,
    melodyVariant: 1,
    description: 'Tiếng Log Drum trầm nảy gây nghiện đang làm mưa làm gió toàn cầu.',
    lyrics: [
      'Trống Log Drum gõ nhịp sâu thẳm từ Johannesburg vang khắp năm châu,',
      'Âm thanh piano điện mượt mà quyện cùng shaker lắc nhịp đều đặn,',
      'Tập trung cao độ nhưng vẫn tận hưởng trọn vẹn từng giây phút,',
      'Đỉnh cao phong cách hiện đại dành cho cao thủ thế hệ mới.',
    ],
    preset: 'afrobeat',
  },
  {
    id: 'vip-091',
    title: 'Bollywood Sitar & Trống Tabla',
    genre: 'Bollywood · Ấn Độ Rộn Ràng',
    region: 'Ấn Độ',
    tier: 'vip',
    price: 18000,
    bpm: 122,
    semitoneShift: 0,
    melodyVariant: 0,
    description: 'Đàn Sitar cộng hưởng cùng bộ trống Tabla rộn rã sắc màu Mumbai.',
    lyrics: [
      'Cánh hoa cúc vàng tung bay trong lễ hội ánh sáng Diwali rực rỡ,',
      'Tiếng đàn Sitar ngân rung hòa nhịp trống Tabla điêu luyện bất ngờ,',
      'Sức sống điện ảnh Bollywood khuấy động từng vòng quay kỳ diệu,',
      'Mang về cơn mưa điểm kinh nghiệm rực rỡ sắc màu.',
    ],
    preset: 'indian',
  },
  {
    id: 'vip-092',
    title: 'Punjabi Bhangra Điệu Nhảy Lễ Hội',
    genre: 'Bhangra · Dhol Drum',
    region: 'Ấn Độ (Punjab)',
    tier: 'vip',
    price: 18000,
    bpm: 132,
    semitoneShift: 3,
    melodyVariant: 1,
    description: 'Trống Dhol mạnh mẽ đánh nhịp nhảy lễ hội mùa màng cực sung.',
    lyrics: [
      'Tiếng trống Dhol giòn giã vang dội khắp cánh đồng lúa mì vàng óng,',
      'Vũ điệu Bhangra tung vai đầy sức sống mừng mùa thu hoạch bội thu,',
      'Gặt hái thành quả điểm mười xứng đáng cho cả học kỳ cố gắng,',
      'Niềm vui vỡ òa khi chạm mốc cấp độ mới rạng ngời.',
    ],
    preset: 'indian',
  },
  {
    id: 'vip-093',
    title: 'Ả Rập Nghìn Lẻ Một Đêm',
    genre: 'Arabic · Đàn Oud & Darbuka',
    region: 'Trung Đông',
    tier: 'vip',
    price: 19000,
    bpm: 112,
    semitoneShift: 0,
    melodyVariant: 0,
    description: 'Âm giai Hijaz huyền bí trên đàn Oud hòa cùng nhịp trống Darbuka.',
    lyrics: [
      'Cát vàng sa mạc lấp lánh dưới vầng trăng khuyết huyền bí phương Đông,',
      'Tiếng đàn Oud kể câu chuyện kho báu Alibaba nghìn lẻ một đêm,',
      'Mở khóa cánh cửa thần kỳ chứa đựng tri thức toán học cổ đại,',
      'Chạm tay vào rương báu XP quý hiếm bậc nhất.',
    ],
    preset: 'arabic',
  },
  {
    id: 'vip-094',
    title: 'Cairo Đêm Chợ Gia Vị',
    genre: 'Egyptian Trap · Oud Remix',
    region: 'Ai Cập',
    tier: 'vip',
    price: 20000,
    bpm: 126,
    semitoneShift: 2,
    melodyVariant: 1,
    description: 'Âm hưởng kim tự tháp cổ đại pha trộn beat 808 hiện đại.',
    lyrics: [
      'Kim tự tháp Giza sừng sững hiên ngang giữa bầu trời đầy sao sáng,',
      'Giai điệu cổ xưa bên dòng sông Nin hòa cùng nhịp beat đương đại,',
      'Giải mã những biểu tượng hình học bí ẩn ngàn năm lịch sử,',
      'Vượt qua mọi chướng ngại để bước lên đỉnh kim tự tháp tri thức.',
    ],
    preset: 'arabic',
  },
  {
    id: 'vip-095',
    title: 'Bình Nguyên Kèn Túi Scotland',
    genre: 'Scottish · Bagpipe & Snare',
    region: 'Scotland',
    tier: 'vip',
    price: 17000,
    bpm: 116,
    semitoneShift: -2,
    melodyVariant: 1,
    description: 'Tiếng kèn túi vùng cao nguyên cùng trống hành khúc kiêu hùng.',
    lyrics: [
      'Sương sớm phủ mờ mặt hồ Loch Ness giữa thung lũng đá xám,',
      'Tiếng kèn túi vang vọng khắp triền đồi thạch nam tím biếc,',
      'Lòng kiêu hãnh không khuất phục trước bất kỳ bài toán hóc búa nào,',
      'Tiến bước vững chãi đến ngày hái quả ngọt vinh quang.',
    ],
    preset: 'celtic',
  },
  {
    id: 'vip-096',
    title: 'Chiptune 8-Bit Huyền Thoại NES',
    genre: 'Chiptune · 8-Bit Arcade',
    region: 'Game / Retro',
    tier: 'vip',
    price: 16000,
    bpm: 146,
    semitoneShift: 4,
    melodyVariant: 2,
    description: 'Sóng vuông 8-bit cổ điển đưa bạn trở lại tuổi thơ máy chơi game.',
    lyrics: [
      'Ấn nút Start bước vào vương quốc nấm và những lâu đài pixel,',
      'Ăn đồng xu vàng liên tiếp tăng mạng cho màn đấu trùm cuối,',
      'Thuộc lòng bảng công thức như thuộc đường đi bí mật màn ẩn,',
      'Phá đảo tất cả tám mini game với số điểm kỷ lục.',
    ],
    preset: 'synthwave',
  },
  {
    id: 'vip-097',
    title: 'Trùm Cuối Hầm Ngục RPG',
    genre: 'Boss Battle · Orchestral Metal',
    region: 'Game / Toàn cầu',
    tier: 'vip',
    price: 25000,
    bpm: 148,
    semitoneShift: -3,
    melodyVariant: 2,
    description: 'Nhạc đấu trùm kịch tính nhất giúp bứt tốc trong mọi thử thách khó.',
    lyrics: [
      'Cửa ải cuối cùng mở ra với hào quang rực lửa của chúa tể bóng đêm,',
      'Dàn dây và trống trận dồn dập báo hiệu trận quyết chiến sinh tử,',
      'Tung tuyệt chiêu trí tuệ chính xác đánh bại mọi câu hỏi gài bẫy,',
      'Nhận phần thưởng huyền thoại rực sáng khắp bảng xếp hạng.',
    ],
    preset: 'epic',
  },
  {
    id: 'vip-098',
    title: 'Lễ Hội Giáng Sinh An Lành (Noel)',
    genre: 'Holiday · Chuông Vàng & Piano',
    region: 'Châu Âu / Thế giới',
    tier: 'vip',
    price: 15000,
    bpm: 112,
    semitoneShift: 5,
    melodyVariant: 0,
    description: 'Tiếng chuông xe trượt tuyết leng keng cùng hợp âm ấm áp đêm Noel.',
    lyrics: [
      'Chuông nhà thờ ngân vang giữa đêm đông tuyết trắng lung linh,',
      'Cây thông Noel rực rỡ ánh đèn chào đón những món quà bất ngờ,',
      'Cả gia đình quây quần bên lò sưởi ấm áp niềm vui sum vầy,',
      'Nhận lì xì XP mùa lễ hội thăng cấp vù vù không ngừng.',
    ],
    preset: 'pop',
  },
  {
    id: 'vip-099',
    title: 'Thiền Rừng Trúc & Chuông Gió',
    genre: 'Ambient · Meditation Alpha',
    region: 'Á Đông / Thiền',
    tier: 'vip',
    price: 14000,
    bpm: 68,
    semitoneShift: -2,
    melodyVariant: 3,
    description: 'Sóng âm dịu nhẹ tần số Alpha hỗ trợ tập trung sâu không mỏi mệt.',
    lyrics: [
      'Gió khẽ lay hàng trúc xanh bên dòng suối nhỏ róc rách qua khe đá,',
      'Hít thở thật sâu buông bỏ hết lo âu căng thẳng trong tâm trí,',
      'Tập trung tuyệt đối vào từng dòng chữ và phép tính trước mắt,',
      'Bình an nội tại chính là sức mạnh lớn nhất của người chiến thắng.',
    ],
    preset: 'lofi',
  },
  {
    id: 'vip-100',
    title: 'Khúc Ca Thế Giới Đại Đồng (World)',
    genre: 'World Fusion · Ngũ Châu Hợp Xướng',
    region: 'Toàn Cầu (5 Châu)',
    tier: 'vip',
    price: 30000,
    bpm: 118,
    semitoneShift: 2,
    melodyVariant: 3,
    description: 'Tuyệt phẩm kết hợp sáo Việt, trống Phi, guitar Latin và dàn nhạc giao hưởng.',
    lyrics: [
      'Từ sông Hồng qua đại dương nối liền năm châu bốn biển anh em,',
      'Mỗi nền văn hóa góp một thanh âm rực rỡ tạo nên bản hòa ca,',
      'Tri thức nhân loại là ngọn hải đăng soi sáng con đường tương lai,',
      'Chinh phục đỉnh cao hai bốn một hai cùng Max10 vươn tầm thế giới.',
    ],
    preset: 'epic',
  },
];

const ENGLISH_GENRE_LYRICS: Record<MusicSynthPreset, string[][]> = {
  lofi: [
    [
      'Soft raindrops gently tap outside your quiet midnight window,',
      'Warm electric piano chords carry calm and steady concentration,',
      'Every breathing pause restores clarity across open study pages,',
      'Smooth lo-fi rhythms guide you gracefully toward bright success.',
    ],
    [
      'Warm vinyl crackles hum beneath glowing amber study lights,',
      'Slow drums ease away pressure before your next big challenge,',
      'Let peaceful focus carry every thought smoothly to the finish,',
      'Calm confidence brings brilliant answers straight into focus.',
    ],
  ],
  rpg: [
    [
      'Wooden flutes echo across ancient kingdoms of glowing starlight,',
      'Each spin turns your adventure toward legendary golden treasures,',
      'Brave the toughest quests with wisdom sharper than steel blades,',
      'Collect radiant XP and rise high onto the heroes hall of fame.',
    ],
    [
      'Sparkling harp strings awaken hidden portals of pure discovery,',
      'Step onward with fearless allies across enchanted mountain peaks,',
      'Unlock rare wisdom scrolls with every victorious lucky spin,',
      'Legend remembers every scholar who never stopped exploring.',
    ],
  ],
  pop: [
    [
      'Bright sunshine pours across shimmering melodies lifting you higher,',
      'Crisp pop rhythms fuel unstoppable momentum through every round,',
      'Smile wide as lucky rewards light up your sparkling screen,',
      'Today belongs to bold dreamers chasing radiant top scores.',
    ],
    [
      'Catchy synth hooks sparkle cleanly like stars across clear skies,',
      'Sing along effortlessly while leveling up faster than ever,',
      'Positive energy radiates through every joyful beating bar,',
      'Keep spinning brightly until every milestone turns to gold.',
    ],
  ],
  folk: [
    [
      'Delicate traditional strings shimmer beside serene riverbanks,',
      'Timeless folk melodies carry gentle strength from ancient hills,',
      'Steady grace and patience turn small steps into grand harvests,',
      'Rooted deep in heritage your bright future soars skyward.',
    ],
  ],
  edm: [
    [
      'Thundering kick drums charge the atmosphere with electric power,',
      'Soaring synth drops launch your XP meter straight into orbit,',
      'Feel unstoppable waves of energy surging through every beat,',
      'Ignite the festival lights and claim legendary rewards tonight.',
    ],
    [
      'Laser-bright chords build steadily toward a massive euphoric drop,',
      'Every fast tempo pulse accelerates your winning streak higher,',
      'Hands up high celebrating another flawless breakthrough round,',
      'Nothing can dim your glow across this vibrant neon arena.',
    ],
  ],
  phonk: [
    [
      'Driving cowbell hits cut sharply through roaring midnight bass,',
      'Relentless high-speed rhythms keep your focus locked on target,',
      'Outrun every obstacle at turbo pace without looking back,',
      'Claim top-tier glory spinning straight into overdrive.',
    ],
  ],
  rock: [
    [
      'Overdriven guitars roar fiercely awakening unstoppable courage,',
      'Crashing drums drive your determination higher and higher,',
      'Shatter every tough barrier standing between you and perfection,',
      'Stand victorious like a true rockstar under stadium lights.',
    ],
  ],
  bolero: [
    [
      'Warm nylon guitar strings weave tender memories through quiet air,',
      'Slow heartfelt cadence brings peaceful comfort after long hours,',
      'Cherish every quiet milestone built with patience and devotion,',
      'Gentle grace shines brighter than any fleeting spotlight.',
    ],
  ],
  epic: [
    [
      'Thundering orchestral brass announces the grand decisive battle,',
      'Sweeping strings lift your heroic spirit above towering clouds,',
      'Summon peak brilliance to overcome the final legendary boss,',
      'Victory crowns those who march fearlessly into greatness.',
    ],
  ],
  jazz: [
    [
      'Velvet brass slides effortlessly across cool seventh chords tonight,',
      'Playful swing rhythms spark creative flashes of pure genius,',
      'Relax into smooth improvisation and watch tough puzzles click,',
      'Timeless midnight elegance turns study into pure pleasure.',
    ],
  ],
  latin: [
    [
      'Golden sunshine dances freely across lively coastal percussion,',
      'Acoustic strings sway smoothly with warm joyful ocean spirit,',
      'Step lightly into every challenge carried by sunny rhythm,',
      'Vibrant tropical energy keeps motivation glowing all day long.',
    ],
  ],
  synthwave: [
    [
      'Cruising down endless neon highways beneath violet cyber skies,',
      'Analog arpeggios pulse brightly guiding your futuristic quest,',
      'Retro dreams ignite high-tech brilliance inside every thought,',
      'Speed gracefully past every limit toward gleaming stardom.',
    ],
  ],
  trap: [
    [
      'Deep booming sub-bass shakes the floor with razor-sharp hi-hats,',
      'Bold precision cuts directly to the winning answer every time,',
      'Stay icy calm under pressure and dominate the scoreboard,',
      'Heavy-hitting grooves crown another fearless champion today.',
    ],
  ],
  reggae: [
    [
      'Laid-back island basslines drift smoothly over turquoise waves,',
      'Warm sunlit grooves dissolve all stress before every challenge,',
      'Stay cheerful and steady trusting everything you have mastered,',
      'Easy positive vibrations carry lucky points right to you.',
    ],
  ],
  celtic: [
    [
      'Misty emerald highlands echo with joyful wooden whistles,',
      'Spirited acoustic rhythms awaken fearless wandering hearts,',
      'Cross ancient stone bridges searching for timeless wisdom,',
      'Clear highland winds refresh your spirit for victory.',
    ],
  ],
  indian: [
    [
      'Resonant sitar strings shimmer gracefully over intricate tabla beats,',
      'Vibrant modal melodies open dazzling pathways of deep thought,',
      'Ancient mathematical harmony sharpens focus like morning light,',
      'Rise effortlessly toward mastery guided by timeless rhythm.',
    ],
  ],
  arabic: [
    [
      'Golden desert winds carry haunting oud melodies under starlight,',
      'Mystical scales awaken curiosity across vast ancient lands,',
      'Steady hand drums drive bold explorers toward hidden gems,',
      'Uncover sparkling wisdom shining brighter than desert gold.',
    ],
  ],
  cpop: [
    [
      'Graceful pentatonic melodies drift softly over misty mountains,',
      'Crystal zither notes echo timeless poetic calm and clarity,',
      'Patient mastery turns hard ink practice into effortless beauty,',
      'Soar freely like a crane above peaceful cloud-kissed peaks.',
    ],
  ],
  classical: [
    [
      'Graceful concert strings glide cleanly through timeless architecture,',
      'Balanced classical harmonies order every complex thought neatly,',
      'Let serene masterworks elevate focus to radiant perfection,',
      'Pure elegance illuminates every page before your eyes.',
    ],
  ],
  metal: [
    [
      'Blazing double-kick drums unleash fierce heroic adrenaline,',
      'Lightning guitar riffs forge iron willpower inside your soul,',
      'Charge headfirst through impossible trials without blinking,',
      'Roar into triumph wearing the heavy crown of legends.',
    ],
  ],
  afrobeat: [
    [
      'Radiant polyrhythmic drums ignite pure contagious joy worldwide,',
      'Bright brass riffs keep your energy soaring higher and higher,',
      'Move forward confidently united with vibrant global spirit,',
      'Celebrate every milestone shining with unstoppable sunshine.',
    ],
  ],
};

function hashTrackId(id: string): number {
  let hash = 0;
  for (let i = 0; i < id.length; i += 1) {
    hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  }
  return hash;
}

export function getTrackLyrics(track: SpinMusicTrack, lang: LyricsLanguage): string[] {
  if (lang === 'vi') {
    return track.lyrics;
  }
  if (track.lyricsEn && track.lyricsEn.length > 0) {
    return track.lyricsEn;
  }
  const pool = ENGLISH_GENRE_LYRICS[track.preset] || ENGLISH_GENRE_LYRICS.pop;
  const variant = pool[hashTrackId(track.id) % pool.length];
  return variant;
}

export function loadUnlockedVipTrackIds(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_UNLOCKED_VIP_TRACKS);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveUnlockedVipTrackId(trackId: string): string[] {
  const existing = loadUnlockedVipTrackIds();
  if (existing.includes(trackId)) return existing;
  const updated = [trackId, ...existing];
  try {
    localStorage.setItem(STORAGE_KEY_UNLOCKED_VIP_TRACKS, JSON.stringify(updated));
  } catch {}
  return updated;
}

// ======================== MULTI-INSTRUMENT WORLD WEB AUDIO ENGINE ========================

let cachedNoiseBuffer: AudioBuffer | null = null;
function getWhiteNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (cachedNoiseBuffer && cachedNoiseBuffer.sampleRate === ctx.sampleRate) {
    return cachedNoiseBuffer;
  }
  const len = Math.floor(ctx.sampleRate * 0.5);
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  cachedNoiseBuffer = buffer;
  return buffer;
}

let cachedDistortionCurve: Float32Array<ArrayBuffer> | null = null;
function getDistortionCurve(amount = 45): Float32Array<ArrayBuffer> {
  if (cachedDistortionCurve) return cachedDistortionCurve;
  const samples = 256;
  const buffer = new ArrayBuffer(samples * 4);
  const curve = new Float32Array(buffer);
  for (let i = 0; i < samples; i++) {
    const x = (i * 2) / samples - 1;
    curve[i] = ((3 + amount) * x * 20 * (Math.PI / 180)) / (Math.PI + amount * Math.abs(x));
  }
  cachedDistortionCurve = curve;
  return curve;
}

function shiftFreq(freq: number, semitoneShift = 0): number {
  if (!freq || !semitoneShift) return freq;
  return freq * Math.pow(2, semitoneShift / 12);
}

function pickMelNote(mel: number[], step: number, variant = 0, semitoneShift = 0): number {
  const shiftedIdx = (step + variant * 3) % mel.length;
  const base = mel[shiftedIdx];
  if (!base) return 0;
  return shiftFreq(base, semitoneShift);
}

function triggerKick(ctx: AudioContext, time: number, gainVal = 0.24, punchHz = 150, endHz = 42) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(punchHz, time);
  osc.frequency.exponentialRampToValueAtTime(endHz, time + 0.14);
  gain.gain.setValueAtTime(gainVal, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + 0.22);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(time);
  osc.stop(time + 0.24);
}

function triggerSnare(ctx: AudioContext, time: number, gainVal = 0.11, snappy = true) {
  const noise = ctx.createBufferSource();
  noise.buffer = getWhiteNoiseBuffer(ctx);
  const filter = ctx.createBiquadFilter();
  filter.type = 'highpass';
  filter.frequency.setValueAtTime(snappy ? 1200 : 700, time);
  const nGain = ctx.createGain();
  nGain.gain.setValueAtTime(gainVal, time);
  nGain.gain.exponentialRampToValueAtTime(0.001, time + 0.14);
  noise.connect(filter);
  filter.connect(nGain);
  nGain.connect(ctx.destination);
  noise.start(time);
  noise.stop(time + 0.15);

  const body = ctx.createOscillator();
  const bGain = ctx.createGain();
  body.type = 'triangle';
  body.frequency.setValueAtTime(190, time);
  body.frequency.exponentialRampToValueAtTime(95, time + 0.08);
  bGain.gain.setValueAtTime(gainVal * 0.85, time);
  bGain.gain.exponentialRampToValueAtTime(0.001, time + 0.1);
  body.connect(bGain);
  bGain.connect(ctx.destination);
  body.start(time);
  body.stop(time + 0.11);
}

function triggerHat(ctx: AudioContext, time: number, gainVal = 0.045, open = false) {
  const noise = ctx.createBufferSource();
  noise.buffer = getWhiteNoiseBuffer(ctx);
  const filter = ctx.createBiquadFilter();
  filter.type = 'highpass';
  filter.frequency.setValueAtTime(6500, time);
  const gain = ctx.createGain();
  const dur = open ? 0.14 : 0.045;
  gain.gain.setValueAtTime(gainVal, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + dur);
  noise.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  noise.start(time);
  noise.stop(time + dur + 0.01);
}

function triggerCowbell(ctx: AudioContext, time: number, freq = 540, gainVal = 0.09) {
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.setValueAtTime(freq * 1.45, time);
  bp.Q.setValueAtTime(3.2, time);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(gainVal, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + 0.18);

  [freq, freq * 1.48].forEach((f) => {
    const osc = ctx.createOscillator();
    osc.type = 'square';
    osc.frequency.setValueAtTime(f, time);
    osc.connect(bp);
    osc.start(time);
    osc.stop(time + 0.19);
  });

  bp.connect(gain);
  gain.connect(ctx.destination);
}

function triggerChordPad(
  ctx: AudioContext,
  time: number,
  freqs: number[],
  dur: number,
  wave: OscillatorType,
  gainVal: number,
  cutoffHz = 1800
) {
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(cutoffHz, time);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.001, time);
  gain.gain.linearRampToValueAtTime(gainVal, time + Math.min(0.08, dur * 0.25));
  gain.gain.exponentialRampToValueAtTime(0.001, time + dur);

  filter.connect(gain);
  gain.connect(ctx.destination);

  freqs.forEach((f) => {
    const osc = ctx.createOscillator();
    osc.type = wave;
    osc.frequency.setValueAtTime(f, time);
    osc.connect(filter);
    osc.start(time);
    osc.stop(time + dur + 0.02);
  });
}

function triggerTone(
  ctx: AudioContext,
  time: number,
  freq: number,
  dur: number,
  wave: OscillatorType,
  gainVal: number,
  cutoffHz = 3600,
  distort = false
) {
  const osc = ctx.createOscillator();
  osc.type = wave;
  osc.frequency.setValueAtTime(freq, time);

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(cutoffHz, time);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.001, time);
  gain.gain.linearRampToValueAtTime(gainVal, time + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.001, time + dur);

  if (distort) {
    const shaper = ctx.createWaveShaper();
    shaper.curve = getDistortionCurve(35);
    osc.connect(shaper);
    shaper.connect(filter);
  } else {
    osc.connect(filter);
  }

  filter.connect(gain);
  gain.connect(ctx.destination);
  osc.start(time);
  osc.stop(time + dur + 0.02);
}

export function getPresetStepMs(preset: MusicSynthPreset, bpmOverride?: number): number {
  if (bpmOverride && bpmOverride >= 55 && bpmOverride <= 200) {
    return Math.round(30000 / bpmOverride);
  }
  switch (preset) {
    case 'lofi':
      return 405;
    case 'bolero':
      return 395;
    case 'folk':
      return 355;
    case 'jazz':
      return 312;
    case 'reggae':
      return 340;
    case 'cpop':
      return 318;
    case 'classical':
      return 320;
    case 'epic':
      return 288;
    case 'rpg':
      return 278;
    case 'latin':
      return 268;
    case 'afrobeat':
      return 270;
    case 'celtic':
      return 268;
    case 'indian':
      return 246;
    case 'arabic':
      return 266;
    case 'pop':
      return 254;
    case 'synthwave':
      return 245;
    case 'edm':
      return 234;
    case 'rock':
      return 227;
    case 'trap':
      return 218;
    case 'phonk':
      return 217;
    case 'metal':
      return 202;
    default:
      return 280;
  }
}

export function playPresetSynthTick(
  ctx: AudioContext,
  preset: MusicSynthPreset,
  stepIndex: number,
  track?: Pick<SpinMusicTrack, 'semitoneShift' | 'melodyVariant' | 'customNotes' | 'customBass'>
) {
  const now = ctx.currentTime;
  const barStep = stepIndex % 16;
  const chordIdx = Math.floor(barStep / 4);
  const shift = track?.semitoneShift || 0;
  const variant = track?.melodyVariant || 0;
  const customNotes = track?.customNotes;
  const customBass = track?.customBass;
  const hasCustomMel = Boolean(customNotes && customNotes.length > 0);
  const hasCustomBass = Boolean(customBass && customBass.length > 0);

  if (hasCustomMel && customNotes) {
    const rawMel = customNotes[stepIndex % customNotes.length];
    if (rawMel > 0) {
      const cMel = shiftFreq(rawMel, shift);
      switch (preset) {
        case 'lofi':
          triggerTone(ctx, now, cMel, 0.42, 'sine', 0.052, 1200);
          break;
        case 'rpg':
        case 'classical':
          triggerTone(ctx, now, cMel, 0.38, 'sine', 0.052, 2700);
          break;
        case 'bolero':
          triggerTone(ctx, now, cMel, 0.52, 'sine', 0.058, 2100);
          break;
        case 'edm':
          triggerTone(ctx, now, cMel, 0.22, 'sawtooth', 0.042, 3800);
          break;
        case 'synthwave':
          triggerTone(ctx, now, cMel, 0.24, 'square', 0.034, 3000);
          break;
        case 'phonk':
          triggerCowbell(ctx, now, cMel, 0.075);
          break;
        case 'rock':
        case 'metal':
          triggerTone(ctx, now, cMel, 0.21, 'sawtooth', 0.046, 2500, true);
          break;
        case 'indian':
          triggerTone(ctx, now, cMel, 0.26, 'sawtooth', 0.038, 2600);
          break;
        case 'epic':
          triggerTone(ctx, now, cMel, 0.4, 'sawtooth', 0.044, 2000);
          break;
        case 'celtic':
        case 'afrobeat':
          triggerTone(ctx, now, cMel, 0.25, 'sine', 0.055, 2800);
          break;
        default:
          triggerTone(ctx, now, cMel, 0.28, 'triangle', 0.055, 3100);
          break;
      }
    }
  }

  if (hasCustomBass && customBass) {
    const rawBass = customBass[stepIndex % customBass.length];
    if (rawBass > 0) {
      const cBass = shiftFreq(rawBass, shift);
      if (preset === 'edm' || preset === 'synthwave') {
        triggerTone(ctx, now, cBass, 0.2, 'sawtooth', 0.062, 760);
      } else if (preset === 'rock' || preset === 'metal') {
        triggerTone(ctx, now, cBass, 0.2, 'sawtooth', 0.055, 1100, true);
      } else if (preset === 'phonk' || preset === 'trap') {
        triggerTone(ctx, now, cBass, 0.36, 'sine', 0.12, 320, preset === 'phonk');
      } else if (preset === 'lofi' || preset === 'bolero' || preset === 'reggae' || preset === 'latin') {
        triggerTone(ctx, now, cBass, 0.32, 'sine', 0.075, 680);
      } else {
        triggerTone(ctx, now, cBass, 0.28, 'triangle', 0.07, 720);
      }
    }
  }

  switch (preset) {
    case 'lofi': {
      if (barStep % 4 === 0) {
        const rain = ctx.createBufferSource();
        rain.buffer = getWhiteNoiseBuffer(ctx);
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(1400, now);
        const rGain = ctx.createGain();
        rGain.gain.setValueAtTime(0.011, now);
        rGain.gain.exponentialRampToValueAtTime(0.004, now + 0.45);
        rain.connect(bp);
        bp.connect(rGain);
        rGain.connect(ctx.destination);
        rain.start(now);
        rain.stop(now + 0.48);
      }
      const chords = [
        [261.63, 329.63, 392.0, 493.88],
        [220.0, 261.63, 329.63, 392.0],
        [174.61, 220.0, 261.63, 329.63],
        [196.0, 246.94, 293.66, 329.63],
      ];
      if (barStep % 4 === 0) {
        triggerChordPad(
          ctx,
          now,
          chords[chordIdx].map((f) => shiftFreq(f, shift)),
          1.5,
          'sine',
          0.035,
          950
        );
      }
      if (barStep === 0 || barStep === 6 || barStep === 8) triggerKick(ctx, now, 0.16, 110, 44);
      if (barStep === 4 || barStep === 12) triggerSnare(ctx, now, 0.06, false);
      if (barStep % 2 === 1) triggerHat(ctx, now, 0.022);
      if (!hasCustomMel) {
        const lofiLead = [659.25, 0, 587.33, 523.25, 440, 0, 523.25, 493.88, 523.25, 0, 440, 392, 329.63, 0, 392, 440];
        const n = pickMelNote(lofiLead, barStep, variant, shift);
        if (n) triggerTone(ctx, now, n, 0.42, 'sine', 0.045, 1100);
      }
      break;
    }

    case 'rpg': {
      const harpSets = [
        [220, 261.63, 329.63, 440],
        [174.61, 220, 261.63, 349.23],
        [196, 246.94, 293.66, 392],
        [164.81, 196, 246.94, 329.63],
      ];
      triggerTone(ctx, now, shiftFreq(harpSets[chordIdx][barStep % 4], shift), 0.3, 'triangle', 0.042, 2400);
      if (!hasCustomMel) {
        const flute = [659.25, 659.25, 783.99, 880, 698.46, 0, 659.25, 587.33, 587.33, 659.25, 783.99, 587.33, 523.25, 0, 493.88, 440];
        const f = pickMelNote(flute, barStep, variant, shift);
        if (f) triggerTone(ctx, now, f, 0.34, 'sine', 0.052, 2600);
      }
      if (barStep === 0 || barStep === 8) triggerKick(ctx, now, 0.14, 120, 52);
      if (barStep === 4 || barStep === 12) triggerHat(ctx, now, 0.025);
      break;
    }

    case 'pop': {
      const chords = [
        [261.63, 329.63, 392],
        [196, 246.94, 293.66],
        [220, 261.63, 329.63],
        [174.61, 220, 261.63],
      ];
      if (barStep % 2 === 0) {
        triggerChordPad(
          ctx,
          now,
          chords[chordIdx].map((f) => shiftFreq(f, shift)),
          0.35,
          'triangle',
          0.028,
          2600
        );
      }
      if (barStep === 0 || barStep === 6 || barStep === 8) triggerKick(ctx, now, 0.19, 145, 45);
      if (barStep === 4 || barStep === 12) triggerSnare(ctx, now, 0.09, true);
      triggerHat(ctx, now, barStep % 2 === 0 ? 0.035 : 0.018);
      if (!hasCustomMel) {
        const popMel = [523.25, 659.25, 783.99, 783.99, 880, 783.99, 659.25, 587.33, 523.25, 587.33, 659.25, 783.99, 698.46, 659.25, 587.33, 523.25];
        triggerTone(ctx, now, pickMelNote(popMel, barStep, variant, shift), 0.24, 'triangle', 0.048, 3400);
      }
      break;
    }

    case 'folk': {
      if (!hasCustomMel) {
        const danTranh = [587.33, 440, 392, 329.63, 293.66, 392, 440, 587.33, 659.25, 587.33, 440, 392, 440, 329.63, 293.66, 0];
        const f = pickMelNote(danTranh, barStep, variant, shift);
        if (f) triggerTone(ctx, now, f, 0.36, 'triangle', 0.06, 2800);
      }
      if (!hasCustomBass && barStep % 8 === 0) {
        triggerTone(ctx, now, shiftFreq(barStep === 0 ? 146.83 : 196.0, shift), 1.4, 'sine', 0.055, 800);
      }
      if (barStep === 0 || barStep === 10) triggerKick(ctx, now, 0.1, 100, 55);
      break;
    }

    case 'cpop': {
      // Pentatonic Guzheng + Erhu vibrato feel
      if (!hasCustomMel) {
        const guzheng = [523.25, 659.25, 783.99, 659.25, 880, 783.99, 659.25, 523.25, 587.33, 659.25, 880, 1046.5, 880, 783.99, 659.25, 587.33];
        const gNote = pickMelNote(guzheng, barStep, variant, shift);
        if (gNote) triggerTone(ctx, now, gNote, 0.32, 'triangle', 0.055, 3100);
      }
      if (!hasCustomBass && barStep % 4 === 0) triggerTone(ctx, now, shiftFreq(chordIdx % 2 === 0 ? 130.81 : 196, shift), 0.9, 'sine', 0.05, 950);
      if (barStep === 0 || barStep === 8) triggerKick(ctx, now, 0.12, 115, 48);
      break;
    }

    case 'bolero': {
      if (!hasCustomBass) {
        const bass = [110, 164.81, 146.83, 164.81];
        if (barStep === 0 || barStep === 6 || barStep === 8 || barStep === 12) {
          triggerTone(ctx, now, shiftFreq(bass[chordIdx], shift), 0.45, 'sine', 0.07, 700);
        }
      }
      const boleroChord = [
        [220, 261.63, 329.63],
        [164.81, 207.65, 246.94],
        [146.83, 174.61, 220],
        [164.81, 207.65, 246.94],
      ];
      if (barStep === 2 || barStep === 3 || barStep === 10 || barStep === 14) {
        triggerChordPad(
          ctx,
          now,
          boleroChord[chordIdx].map((f) => shiftFreq(f, shift)),
          0.32,
          'triangle',
          0.028,
          1600
        );
      }
      if (!hasCustomMel) {
        const lead = [659.25, 0, 698.46, 659.25, 587.33, 523.25, 493.88, 0, 587.33, 0, 659.25, 587.33, 523.25, 493.88, 440, 0];
        const l = pickMelNote(lead, barStep, variant, shift);
        if (l) triggerTone(ctx, now, l, 0.55, 'sine', 0.055, 2000);
      }
      break;
    }

    case 'edm': {
      if (barStep % 4 === 0) triggerKick(ctx, now, 0.28, 165, 40);
      if (barStep % 4 === 2) triggerHat(ctx, now, 0.055, true);
      if (barStep === 4 || barStep === 12) triggerSnare(ctx, now, 0.12, true);
      const edmChords = [
        [220, 261.63, 329.63],
        [174.61, 220, 261.63],
        [261.63, 329.63, 392],
        [196, 246.94, 293.66],
      ];
      if (barStep % 2 === 1) {
        triggerChordPad(
          ctx,
          now,
          edmChords[chordIdx].map((f) => shiftFreq(f, shift)),
          0.28,
          'sawtooth',
          0.025,
          2800
        );
      }
      if (!hasCustomBass) {
        const bassNotes = [110, 110, 87.31, 87.31, 130.81, 130.81, 98, 98];
        triggerTone(ctx, now, shiftFreq(bassNotes[Math.floor(barStep / 2)], shift), 0.18, 'sawtooth', 0.06, 650);
      }
      if (!hasCustomMel) {
        const lead = [880, 0, 880, 783.99, 659.25, 0, 783.99, 880, 1046.5, 0, 987.77, 880, 783.99, 659.25, 587.33, 659.25];
        const n = pickMelNote(lead, barStep, variant, shift);
        if (n) triggerTone(ctx, now, n, 0.21, 'sawtooth', 0.036, 3800);
      }
      break;
    }

    case 'synthwave': {
      // 80s analog rolling bass + lush retro arpeggio + snare
      if (barStep % 4 === 0) triggerKick(ctx, now, 0.24, 145, 42);
      if (barStep === 4 || barStep === 12) triggerSnare(ctx, now, 0.11, false);
      if (!hasCustomBass) {
        const rolling = [110, 110, 110, 110, 87.31, 87.31, 87.31, 87.31, 130.81, 130.81, 130.81, 130.81, 98, 98, 98, 98];
        triggerTone(ctx, now, shiftFreq(rolling[barStep], shift), 0.19, 'sawtooth', 0.055, 820);
      }
      if (!hasCustomMel) {
        const arp = [440, 523.25, 659.25, 880, 349.23, 440, 523.25, 698.46, 523.25, 659.25, 783.99, 1046.5, 392, 493.88, 587.33, 783.99];
        triggerTone(ctx, now, pickMelNote(arp, barStep, variant, shift), 0.22, 'square', 0.028, 2900);
      }
      break;
    }

    case 'phonk': {
      if (!hasCustomMel) {
        const cowbellMel = [523.25, 0, 523.25, 622.25, 523.25, 0, 698.46, 622.25, 523.25, 0, 783.99, 698.46, 622.25, 523.25, 466.16, 0];
        const cb = pickMelNote(cowbellMel, barStep, variant, shift);
        if (cb) triggerCowbell(ctx, now, cb, 0.075);
      }
      if (barStep === 0 || barStep === 3 || barStep === 8 || barStep === 11) {
        triggerKick(ctx, now, 0.3, 140, 36);
        if (!hasCustomBass) {
          triggerTone(ctx, now, shiftFreq(barStep < 8 ? 65.41 : 77.78, shift), 0.36, 'sine', 0.14, 300, true);
        }
      }
      if (barStep === 4 || barStep === 12) triggerSnare(ctx, now, 0.12, true);
      triggerHat(ctx, now, barStep % 2 === 0 ? 0.04 : 0.025);
      break;
    }

    case 'trap': {
      // Rolling hi-hats + booming 808 + dark bell melody
      if (barStep === 0 || barStep === 6 || barStep === 10) {
        triggerKick(ctx, now, 0.28, 130, 35);
        if (!hasCustomBass) {
          triggerTone(ctx, now, shiftFreq(barStep < 8 ? 55 : 65.41, shift), 0.45, 'sine', 0.14, 260);
        }
      }
      if (barStep === 4 || barStep === 12) triggerSnare(ctx, now, 0.11, true);
      triggerHat(ctx, now, barStep % 2 === 0 ? 0.04 : 0.028);
      if (barStep === 13 || barStep === 14 || barStep === 15) triggerHat(ctx, now + 0.05, 0.025);
      if (!hasCustomMel) {
        const bell = [659.25, 0, 783.99, 0, 622.25, 0, 587.33, 0, 523.25, 0, 622.25, 0, 493.88, 0, 659.25, 0];
        const b = pickMelNote(bell, barStep, variant, shift);
        if (b) triggerTone(ctx, now, b, 0.38, 'triangle', 0.045, 3400);
      }
      break;
    }

    case 'rock': {
      if (!hasCustomMel) {
        const riffRoot = [164.81, 164.81, 196.0, 220.0, 246.94, 220.0, 196.0, 164.81, 146.83, 164.81, 196.0, 220.0, 246.94, 246.94, 293.66, 220.0];
        const f = shiftFreq(riffRoot[(barStep + variant * 2) % 16], shift);
        triggerTone(ctx, now, f, 0.2, 'sawtooth', 0.045, 2200, true);
        triggerTone(ctx, now, f * 1.5, 0.2, 'sawtooth', 0.032, 2200, true);
      }
      if (barStep === 0 || barStep === 6 || barStep === 8 || barStep === 10) triggerKick(ctx, now, 0.25, 155, 45);
      if (barStep === 4 || barStep === 12) triggerSnare(ctx, now, 0.13, true);
      triggerHat(ctx, now, 0.035, barStep === 0 || barStep === 8);
      break;
    }

    case 'metal': {
      // Fast palm-muted chug + harmonic minor shred + double kick
      if (!hasCustomMel) {
        const shred = [164.81, 164.81, 174.61, 164.81, 207.65, 196.0, 164.81, 146.83, 164.81, 164.81, 220.0, 207.65, 246.94, 207.65, 196.0, 174.61];
        const f = shiftFreq(shred[(barStep + variant * 3) % 16], shift);
        triggerTone(ctx, now, f, 0.17, 'sawtooth', 0.05, 2500, true);
        triggerTone(ctx, now, f * 1.5, 0.17, 'sawtooth', 0.035, 2500, true);
      }
      if (barStep % 2 === 0) triggerKick(ctx, now, 0.24, 160, 42);
      if (barStep === 4 || barStep === 12) triggerSnare(ctx, now, 0.14, true);
      triggerHat(ctx, now, 0.03);
      break;
    }

    case 'jazz': {
      // Walking bass + 7th comping + ride swing + mellow horn lead
      if (!hasCustomBass) {
        const walk = [130.81, 164.81, 196, 220, 174.61, 220, 261.63, 246.94, 146.83, 174.61, 220, 261.63, 196, 246.94, 293.66, 220];
        triggerTone(ctx, now, shiftFreq(walk[barStep], shift), 0.34, 'triangle', 0.068, 650);
      }
      if (barStep === 0 || barStep === 6 || barStep === 10) {
        const jChords = [
          [261.63, 329.63, 392, 493.88],
          [174.61, 220, 261.63, 329.63],
          [146.83, 174.61, 220, 261.63],
          [196, 246.94, 293.66, 349.23],
        ];
        triggerChordPad(
          ctx,
          now,
          jChords[chordIdx].map((f) => shiftFreq(f, shift)),
          0.4,
          'sine',
          0.032,
          1400
        );
      }
      if (barStep % 2 === 0) triggerHat(ctx, now, 0.025, barStep % 4 === 2);
      if (!hasCustomMel) {
        const sax = [523.25, 0, 587.33, 659.25, 0, 523.25, 440, 0, 587.33, 659.25, 783.99, 0, 659.25, 587.33, 523.25, 0];
        const s = pickMelNote(sax, barStep, variant, shift);
        if (s) triggerTone(ctx, now, s, 0.38, 'triangle', 0.045, 2100);
      }
      break;
    }

    case 'latin': {
      // Clave rhythm + congas/kick + nylon acoustic melody
      if (barStep === 0 || barStep === 3 || barStep === 6 || barStep === 10 || barStep === 12) {
        triggerKick(ctx, now, 0.17, 130, 50);
      }
      if (barStep === 0 || barStep === 3 || barStep === 6 || barStep === 10 || barStep === 12) {
        triggerHat(ctx, now, 0.03);
      }
      if (!hasCustomBass) {
        const latinBass = [130.81, 0, 0, 196, 174.61, 0, 0, 130.81, 146.83, 0, 0, 220, 196, 0, 0, 146.83];
        if (latinBass[barStep]) triggerTone(ctx, now, shiftFreq(latinBass[barStep], shift), 0.3, 'sine', 0.068, 700);
      }
      if (!hasCustomMel) {
        const guitar = [523.25, 659.25, 783.99, 659.25, 698.46, 587.33, 523.25, 440, 587.33, 698.46, 880, 698.46, 659.25, 587.33, 523.25, 493.88];
        triggerTone(ctx, now, pickMelNote(guitar, barStep, variant, shift), 0.25, 'triangle', 0.05, 2600);
      }
      break;
    }

    case 'reggae': {
      // Skank off-beat chords + deep dub bassline
      if (barStep === 2 || barStep === 6 || barStep === 10 || barStep === 14) {
        const regChords = [
          [261.63, 329.63, 392],
          [174.61, 220, 261.63],
          [196, 246.94, 293.66],
          [220, 261.63, 329.63],
        ];
        triggerChordPad(
          ctx,
          now,
          regChords[chordIdx].map((f) => shiftFreq(f, shift)),
          0.16,
          'triangle',
          0.045,
          2400
        );
      }
      if (barStep === 0 || barStep === 8) triggerKick(ctx, now, 0.22, 115, 44);
      if (barStep === 8) triggerSnare(ctx, now, 0.09, false);
      if (!hasCustomBass) {
        const dubBass = [130.81, 0, 130.81, 196, 174.61, 0, 174.61, 130.81, 196, 0, 196, 146.83, 110, 0, 130.81, 164.81];
        if (dubBass[barStep]) triggerTone(ctx, now, shiftFreq(dubBass[barStep], shift), 0.35, 'sine', 0.095, 520);
      }
      break;
    }

    case 'celtic': {
      // Jig/reel rhythmic whistle + harp drone
      if (!hasCustomMel) {
        const reel = [587.33, 659.25, 739.99, 880, 783.99, 739.99, 659.25, 587.33, 659.25, 739.99, 880, 987.77, 880, 739.99, 659.25, 587.33];
        triggerTone(ctx, now, pickMelNote(reel, barStep, variant, shift), 0.25, 'sine', 0.055, 2900);
      }
      if (barStep % 4 === 0) {
        if (!hasCustomBass) triggerTone(ctx, now, shiftFreq(146.83, shift), 0.55, 'triangle', 0.045, 900);
        triggerKick(ctx, now, 0.13, 105, 52);
      }
      break;
    }

    case 'indian': {
      // Sitar raga twang + tabla bounce
      if (!hasCustomMel) {
        const raga = [293.66, 311.13, 392, 440, 466.16, 587.33, 466.16, 440, 392, 440, 466.16, 587.33, 622.25, 587.33, 440, 392];
        triggerTone(ctx, now, pickMelNote(raga, barStep, variant, shift), 0.26, 'sawtooth', 0.036, 2600);
      }
      if (!hasCustomBass && barStep % 8 === 0) triggerTone(ctx, now, shiftFreq(146.83, shift), 1.3, 'sine', 0.05, 750);
      if (barStep === 0 || barStep === 3 || barStep === 8 || barStep === 11 || barStep === 14) {
        triggerKick(ctx, now, 0.16, 175, 65);
      }
      if (barStep % 4 === 2) triggerHat(ctx, now, 0.025);
      break;
    }

    case 'arabic': {
      // Hijaz scale Oud + Darbuka rhythm (Dum Tek Tek Dum Tek)
      if (!hasCustomMel) {
        const hijaz = [293.66, 311.13, 392, 415.3, 466.16, 554.37, 587.33, 554.37, 466.16, 415.3, 392, 311.13, 293.66, 415.3, 392, 311.13];
        triggerTone(ctx, now, pickMelNote(hijaz, barStep, variant, shift), 0.28, 'triangle', 0.055, 2400);
      }
      if (barStep === 0 || barStep === 8) triggerKick(ctx, now, 0.19, 130, 52);
      if (barStep === 2 || barStep === 4 || barStep === 10 || barStep === 14) triggerSnare(ctx, now, 0.07, true);
      break;
    }

    case 'classical': {
      // Piano & strings arpeggio elegance
      const clChords = [
        [261.63, 329.63, 392, 523.25],
        [220, 261.63, 329.63, 440],
        [174.61, 220, 261.63, 349.23],
        [196, 246.94, 293.66, 392],
      ];
      if (!hasCustomBass) {
        const note = shiftFreq(clChords[chordIdx][barStep % 4], shift);
        triggerTone(ctx, now, note, 0.36, 'triangle', 0.05, 2600);
      }
      if (barStep % 4 === 0) {
        triggerChordPad(
          ctx,
          now,
          clChords[chordIdx].slice(0, 3).map((f) => shiftFreq(f, shift)),
          0.95,
          'sine',
          0.028,
          1400
        );
      }
      if (!hasCustomMel) {
        const mel = [783.99, 0, 659.25, 587.33, 523.25, 0, 587.33, 659.25, 698.46, 0, 659.25, 523.25, 493.88, 0, 587.33, 783.99];
        const top = pickMelNote(mel, barStep, variant, shift);
        if (top) triggerTone(ctx, now, top, 0.45, 'sine', 0.045, 2800);
      }
      break;
    }

    case 'afrobeat': {
      // Amapiano / Afrobeat syncopated shaker + log drum bass + marimba pluck
      if (barStep === 0 || barStep === 3 || barStep === 6 || barStep === 10 || barStep === 12) {
        triggerKick(ctx, now, 0.22, 120, 44);
      }
      if (barStep % 2 === 1) triggerHat(ctx, now, 0.032);
      if (!hasCustomBass) {
        const logBass = [110, 0, 110, 146.83, 0, 130.81, 110, 0, 98, 0, 98, 130.81, 0, 146.83, 110, 0];
        if (logBass[barStep]) triggerTone(ctx, now, shiftFreq(logBass[barStep], shift), 0.24, 'triangle', 0.085, 620);
      }
      if (!hasCustomMel) {
        const marimba = [440, 0, 523.25, 659.25, 0, 587.33, 523.25, 0, 440, 523.25, 0, 659.25, 783.99, 0, 659.25, 523.25];
        const m = pickMelNote(marimba, barStep, variant, shift);
        if (m) triggerTone(ctx, now, m, 0.22, 'sine', 0.052, 2500);
      }
      break;
    }

    case 'epic': {
      const epicChords = [
        [220, 261.63, 329.63],
        [174.61, 220, 261.63],
        [261.63, 329.63, 392],
        [196, 246.94, 293.66],
      ];
      if (barStep % 4 === 0) {
        triggerChordPad(
          ctx,
          now,
          epicChords[chordIdx].map((f) => shiftFreq(f, shift)),
          1.1,
          'sawtooth',
          0.032,
          1300
        );
        triggerKick(ctx, now, 0.28, 120, 38);
      }
      if (barStep === 3 || barStep === 7 || barStep === 11 || barStep === 14 || barStep === 15) {
        triggerSnare(ctx, now, 0.08, false);
      }
      if (!hasCustomMel) {
        const brass = [440, 0, 523.25, 659.25, 587.33, 0, 523.25, 440, 523.25, 0, 659.25, 783.99, 880, 0, 783.99, 659.25];
        const br = pickMelNote(brass, barStep, variant, shift);
        if (br) triggerTone(ctx, now, br, 0.42, 'sawtooth', 0.04, 1850);
      }
      break;
    }
  }
}
