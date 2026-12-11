import { getVisibleHolidays, type HolidayId } from './HolidayGiftAnimationModal';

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
  | 'afrobeat'
  | 'space';

export type LyricsLanguage = 'vi' | 'en';
export type PhonkSubStyle = 'aura' | 'brasil' | 'vietnam';
export type SingerVoiceId =
  | 'congb'
  | 'buitruonglinh'
  | 'quanghung'
  | 'rhyder'
  | 'duongdomic'
  | 'beat';

export const SINGER_VOICE_OPTIONS: Array<{
  id: SingerVoiceId;
  label: string;
  subtitle: string;
}> = [
  { id: 'congb', label: 'CONGB', subtitle: 'Giọng sáng trẻ trung' },
  { id: 'buitruonglinh', label: 'Bùi Trường Linh', subtitle: 'Giọng trầm ấm tình cảm' },
  { id: 'quanghung', label: 'Quang Hùng MasterD', subtitle: 'Giọng luyến láy bắt tai' },
  { id: 'rhyder', label: 'RHYDER', subtitle: 'Giọng trap/pop cá tính' },
  { id: 'duongdomic', label: 'Dương Domic', subtitle: 'Giọng ballad sáng mượt' },
  { id: 'beat', label: 'Nhạc Beat', subtitle: 'Chỉ nhạc nền không lời' },
];

export interface SpinMusicTrack {
  id: string;
  title: string;
  artists?: string;
  genre: string;
  region: string;
  tier: MusicTier;
  price: number;
  bpm: number;
  description: string;
  lyrics: string[];
  lyricsEn?: string[];
  preset: MusicSynthPreset;
  semitoneShift?: number;
  melodyVariant?: number;
  customNotes?: number[];
  customBass?: number[];
  customChords?: number[][];
  holidayIds?: HolidayId[];
  phonkStyle?: PhonkSubStyle;
  phonkStyleLabel?: string;
  supportedSingers?: SingerVoiceId[];
}

export const STORAGE_KEY_UNLOCKED_VIP_TRACKS = 'max10_unlocked_vip_tracks_v1';
export const STORAGE_KEY_SELECTED_SPIN_TRACK = 'max10_selected_spin_track_v1';
export const STORAGE_KEY_SPIN_LYRICS_LANG = 'max10_spin_lyrics_lang_v1';

// ======================== NHẠC NGÀY LỄ THEO THÁNG (MIỄN PHÍ 100%) ========================

export const HOLIDAY_MUSIC_CATALOG: SpinMusicTrack[] = [
  // ---------- THÁNG 1 / 2: TẾT NGUYÊN ĐÁN ----------
  {
    id: 'holiday-tet-ngay-tet-que-em',
    title: 'Ngày Tết Quê Em (Đón Xuân)',
    artists: 'Nhạc Lễ Hội Tháng 1 · Tết Nguyên Đán',
    genre: 'Nhạc Tết · Rộn Ràng',
    region: 'Việt Nam · Lễ Hội Tháng 1',
    tier: 'free',
    price: 0,
    bpm: 122,
    semitoneShift: 0,
    melodyVariant: 0,
    holidayIds: ['tet'],
    description: 'Giai điệu xuân tươi vui rộn ràng tiếng trống múa lân đón Tết Nguyên Đán.',
    lyrics: [
      'Tết Tết Tết Tết đến rồi, Tết đến trong tim mọi người,',
      'Mừng ngày Tết trên khắp quê tôi, ngàn hoa thơm khoe sắc xinh tươi,',
      'Đàn em thơ khoe áo mới chạy tung tăng vui pháo hoa,',
      'Chúc năm mới an khang thịnh vượng, học thật giỏi đỗ đạt vươn xa.',
    ],
    lyricsEn: [
      'Lunar New Year has arrived bringing bright joy into every beating heart,',
      'Across hometown streets colorful spring blossoms bloom beneath sunny skies,',
      'Children wear crisp new outfits celebrating beneath sparkling festival fireworks,',
      'Wishing peace, prosperity, and brilliant top grades throughout the whole new year.',
    ],
    preset: 'folk',
    customNotes: [
      523.25, 523.25, 659.25, 783.99, 880.0, 783.99, 659.25, 523.25,
      587.33, 659.25, 783.99, 880.0, 1046.5, 880.0, 783.99, 0,
      783.99, 880.0, 1046.5, 880.0, 783.99, 659.25, 587.33, 659.25,
      523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25, 0,
    ],
    customBass: [
      130.81, 0, 196.0, 0, 110.0, 0, 164.81, 0,
      146.83, 0, 196.0, 0, 130.81, 0, 196.0, 0,
      130.81, 0, 110.0, 0, 146.83, 0, 98.0, 0,
      130.81, 0, 98.0, 0, 130.81, 0, 130.81, 0,
    ],
    customChords: [
      [261.63, 329.63, 392.0],
      [220.0, 261.63, 329.63],
      [174.61, 220.0, 261.63],
      [196.0, 246.94, 293.66],
    ],
  },
  {
    id: 'holiday-tet-khuc-giao-thua',
    title: 'Khúc Giao Thừa Lắng Đọng',
    artists: 'Nhạc Lễ Hội Tháng 1 · Chào Xuân Mới',
    genre: 'Nhạc Xuân · Pop Nhẹ Nhàng',
    region: 'Việt Nam · Lễ Hội Tháng 1',
    tier: 'free',
    price: 0,
    bpm: 108,
    semitoneShift: 0,
    melodyVariant: 1,
    holidayIds: ['tet'],
    description: 'Âm thanh lấp lánh mừng thời khắc chuyển giao năm mới bình an.',
    lyrics: [
      'Cùng nâng ly chúc mừng năm mới bình an đến với mọi nhà,',
      'Hoa mai vàng hoa đào thắm nở rộ đón ánh nắng ban mai,',
      'Lì xì đỏ thắm trao tay gửi gắm bao ước mơ rạng ngời,',
      'Bước sang trang mới tự tin tỏa sáng rực rỡ tương lai.',
    ],
    lyricsEn: [
      'Raising warm wishes for peace and happiness across every family home,',
      'Golden apricot and pink peach blossoms welcome radiant morning sunlight,',
      'Crimson lucky envelopes carry bright dreams for the joyful year ahead,',
      'Stepping boldly into a new chapter shining with endless promise.',
    ],
    preset: 'pop',
    customNotes: [
      659.25, 783.99, 880.0, 783.99, 659.25, 587.33, 523.25, 587.33,
      659.25, 783.99, 1046.5, 880.0, 783.99, 659.25, 587.33, 0,
      880.0, 783.99, 659.25, 587.33, 659.25, 783.99, 880.0, 783.99,
      659.25, 587.33, 523.25, 587.33, 659.25, 523.25, 523.25, 0,
    ],
    customBass: [
      130.81, 0, 130.81, 0, 98.0, 0, 98.0, 0,
      110.0, 0, 110.0, 0, 87.31, 0, 87.31, 0,
      130.81, 0, 98.0, 0, 110.0, 0, 87.31, 0,
      87.31, 0, 98.0, 0, 130.81, 0, 130.81, 0,
    ],
    customChords: [
      [261.63, 329.63, 392.0],
      [196.0, 246.94, 293.66],
      [220.0, 261.63, 329.63],
      [174.61, 220.0, 261.63],
    ],
  },

  // ---------- THÁNG 2: VALENTINE 14/2 ----------
  {
    id: 'holiday-1402-valentine-ngot-ngao',
    title: 'Giai Điệu Valentine Ngọt Ngào (14/02)',
    artists: 'Nhạc Lễ Hội Tháng 2 · Lễ Tình Nhân',
    genre: 'Nhạc Lễ 14/2 · Acoustic & Lo-Fi',
    region: 'Quốc Tế · Lễ Hội Tháng 2',
    tier: 'free',
    price: 0,
    bpm: 94,
    semitoneShift: 0,
    melodyVariant: 0,
    holidayIds: ['14_02'],
    description: 'Bản tình ca ngọt ngào ấm áp dành riêng cho ngày Lễ Tình Nhân 14/2.',
    lyrics: [
      'Gió tháng hai khẽ lay cành hoa hồng đỏ thắm giữa chiều nắng êm,',
      'Thanh sô-cô-la ngọt ngào mang theo lời chúc bình yên dịu dàng,',
      'Cảm ơn cuộc đời vì những người bạn luôn sẻ chia từng bước đi,',
      'Ngày Valentine ấm áp lan tỏa yêu thương khắp muôn nơi.',
    ],
    lyricsEn: [
      'February breezes softly sway crimson roses beneath gentle golden sunlight,',
      'Sweet chocolate gifts carry tender wishes of warmth and calm happiness,',
      'Grateful for cherished companions sharing every step along the journey,',
      'Valentine warmth spreads gentle kindness and joy across every heart.',
    ],
    preset: 'lofi',
    customNotes: [
      523.25, 659.25, 783.99, 659.25, 587.33, 523.25, 493.88, 523.25,
      659.25, 783.99, 880.0, 783.99, 659.25, 587.33, 523.25, 0,
      698.46, 659.25, 587.33, 523.25, 493.88, 523.25, 587.33, 659.25,
      587.33, 523.25, 493.88, 440.0, 493.88, 523.25, 523.25, 0,
    ],
    customBass: [
      130.81, 0, 196.0, 0, 110.0, 0, 164.81, 0,
      87.31, 0, 130.81, 0, 98.0, 0, 146.83, 0,
      87.31, 0, 130.81, 0, 110.0, 0, 164.81, 0,
      146.83, 0, 98.0, 0, 130.81, 0, 130.81, 0,
    ],
    customChords: [
      [261.63, 329.63, 392.0, 493.88],
      [220.0, 261.63, 329.63, 392.0],
      [174.61, 220.0, 261.63, 329.63],
      [196.0, 246.94, 293.66, 329.63],
    ],
  },

  // ---------- THÁNG 3: QUỐC TẾ PHỤ NỮ 8/3 ----------
  {
    id: 'holiday-0803-bong-hong-tang-me',
    title: 'Bông Hồng Tháng Ba Tặng Mẹ & Cô (08/03)',
    artists: 'Nhạc Lễ Hội Tháng 3 · Quốc Tế Phụ Nữ',
    genre: 'Nhạc Lễ 8/3 · Piano Tri Ân',
    region: 'Quốc Tế · Lễ Hội Tháng 3',
    tier: 'free',
    price: 0,
    bpm: 96,
    semitoneShift: 0,
    melodyVariant: 1,
    holidayIds: ['08_03'],
    description: 'Tiếng dương cầm dịu dàng tri ân mẹ, cô giáo và phái đẹp nhân ngày 8/3.',
    lyrics: [
      'Tháng ba về ngát hương hoa tươi dâng tặng mẹ kính yêu,',
      'Lời ru êm ái năm xưa chắp cánh cho con khôn lớn từng ngày,',
      'Tri ân cô giáo tận tâm gieo mầm tri thức xanh tươi,',
      'Chúc một nửa thế giới mãi rạng ngời hạnh phúc bình an.',
    ],
    lyricsEn: [
      'March arrives with fragrant bouquets honoring loving mothers everywhere,',
      'Gentle childhood lullabies gave wings helping us grow stronger daily,',
      'Thanking dedicated teachers planting seeds of wisdom bright and green,',
      'Wishing women around the world radiant joy, grace, and lasting peace.',
    ],
    preset: 'classical',
    customNotes: [
      523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25, 440.0,
      493.88, 523.25, 587.33, 659.25, 587.33, 523.25, 493.88, 0,
      659.25, 783.99, 880.0, 783.99, 659.25, 587.33, 523.25, 587.33,
      523.25, 493.88, 440.0, 493.88, 523.25, 440.0, 523.25, 0,
    ],
    customBass: [
      130.81, 0, 196.0, 0, 110.0, 0, 164.81, 0,
      87.31, 0, 130.81, 0, 98.0, 0, 146.83, 0,
      130.81, 0, 110.0, 0, 87.31, 0, 98.0, 0,
      110.0, 0, 98.0, 0, 130.81, 0, 130.81, 0,
    ],
    customChords: [
      [261.63, 329.63, 392.0],
      [220.0, 261.63, 329.63],
      [174.61, 220.0, 261.63],
      [196.0, 246.94, 293.66],
    ],
  },

  // ---------- THÁNG 4 / 5: 30/4 - 1/5 - 19/5 ----------
  {
    id: 'holiday-3004-dat-nuoc-tron-niem-vui',
    title: 'Khúc Ca Thống Nhất & Lao Động (30/4 - 1/5)',
    artists: 'Nhạc Lễ Hội Tháng 4 & 5',
    genre: 'Nhạc Lễ 30/4 · Hào Hùng',
    region: 'Việt Nam · Lễ Hội Tháng 4–5',
    tier: 'free',
    price: 0,
    bpm: 120,
    semitoneShift: 0,
    melodyVariant: 0,
    holidayIds: ['30_04'],
    description: 'Giai điệu hào hùng mừng ngày Giải phóng miền Nam 30/4 và Quốc tế Lao động 1/5.',
    lyrics: [
      'Cờ đỏ sao vàng tung bay rợp trời trong ngày đại thắng vinh quang,',
      'Từ Bắc chí Nam chung một nhịp đập dựng xây đất nước giàu đẹp,',
      'Tự hào truyền thống kiên cường của bao thế hệ cha anh đi trước,',
      'Tuổi trẻ hôm nay ra sức học tập vươn tầm thế giới.',
    ],
    lyricsEn: [
      'Crimson flags with golden stars wave proudly across sunlit skies on Victory Day,',
      'From North to South one united heartbeat builds a brighter thriving homeland,',
      'Honoring the fearless heritage carried forward by generations before us,',
      'Today youth study diligently reaching toward bright global horizons.',
    ],
    preset: 'epic',
    customNotes: [
      523.25, 523.25, 659.25, 783.99, 783.99, 880.0, 783.99, 659.25,
      587.33, 659.25, 783.99, 880.0, 1046.5, 880.0, 783.99, 0,
      1046.5, 880.0, 783.99, 659.25, 783.99, 880.0, 1046.5, 880.0,
      783.99, 659.25, 587.33, 659.25, 523.25, 587.33, 523.25, 0,
    ],
    customBass: [
      130.81, 0, 130.81, 0, 110.0, 0, 110.0, 0,
      87.31, 0, 87.31, 0, 98.0, 0, 98.0, 0,
      130.81, 0, 110.0, 0, 87.31, 0, 98.0, 0,
      87.31, 0, 98.0, 0, 130.81, 0, 130.81, 0,
    ],
    customChords: [
      [261.63, 329.63, 392.0],
      [220.0, 261.63, 329.63],
      [174.61, 220.0, 261.63],
      [196.0, 246.94, 293.66],
    ],
  },

  // ---------- THÁNG 6: QUỐC TẾ THIẾU NHI 1/6 ----------
  {
    id: 'holiday-0106-tet-thieu-nhi',
    title: 'Ngày Hội Thiếu Nhi Rộn Ràng (01/06)',
    artists: 'Nhạc Lễ Hội Tháng 6 · Quốc Tế Thiếu Nhi',
    genre: 'Nhạc Lễ 1/6 · Vui Tươi',
    region: 'Quốc Tế · Lễ Hội Tháng 6',
    tier: 'free',
    price: 0,
    bpm: 124,
    semitoneShift: 0,
    melodyVariant: 2,
    holidayIds: ['01_06'],
    description: 'Giai điệu trong trẻo, tươi vui đón hè sang và Tết Thiếu Nhi 1/6.',
    lyrics: [
      'Nắng hạ rực rỡ ve kêu râm ran đón ngày hội thiếu nhi mùng một tháng sáu,',
      'Bong bóng bay cao rực rỡ sắc màu chở theo tiếng cười giòn tan,',
      'Vui chơi hết mình khám phá tri thức rộng mở khắp năm châu,',
      'Mùa hè rực rỡ cùng những ước mơ tuổi thơ bay cao.',
    ],
    lyricsEn: [
      'Bright summer sunshine and cicadas welcome joyful Childrens Day on June first,',
      'Colorful balloons float skyward carrying bright cheerful laughter everywhere,',
      'Playing happily while discovering wondrous knowledge across five continents,',
      'Radiant summer days lifting youthful dreams soaring high into blue skies.',
    ],
    preset: 'pop',
    customNotes: [
      523.25, 659.25, 783.99, 783.99, 880.0, 783.99, 659.25, 523.25,
      587.33, 659.25, 783.99, 880.0, 783.99, 659.25, 587.33, 0,
      659.25, 783.99, 880.0, 1046.5, 880.0, 783.99, 659.25, 587.33,
      523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25, 0,
    ],
    customBass: [
      130.81, 0, 130.81, 0, 98.0, 0, 98.0, 0,
      110.0, 0, 110.0, 0, 87.31, 0, 87.31, 0,
      130.81, 0, 98.0, 0, 110.0, 0, 87.31, 0,
      146.83, 0, 98.0, 0, 130.81, 0, 130.81, 0,
    ],
    customChords: [
      [261.63, 329.63, 392.0],
      [196.0, 246.94, 293.66],
      [220.0, 261.63, 329.63],
      [174.61, 220.0, 261.63],
    ],
  },

  // ---------- THÁNG 7: TRI ÂN 27/7 ----------
  {
    id: 'holiday-2707-khuc-tri-an',
    title: 'Khúc Tri Ân Tháng Bảy Nghĩa Tình (27/07)',
    artists: 'Nhạc Lễ Hội Tháng 7 · Uống Nước Nhớ Nguồn',
    genre: 'Nhạc Lễ 27/7 · Trầm Lắng Tri Ân',
    region: 'Việt Nam · Lễ Hội Tháng 7',
    tier: 'free',
    price: 0,
    bpm: 84,
    semitoneShift: 0,
    melodyVariant: 0,
    holidayIds: ['27_07'],
    description: 'Giai điệu trang nghiêm, sâu lắng tưởng nhớ và tri ân các anh hùng liệt sĩ 27/7.',
    lyrics: [
      'Tháng bảy về thắp nén hương thơm lòng thành kính tri ân,',
      'Uống nước nhớ nguồn khắc ghi công ơn bao người ngã xuống vì hòa bình,',
      'Quê hương hôm nay rạng ngời xanh tươi trong nắng mới,',
      'Thế hệ trẻ nguyện tiếp bước xứng đáng với trang sử vàng.',
    ],
    lyricsEn: [
      'July arrives lighting fragrant incense in deep gratitude and remembrance,',
      'Remembering the source of peace forged by selfless heroes before our time,',
      'Today our homeland blooms brightly in serene sunshine and lasting freedom,',
      'Young generations vow to carry forward this proud golden legacy.',
    ],
    preset: 'classical',
    customNotes: [
      440.0, 523.25, 659.25, 587.33, 523.25, 493.88, 440.0, 392.0,
      440.0, 523.25, 587.33, 659.25, 587.33, 523.25, 493.88, 0,
      587.33, 659.25, 783.99, 659.25, 587.33, 523.25, 493.88, 440.0,
      493.88, 523.25, 493.88, 440.0, 392.0, 440.0, 440.0, 0,
    ],
    customBass: [
      110.0, 0, 164.81, 0, 87.31, 0, 130.81, 0,
      130.81, 0, 196.0, 0, 98.0, 0, 146.83, 0,
      110.0, 0, 87.31, 0, 130.81, 0, 98.0, 0,
      87.31, 0, 98.0, 0, 110.0, 0, 110.0, 0,
    ],
    customChords: [
      [220.0, 261.63, 329.63],
      [174.61, 220.0, 261.63],
      [261.63, 329.63, 392.0],
      [196.0, 246.94, 293.66],
    ],
  },

  // ---------- THÁNG 8: CÁCH MẠNG THÁNG TÁM 19/8 ----------
  {
    id: 'holiday-1908-khi-the-thang-tam',
    title: 'Khí Thế Tháng Tám Lịch Sử (19/08)',
    artists: 'Nhạc Lễ Hội Tháng 8 · Kỷ Niệm 19/8',
    genre: 'Nhạc Lễ 19/8 · Khí Thế',
    region: 'Việt Nam · Lễ Hội Tháng 8',
    tier: 'free',
    price: 0,
    bpm: 118,
    semitoneShift: 0,
    melodyVariant: 1,
    holidayIds: ['19_08'],
    description: 'Nhịp hành khúc phấn khởi chào mừng Cách mạng Tháng Tám thành công.',
    lyrics: [
      'Mười chín tháng tám rực sáng khí thế mùa thu cách mạng năm xưa,',
      'Triệu con tim cùng hòa chung nhịp bước hướng về tương lai tươi sáng,',
      'Tự hào non sông gấm vóc ngàn năm văn hiến rạng danh,',
      'Vững bước tiến lên chinh phục đỉnh cao tri thức mới.',
    ],
    lyricsEn: [
      'August nineteenth shines with the bold spirit of the historic autumn uprising,',
      'Millions of hearts march together toward a radiant and hopeful future,',
      'Proud of our cherished homeland rich in thousands of years of culture,',
      'Stepping boldly forward to conquer new summits of wisdom.',
    ],
    preset: 'epic',
    customNotes: [
      440.0, 523.25, 659.25, 783.99, 880.0, 783.99, 659.25, 523.25,
      587.33, 659.25, 783.99, 880.0, 1046.5, 880.0, 783.99, 0,
      783.99, 880.0, 1046.5, 880.0, 783.99, 659.25, 587.33, 659.25,
      523.25, 587.33, 659.25, 587.33, 523.25, 440.0, 440.0, 0,
    ],
    customBass: [
      110.0, 0, 110.0, 0, 87.31, 0, 87.31, 0,
      130.81, 0, 130.81, 0, 98.0, 0, 98.0, 0,
      110.0, 0, 87.31, 0, 130.81, 0, 98.0, 0,
      87.31, 0, 98.0, 0, 110.0, 0, 110.0, 0,
    ],
    customChords: [
      [220.0, 261.63, 329.63],
      [174.61, 220.0, 261.63],
      [261.63, 329.63, 392.0],
      [196.0, 246.94, 293.66],
    ],
  },

  // ---------- THÁNG 9: QUỐC KHÁNH 2/9 & TRUNG THU ----------
  {
    id: 'holiday-0209-mung-quoc-khanh',
    title: 'Tự Hào Quốc Khánh Mùa Thu (02/09)',
    artists: 'Nhạc Lễ Hội Tháng 9 · Quốc Khánh 2/9',
    genre: 'Nhạc Lễ 2/9 · Hùng Tráng',
    region: 'Việt Nam · Lễ Hội Tháng 9',
    tier: 'free',
    price: 0,
    bpm: 116,
    semitoneShift: 0,
    melodyVariant: 0,
    holidayIds: ['02_09'],
    description: 'Khúc ca hùng tráng chào mừng ngày Quốc Khánh 2/9 và mùa tựu trường.',
    lyrics: [
      'Nắng vàng Ba Đình rực sáng ngày lễ độc lập mùng hai tháng chín,',
      'Rợp bóng cờ hoa phố phường hân hoan đón chào ngày hội lớn,',
      'Trang sách mới mở ra giữa mùa thu khai trường đầy hứng khởi,',
      'Tự hào Việt Nam vươn mình mạnh mẽ sánh vai năm châu.',
    ],
    lyricsEn: [
      'Golden sunshine over Ba Dinh Square celebrates Independence Day on September second,',
      'Streets bloom with crimson banners and joyful crowds celebrating the grand national holiday,',
      'Fresh school notebooks open amidst crisp autumn breezes full of bright excitement,',
      'Proudly watching Vietnam rise tall alongside nations across the globe.',
    ],
    preset: 'epic',
    customNotes: [
      523.25, 659.25, 783.99, 1046.5, 880.0, 783.99, 659.25, 783.99,
      880.0, 987.77, 1046.5, 880.0, 783.99, 659.25, 587.33, 0,
      783.99, 880.0, 1046.5, 880.0, 783.99, 659.25, 587.33, 659.25,
      783.99, 659.25, 587.33, 523.25, 587.33, 523.25, 523.25, 0,
    ],
    customBass: [
      130.81, 0, 130.81, 0, 110.0, 0, 110.0, 0,
      87.31, 0, 87.31, 0, 98.0, 0, 98.0, 0,
      130.81, 0, 110.0, 0, 87.31, 0, 98.0, 0,
      87.31, 0, 98.0, 0, 130.81, 0, 130.81, 0,
    ],
    customChords: [
      [261.63, 329.63, 392.0],
      [220.0, 261.63, 329.63],
      [174.61, 220.0, 261.63],
      [196.0, 246.94, 293.66],
    ],
  },
  {
    id: 'holiday-trung-thu-chiec-den-ong-sao',
    title: 'Chiếc Đèn Ông Sao (Tết Trung Thu)',
    artists: 'Nhạc Lễ Hội Trung Thu · Rằm Tháng 8',
    genre: 'Nhạc Trung Thu · Dân Gian Rộn Ràng',
    region: 'Việt Nam · Lễ Hội Trung Thu',
    tier: 'free',
    price: 0,
    bpm: 118,
    semitoneShift: 0,
    melodyVariant: 0,
    holidayIds: ['trung_thu'],
    description: 'Giai điệu Chiếc Đèn Ông Sao và tiếng trống tùng dinh rước đèn phá cỗ đêm trăng tròn.',
    lyrics: [
      'Chiếc đèn ông sao sao năm cánh tươi màu, cán đây rất dài cán cao qua đầu,',
      'Em cầm đèn sao em hát vang vang, đèn sao tươi màu của đêm rằm liên hoan,',
      'Tùng dinh dinh cắc tùng dinh dinh, ánh sao vui chiếu sáng nơi nơi,',
      'Đón chị Hằng Nga cùng chú Cuội vui hội trăng rằm sum vầy.',
    ],
    lyricsEn: [
      'Bright five-pointed star lantern glowing richly upon a tall bamboo handle,',
      'Holding our glowing lanterns singing joyfully beneath the bright full harvest moon,',
      'Festive drums echo through evening alleys spreading lantern light everywhere,',
      'Welcoming the Moon Lady and gathering together for sweet Mid-Autumn treats.',
    ],
    preset: 'folk',
    customNotes: [
      523.25, 523.25, 659.25, 783.99, 783.99, 880.0, 783.99, 659.25,
      587.33, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25, 0,
      783.99, 783.99, 880.0, 1046.5, 880.0, 783.99, 659.25, 587.33,
      523.25, 659.25, 783.99, 659.25, 587.33, 523.25, 523.25, 0,
    ],
    customBass: [
      130.81, 0, 196.0, 0, 110.0, 0, 164.81, 0,
      146.83, 0, 196.0, 0, 130.81, 0, 196.0, 0,
      130.81, 0, 110.0, 0, 146.83, 0, 98.0, 0,
      130.81, 0, 98.0, 0, 130.81, 0, 130.81, 0,
    ],
    customChords: [
      [261.63, 329.63, 392.0],
      [220.0, 261.63, 329.63],
      [174.61, 220.0, 261.63],
      [196.0, 246.94, 293.66],
    ],
  },

  // ---------- THÁNG 10: 20/10 & HALLOWEEN ----------
  {
    id: 'holiday-2010-phu-nu-viet-nam',
    title: 'Đóa Hoa Tháng Mười (20/10)',
    artists: 'Nhạc Lễ Hội Tháng 10 · Phụ Nữ Việt Nam',
    genre: 'Nhạc Lễ 20/10 · Nhẹ Nhàng',
    region: 'Việt Nam · Lễ Hội Tháng 10',
    tier: 'free',
    price: 0,
    bpm: 98,
    semitoneShift: 0,
    melodyVariant: 1,
    holidayIds: ['20_10'],
    description: 'Bản nhạc dịu êm tôn vinh nét đẹp và sự hy sinh của phụ nữ Việt Nam 20/10.',
    lyrics: [
      'Nắng thu tháng mười dịu nhẹ tô hồng đóa hoa tươi thắm tặng mẹ và bà,',
      'Cảm ơn đôi bàn tay tảo tần giữ ngọn lửa ấm áp trong mỗi gia đình,',
      'Chúc các cô giáo và bạn nữ luôn tự tin tỏa sáng rạng ngời,',
      'Hai mươi tháng mười ngập tràn yêu thương và nụ cười hạnh phúc.',
    ],
    lyricsEn: [
      'Gentle October sunshine tints blooming roses gifted to mothers and grandmothers,',
      'Thanking caring hands keeping warmth glowing inside every loving home,',
      'Wishing teachers and girls timeless confidence, grace, and bright joy,',
      'October twentieth overflows with heartfelt appreciation and warm smiles.',
    ],
    preset: 'pop',
    customNotes: [
      440.0, 523.25, 659.25, 587.33, 523.25, 440.0, 392.0, 440.0,
      523.25, 659.25, 783.99, 659.25, 587.33, 523.25, 493.88, 0,
      659.25, 783.99, 880.0, 783.99, 659.25, 587.33, 523.25, 587.33,
      523.25, 493.88, 440.0, 493.88, 523.25, 440.0, 440.0, 0,
    ],
    customBass: [
      110.0, 0, 164.81, 0, 87.31, 0, 130.81, 0,
      130.81, 0, 196.0, 0, 98.0, 0, 146.83, 0,
      110.0, 0, 87.31, 0, 130.81, 0, 98.0, 0,
      87.31, 0, 98.0, 0, 110.0, 0, 110.0, 0,
    ],
    customChords: [
      [220.0, 261.63, 329.63],
      [174.61, 220.0, 261.63],
      [261.63, 329.63, 392.0],
      [196.0, 246.94, 293.66],
    ],
  },
  {
    id: 'holiday-halloween-dem-hoi-bi-ngo',
    title: 'Đêm Hội Bí Ngô Halloween (31/10)',
    artists: 'Nhạc Lễ Hội Tháng 10 · Halloween',
    genre: 'Nhạc Halloween · Synth Huyền Bí',
    region: 'Quốc Tế · Lễ Hội Tháng 10',
    tier: 'free',
    price: 0,
    bpm: 124,
    semitoneShift: 0,
    melodyVariant: 2,
    holidayIds: ['halloween'],
    description: 'Giai điệu bí ẩn tinh nghịch phong cách Halloween với đèn lồng bí ngô và lễ hội hóa trang.',
    lyrics: [
      'Đèn bí ngô bập bùng sáng rực trong đêm hội hóa trang cuối tháng mười,',
      'Trick or Treat gõ cửa nhận kẹo ngọt và bất ngờ thú vị khắp phố phường,',
      'Tiếng đàn synth huyền bí vang lên đầy phấn khích giữa màn sương đêm,',
      'Chúc đêm Halloween thật vui nhộn với thật nhiều điểm thưởng may mắn.',
    ],
    lyricsEn: [
      'Jack-o-lantern pumpkins flicker brightly across late-October costume night,',
      'Trick or Treat echoes cheerfully along lively streets collecting sweet candies,',
      'Mysterious synth arpeggios sparkle playfully beneath glowing autumn moonlight,',
      'Wishing a thrilling Halloween night filled with lucky points and fun surprises.',
    ],
    preset: 'synthwave',
    customNotes: [
      440.0, 659.25, 622.25, 659.25, 440.0, 659.25, 622.25, 659.25,
      587.33, 783.99, 739.99, 783.99, 523.25, 659.25, 587.33, 0,
      440.0, 523.25, 659.25, 880.0, 830.61, 659.25, 587.33, 523.25,
      493.88, 587.33, 659.25, 587.33, 523.25, 493.88, 440.0, 0,
    ],
    customBass: [
      110.0, 110.0, 110.0, 110.0, 98.0, 98.0, 98.0, 98.0,
      87.31, 87.31, 87.31, 87.31, 82.41, 82.41, 82.41, 82.41,
      110.0, 110.0, 87.31, 87.31, 130.81, 130.81, 82.41, 82.41,
      98.0, 98.0, 82.41, 82.41, 110.0, 110.0, 110.0, 0,
    ],
    customChords: [
      [220.0, 261.63, 329.63],
      [196.0, 246.94, 293.66],
      [174.61, 220.0, 261.63],
      [164.81, 207.65, 246.94],
    ],
  },

  // ---------- THÁNG 11: NGÀY NHÀ GIÁO VIỆT NAM 20/11 ----------
  {
    id: 'holiday-2011-bui-phan-nguoi-thay',
    title: 'Bụi Phấn & Tri Ân Thầy Cô (20/11)',
    artists: 'Nhạc Lễ Hội Tháng 11 · Nhà Giáo Việt Nam',
    genre: 'Nhạc Lễ 20/11 · Sâu Lắng Tri Ân',
    region: 'Việt Nam · Lễ Hội Tháng 11',
    tier: 'free',
    price: 0,
    bpm: 88,
    semitoneShift: 0,
    melodyVariant: 0,
    holidayIds: ['20_11'],
    description: 'Giai điệu Bụi Phấn lắng đọng tri ân thầy cô nhân ngày Nhà giáo Việt Nam 20/11.',
    lyrics: [
      'Khi thầy viết bảng bụi phấn rơi rơi, có hạt bụi nào rơi trên bục giảng,',
      'Có hạt bụi nào vương trên tóc thầy, em yêu phút giây này thầy ơi,',
      'Con đò tri thức lặng lẽ đưa bao thế hệ học trò cập bến ước mơ,',
      'Kính chúc thầy cô luôn mạnh khỏe, hạnh phúc và tràn đầy nhiệt huyết.',
    ],
    lyricsEn: [
      'White chalk dust drifts softly down beside the blackboard on warm November mornings,',
      'Silver strands tell quiet stories of endless patience guiding every student forward,',
      'Steadfast ferries of knowledge carry generations safely toward bright shores of dreams,',
      'Wishing our beloved teachers lasting health, joy, and bright inspiration forever.',
    ],
    preset: 'classical',
    customNotes: [
      392.0, 523.25, 523.25, 587.33, 659.25, 587.33, 523.25, 440.0,
      392.0, 440.0, 523.25, 659.25, 587.33, 523.25, 493.88, 0,
      659.25, 783.99, 880.0, 783.99, 659.25, 587.33, 523.25, 440.0,
      392.0, 493.88, 587.33, 523.25, 493.88, 523.25, 523.25, 0,
    ],
    customBass: [
      130.81, 0, 196.0, 0, 110.0, 0, 164.81, 0,
      87.31, 0, 130.81, 0, 98.0, 0, 146.83, 0,
      130.81, 0, 110.0, 0, 87.31, 0, 98.0, 0,
      146.83, 0, 98.0, 0, 130.81, 0, 130.81, 0,
    ],
    customChords: [
      [261.63, 329.63, 392.0],
      [220.0, 261.63, 329.63],
      [174.61, 220.0, 261.63],
      [196.0, 246.94, 293.66],
    ],
  },

  // ---------- THÁNG 12: GIÁNG SINH / NOEL ----------
  {
    id: 'holiday-noel-jingle-bells',
    title: 'Jingle Bells — Tiếng Chuông Đêm Noel',
    artists: 'Nhạc Lễ Hội Tháng 12 · Giáng Sinh / Noel',
    genre: 'Nhạc Noel · Chuông Vàng Rộn Ràng',
    region: 'Quốc Tế · Lễ Hội Tháng 12',
    tier: 'free',
    price: 0,
    bpm: 126,
    semitoneShift: 0,
    melodyVariant: 0,
    holidayIds: ['noel'],
    description: 'Giai điệu Jingle Bells kinh điển rộn ràng tiếng chuông tuần lộc đón Giáng Sinh tháng 12.',
    lyrics: [
      'Jingle bells, jingle bells, jingle all the way — tiếng chuông ngân vang đêm Noel an lành,',
      'Xe trượt tuyết lướt qua ánh đèn lung linh bên cây thông rực rỡ sắc màu,',
      'Oh what fun it is to ride — hòa chung niềm vui đón quà Giáng Sinh tháng mười hai,',
      'Chúc mùa đông ấm áp, bình an và thật nhiều may mắn rực sáng.',
    ],
    lyricsEn: [
      'Jingle bells, jingle bells, jingle all the way across sparkling snow tonight,',
      'Oh what fun it is to ride beneath bright glowing Christmas tree lights,',
      'Golden sleigh bells chime cheerfully welcoming warm December holiday joy,',
      'Wishing peace, happiness, and bright winter magic to everyone.',
    ],
    preset: 'pop',
    customNotes: [
      659.25, 659.25, 659.25, 0, 659.25, 659.25, 659.25, 0,
      659.25, 783.99, 523.25, 587.33, 659.25, 0, 0, 0,
      698.46, 698.46, 698.46, 698.46, 698.46, 659.25, 659.25, 659.25,
      659.25, 587.33, 587.33, 659.25, 587.33, 0, 783.99, 0,
    ],
    customBass: [
      130.81, 0, 196.0, 0, 130.81, 0, 196.0, 0,
      130.81, 0, 110.0, 0, 130.81, 0, 196.0, 0,
      174.61, 0, 174.61, 0, 130.81, 0, 130.81, 0,
      146.83, 0, 146.83, 0, 196.0, 0, 196.0, 0,
    ],
    customChords: [
      [261.63, 329.63, 392.0],
      [261.63, 329.63, 392.0],
      [174.61, 220.0, 261.63],
      [196.0, 246.94, 293.66],
    ],
  },
  {
    id: 'holiday-noel-merry-christmas',
    title: 'We Wish You A Merry Christmas — Mừng Giáng Sinh',
    artists: 'Nhạc Lễ Hội Tháng 12 · Giáng Sinh / Noel',
    genre: 'Nhạc Noel · Hợp Xướng Vui Tươi',
    region: 'Quốc Tế · Lễ Hội Tháng 12',
    tier: 'free',
    price: 0,
    bpm: 118,
    semitoneShift: 0,
    melodyVariant: 1,
    holidayIds: ['noel'],
    description: 'Bản chúc mừng Giáng Sinh và Năm Mới rộn ràng chuẩn bị bước vào kỳ nghỉ cuối năm.',
    lyrics: [
      'We wish you a Merry Christmas — chúc mùa Giáng Sinh tràn ngập tiếng cười ấm áp,',
      'Tuyết trắng nhẹ rơi bên ô cửa sổ sáng ánh nến lung linh huyền diệu,',
      'Good tidings we bring to you and your kin — gửi lời chúc bình an tới mọi nhà,',
      'We wish you a Merry Christmas and a Happy New Year sắp sang.',
    ],
    lyricsEn: [
      'We wish you a Merry Christmas filled with laughter and warm festive cheer,',
      'Gentle snowflakes shimmer outside bright candlelit holiday windows,',
      'Good tidings we bring to you and your loved ones near and far,',
      'We wish you a Merry Christmas and a bright Happy New Year ahead.',
    ],
    preset: 'pop',
    customNotes: [
      587.33, 783.99, 783.99, 880.0, 783.99, 739.99, 659.25, 659.25,
      659.25, 880.0, 880.0, 987.77, 880.0, 783.99, 739.99, 587.33,
      587.33, 987.77, 987.77, 1046.5, 987.77, 880.0, 783.99, 659.25,
      587.33, 587.33, 659.25, 880.0, 739.99, 783.99, 783.99, 0,
    ],
    customBass: [
      196.0, 0, 196.0, 0, 130.81, 0, 130.81, 0,
      110.0, 0, 146.83, 0, 196.0, 0, 146.83, 0,
      196.0, 0, 164.81, 0, 130.81, 0, 110.0, 0,
      146.83, 0, 146.83, 0, 196.0, 0, 196.0, 0,
    ],
    customChords: [
      [196.0, 246.94, 293.66],
      [261.63, 329.63, 392.0],
      [220.0, 261.63, 329.63],
      [293.66, 369.99, 440.0],
    ],
  },
  {
    id: 'holiday-noel-silent-night',
    title: 'Silent Night (Đêm Thánh Vô Cùng)',
    artists: 'Nhạc Lễ Hội Tháng 12 · Đêm Giáng Sinh',
    genre: 'Nhạc Noel · Dương Cầm Êm Dịu',
    region: 'Quốc Tế · Lễ Hội Tháng 12',
    tier: 'free',
    price: 0,
    bpm: 84,
    semitoneShift: 0,
    melodyVariant: 2,
    holidayIds: ['noel'],
    description: 'Bản dương cầm Silent Night êm dịu sâu lắng cho đêm Giáng Sinh an bình.',
    lyrics: [
      'Đêm thánh vô cùng, giây phút tưng bừng, đất với trời se chữ đồng,',
      'Ánh sao đêm đông tỏa sáng dịu êm khắp muôn phương yên bình,',
      'Bên lò sưởi hồng khẽ ngân nga khúc hát an lành đêm Giáng Sinh,',
      'Silent night, holy night — all is calm, all is bright.',
    ],
    lyricsEn: [
      'Silent night, holy night — all is calm, all is bright across the winter sky,',
      'Soft starlight glows peacefully above quiet rooftops blanketed in snow,',
      'Gentle piano harmonies echo serene warmth inside every peaceful home,',
      'Sleep in heavenly peace wrapped in bright December grace.',
    ],
    preset: 'classical',
    customNotes: [
      392.0, 440.0, 392.0, 329.63, 0, 392.0, 440.0, 392.0,
      329.63, 0, 587.33, 587.33, 493.88, 0, 523.25, 523.25,
      392.0, 0, 440.0, 440.0, 523.25, 493.88, 440.0, 392.0,
      440.0, 392.0, 329.63, 0, 587.33, 493.88, 523.25, 0,
    ],
    customBass: [
      130.81, 0, 196.0, 0, 130.81, 0, 196.0, 0,
      130.81, 0, 196.0, 0, 196.0, 0, 130.81, 0,
      130.81, 0, 174.61, 0, 174.61, 0, 130.81, 0,
      130.81, 0, 196.0, 0, 196.0, 0, 130.81, 0,
    ],
    customChords: [
      [261.63, 329.63, 392.0],
      [261.63, 329.63, 392.0],
      [196.0, 246.94, 293.66],
      [174.61, 220.0, 261.63],
    ],
  },
  {
    id: 'holiday-noel-deck-the-halls',
    title: 'Deck The Halls — Trang Hoàng Cây Thông Noel',
    artists: 'Nhạc Lễ Hội Tháng 12 · Giáng Sinh / Noel',
    genre: 'Nhạc Noel · Sôi Động',
    region: 'Quốc Tế · Lễ Hội Tháng 12',
    tier: 'free',
    price: 0,
    bpm: 128,
    semitoneShift: 0,
    melodyVariant: 3,
    holidayIds: ['noel'],
    description: 'Khúc nhạc Deck The Halls rộn rã trang trí cây thông và mở quà Noel tháng 12.',
    lyrics: [
      'Deck the halls with boughs of holly — fa la la la la, la la la la,',
      'Treo những chiếc tất đỏ bên cây thông lấp lánh ánh sao vàng rực rỡ,',
      'Tis the season to be jolly — cùng hát vang đón mùa lễ hội cuối năm,',
      'Hòa nhịp chuông Giáng Sinh rộn ràng đón niềm vui ngập tràn.',
    ],
    lyricsEn: [
      'Deck the halls with boughs of holly — fa la la la la, la la la la,',
      'Hang bright red stockings beside glowing golden starlight on the pine tree,',
      'Tis the season to be jolly singing cheerful carols around warm winter lights,',
      'Dance along crisp holiday chimes celebrating bright festive joy.',
    ],
    preset: 'pop',
    customNotes: [
      783.99, 698.46, 659.25, 587.33, 523.25, 587.33, 659.25, 523.25,
      587.33, 659.25, 698.46, 587.33, 659.25, 587.33, 523.25, 0,
      783.99, 698.46, 659.25, 587.33, 523.25, 587.33, 659.25, 523.25,
      587.33, 659.25, 698.46, 587.33, 659.25, 587.33, 523.25, 0,
    ],
    customBass: [
      130.81, 0, 196.0, 0, 130.81, 0, 196.0, 0,
      174.61, 0, 196.0, 0, 130.81, 0, 130.81, 0,
      130.81, 0, 196.0, 0, 110.0, 0, 174.61, 0,
      146.83, 0, 196.0, 0, 130.81, 0, 130.81, 0,
    ],
    customChords: [
      [261.63, 329.63, 392.0],
      [174.61, 220.0, 261.63],
      [196.0, 246.94, 293.66],
      [261.63, 329.63, 392.0],
    ],
  },
];

// ======================== KHO NHẠC PHONK (KHI THÁNG KHÔNG CÓ NGÀY LỄ) ========================

export const PHONK_FALLBACK_CATALOG: SpinMusicTrack[] = [
  {
    id: 'phonk-aura-cosmic-drift',
    title: 'Phonk Aura — Cosmic Drift',
    artists: 'Max10 Sound · Phonk Aura',
    genre: 'Phonk Aura · Atmospheric Drift',
    region: 'Phonk Aura · Tháng không ngày lễ',
    tier: 'free',
    price: 0,
    bpm: 134,
    semitoneShift: 0,
    melodyVariant: 0,
    phonkStyle: 'aura',
    phonkStyleLabel: 'Phonk Aura',
    description: 'Phonk Aura huyền ảo kết hợp lớp pad không gian rộng, cowbell sắc nét và bass 808 bùng nổ.',
    lyrics: [
      'Bật chế độ Phonk Aura — hào quang tập trung cực đại bứt phá mọi giới hạn,',
      'Cowbell vang dội hòa cùng tầng bass trầm sâu giữ nhịp siêu ổn định,',
      'Vượt qua từng thử thách khó với phong thái điềm tĩnh và quyết đoán,',
      'Cosmic Drift tăng tốc ghi điểm liên tiếp không ngừng nghỉ.',
    ],
    lyricsEn: [
      'Activate Phonk Aura — radiant focus tearing smoothly past every single limit,',
      'Resonant Memphis cowbells weave through deep 808 pads keeping locked momentum,',
      'Stay razor sharp and unstoppable gliding right through tough challenges,',
      'Cosmic Drift accelerates your streak straight into overdrive.',
    ],
    preset: 'phonk',
    customNotes: [
      440.0, 0, 523.25, 659.25, 440.0, 0, 587.33, 523.25,
      440.0, 0, 698.46, 659.25, 587.33, 523.25, 493.88, 0,
      440.0, 523.25, 659.25, 783.99, 659.25, 587.33, 523.25, 440.0,
      587.33, 659.25, 587.33, 523.25, 493.88, 440.0, 440.0, 0,
    ],
    customBass: [
      55.0, 0, 55.0, 0, 43.65, 0, 43.65, 0,
      65.41, 0, 65.41, 0, 49.0, 0, 49.0, 0,
      55.0, 0, 43.65, 0, 65.41, 0, 49.0, 0,
      43.65, 0, 49.0, 0, 55.0, 0, 55.0, 0,
    ],
    customChords: [
      [220.0, 261.63, 329.63],
      [174.61, 220.0, 261.63],
      [261.63, 329.63, 392.0],
      [196.0, 246.94, 293.66],
    ],
  },
  {
    id: 'phonk-aura-celestial-overdrive',
    title: 'Phonk Aura — Celestial Overdrive',
    artists: 'Max10 Sound · Phonk Aura',
    genre: 'Phonk Aura · Ethereal Hard Bass',
    region: 'Phonk Aura · Tháng không ngày lễ',
    tier: 'free',
    price: 0,
    bpm: 138,
    semitoneShift: 0,
    melodyVariant: 1,
    phonkStyle: 'aura',
    phonkStyleLabel: 'Phonk Aura',
    description: 'Bản Phonk Aura tốc độ cao 138 BPM mang âm hưởng synth huyền bí đầy năng lượng.',
    lyrics: [
      'Ánh sáng tím huyền ảo bừng lên theo từng cú đánh 808 uy lực,',
      'Giai điệu Phonk Aura dẫn lối giúp đầu óc tỉnh táo và bứt tốc,',
      'Không gì cản nổi bước chân của người kiên trì rèn luyện mỗi ngày,',
      'Celestial Overdrive tỏa sáng hào quang chiến thắng đỉnh cao.',
    ],
    lyricsEn: [
      'Violet aura glows brightly across thunderous sub-bass drops tonight,',
      'Hypnotic Phonk Aura rhythms lock in fearless energy and sharp precision,',
      'Nothing slows down champions sharpening mastery every single day,',
      'Celestial Overdrive radiates pure victorious energy at peak speed.',
    ],
    preset: 'phonk',
    customNotes: [
      659.25, 0, 659.25, 783.99, 659.25, 0, 987.77, 880.0,
      783.99, 0, 659.25, 587.33, 659.25, 783.99, 659.25, 0,
      659.25, 783.99, 987.77, 880.0, 783.99, 659.25, 587.33, 659.25,
      783.99, 659.25, 587.33, 493.88, 587.33, 659.25, 659.25, 0,
    ],
    customBass: [
      82.41, 0, 82.41, 0, 65.41, 0, 65.41, 0,
      73.42, 0, 73.42, 0, 61.74, 0, 82.41, 0,
      82.41, 0, 65.41, 0, 73.42, 0, 61.74, 0,
      65.41, 0, 61.74, 0, 82.41, 0, 82.41, 0,
    ],
    customChords: [
      [164.81, 196.0, 246.94],
      [261.63, 329.63, 392.0],
      [293.66, 349.23, 440.0],
      [246.94, 293.66, 369.99],
    ],
  },
  {
    id: 'phonk-brasil-montagem-batidao',
    title: 'Phonk Brasil — Montagem Batidão',
    artists: 'Max10 Sound · Phonk Brasil',
    genre: 'Phonk Brasil · Brazilian Funk Phonk',
    region: 'Brazil · Tháng không ngày lễ',
    tier: 'free',
    price: 0,
    bpm: 132,
    semitoneShift: 0,
    melodyVariant: 2,
    phonkStyle: 'brasil',
    phonkStyleLabel: 'Phonk Brasil',
    description: 'Nhịp Brazilian Phonk (Montagem) giật gân đặc trưng vùng Rio kết hợp trống Baile Funk và cowbell.',
    lyrics: [
      'Nhịp trống Baile Funk kết hợp Phonk Brasil bùng cháy không khí Nam Mỹ,',
      'Bass Montagem đập dồn dập từng nhịp 3-3-2 khuấy động năng lượng tức thì,',
      'Cowbell kim loại giòn tan gõ liên hoàn đẩy tốc độ lên cực đỉnh,',
      'Quẩy hết mình cùng tinh thần lễ hội Rio de Janeiro bất tận.',
    ],
    lyricsEn: [
      'Syncopated Baile Funk drums collide with raw Brazilian Phonk heat,',
      'Heavy Montagem basslines bounce relentlessly with electric South American punch,',
      'Crisp metallic cowbells cut straight through driving festival percussion,',
      'Unleash pure Rio Carnival adrenaline straight to the leaderboard.',
    ],
    preset: 'phonk',
    customNotes: [
      587.33, 587.33, 0, 698.46, 587.33, 0, 880.0, 783.99,
      587.33, 587.33, 0, 698.46, 659.25, 587.33, 523.25, 0,
      587.33, 698.46, 880.0, 0, 932.33, 880.0, 698.46, 587.33,
      698.46, 659.25, 587.33, 523.25, 587.33, 0, 587.33, 0,
    ],
    customBass: [
      73.42, 0, 0, 73.42, 0, 0, 73.42, 0,
      58.27, 0, 0, 58.27, 0, 0, 65.41, 0,
      73.42, 0, 0, 58.27, 0, 0, 65.41, 0,
      58.27, 0, 65.41, 0, 73.42, 0, 73.42, 0,
    ],
    customChords: [
      [293.66, 349.23, 440.0],
      [233.08, 293.66, 349.23],
      [261.63, 329.63, 392.0],
      [220.0, 277.18, 329.63],
    ],
  },
  {
    id: 'phonk-brasil-automotivo-rio',
    title: 'Phonk Brasil — Automotivo Rio',
    artists: 'Max10 Sound · Phonk Brasil',
    genre: 'Phonk Brasil · Automotivo Hard',
    region: 'Brazil · Tháng không ngày lễ',
    tier: 'free',
    price: 0,
    bpm: 136,
    semitoneShift: 0,
    melodyVariant: 3,
    phonkStyle: 'brasil',
    phonkStyleLabel: 'Phonk Brasil',
    description: 'Bản Brazilian Phonk Automotivo cực căng với sub-bass nặng và tiết tấu nhịp đôi rực lửa.',
    lyrics: [
      'Automotivo Rio vang lên mạnh mẽ với dải bass sâu rung chuyển màn đêm,',
      'Nhịp Phonk Brasil dứt khoát từng cú drop nạp đầy sức mạnh bứt phá,',
      'Từng nốt cowbell sắc lẹm giữ sự tập trung ở mức tối đa,',
      'Tiến thẳng về đích với phong độ nhà vô địch sân cỏ Brazil.',
    ],
    lyricsEn: [
      'Automotivo Rio shakes the midnight floor with thunderous Brazilian sub-bass,',
      'Razor-sharp Phonk Brasil drops supercharge unstoppable momentum,',
      'Punchy metallic rhythms lock focus tight on every single target,',
      'Sprint to victory fueled by fierce Brazilian champion spirit.',
    ],
    preset: 'phonk',
    customNotes: [
      698.46, 0, 698.46, 830.61, 698.46, 659.25, 587.33, 0,
      698.46, 830.61, 1046.5, 830.61, 783.99, 698.46, 659.25, 0,
      783.99, 830.61, 1046.5, 0, 830.61, 783.99, 698.46, 659.25,
      698.46, 659.25, 587.33, 523.25, 659.25, 698.46, 698.46, 0,
    ],
    customBass: [
      87.31, 0, 0, 87.31, 0, 0, 77.78, 0,
      65.41, 0, 0, 65.41, 0, 0, 82.41, 0,
      87.31, 0, 0, 77.78, 0, 0, 65.41, 0,
      77.78, 0, 82.41, 0, 87.31, 0, 87.31, 0,
    ],
    customChords: [
      [174.61, 207.65, 261.63],
      [261.63, 311.13, 392.0],
      [233.08, 277.18, 349.23],
      [196.0, 246.94, 293.66],
    ],
  },
  {
    id: 'phonk-vietnam-saigon-drift',
    title: 'Phonk Vietnam — Sài Gòn Đêm Tốc Độ',
    artists: 'Max10 Sound · Phonk Việt Nam',
    genre: 'Phonk Vietnam · Vina-Phonk Drift',
    region: 'Việt Nam · Tháng không ngày lễ',
    tier: 'free',
    price: 0,
    bpm: 135,
    semitoneShift: 0,
    melodyVariant: 0,
    phonkStyle: 'vietnam',
    phonkStyleLabel: 'Phonk Vietnam',
    description: 'Phonk Việt Nam kết hợp âm hưởng ngũ cung Việt sắc bén cùng trống 808 và cowbell siêu cuốn.',
    lyrics: [
      'Phố đêm Sài Gòn rực ánh đèn hòa vào nhịp Phonk Vietnam đầy khí chất,',
      'Âm hưởng ngũ cung Việt kết hợp tiếng cowbell và bass 808 cực cháy,',
      'Bản lĩnh học sinh Việt Nam tự tin bứt phá mọi bảng xếp hạng,',
      'Tăng tốc hết cỡ chinh phục đỉnh cao tri thức cùng Max10.',
    ],
    lyricsEn: [
      'Neon Saigon midnight streets ignite with bold Phonk Vietnam energy,',
      'Vietnamese pentatonic melodies fuse seamlessly with blazing 808s and cowbells,',
      'Fearless Vietnamese scholars surge swiftly toward the top of every rank,',
      'Full throttle ahead claiming glorious mastery at maximum speed.',
    ],
    preset: 'phonk',
    customNotes: [
      523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25, 0,
      659.25, 783.99, 880.0, 783.99, 659.25, 587.33, 523.25, 440.0,
      587.33, 659.25, 783.99, 880.0, 1046.5, 880.0, 783.99, 659.25,
      587.33, 523.25, 440.0, 523.25, 659.25, 587.33, 523.25, 0,
    ],
    customBass: [
      65.41, 0, 65.41, 0, 55.0, 0, 55.0, 0,
      73.42, 0, 73.42, 0, 49.0, 0, 49.0, 0,
      65.41, 0, 55.0, 0, 73.42, 0, 49.0, 0,
      55.0, 0, 49.0, 0, 65.41, 0, 65.41, 0,
    ],
    customChords: [
      [261.63, 329.63, 392.0],
      [220.0, 261.63, 329.63],
      [146.83, 174.61, 220.0],
      [196.0, 246.94, 293.66],
    ],
  },
  {
    id: 'phonk-vietnam-hao-khi-lac-hong',
    title: 'Phonk Vietnam — Hào Khí Phonk Việt',
    artists: 'Max10 Sound · Phonk Việt Nam',
    genre: 'Phonk Vietnam · Ngũ Cung Hard Phonk',
    region: 'Việt Nam · Tháng không ngày lễ',
    tier: 'free',
    price: 0,
    bpm: 140,
    semitoneShift: 0,
    melodyVariant: 2,
    phonkStyle: 'vietnam',
    phonkStyleLabel: 'Phonk Vietnam',
    description: 'Bản Phonk Việt Nam 140 BPM hào khí ngút trời với giai điệu dân tộc biến tấu cực ngầu.',
    lyrics: [
      'Hào khí Lạc Hồng vang dội trên nền beat Phonk Vietnam hiện đại,',
      'Từng nốt đàn tranh hóa thân thành tiếng cowbell sắc lẹm đầy uy lực,',
      'Vững tâm bền chí vượt sóng lớn đưa ước mơ Việt bay cao,',
      'Bùng nổ hết mình trên đường đua chinh phục đỉnh vinh quang.',
    ],
    lyricsEn: [
      'Heroic Vietnamese heritage resounds powerfully over modern Phonk Vietnam beats,',
      'Traditional pentatonic motifs transform into fierce, driving cowbell hooks,',
      'Unshakable determination conquers giant waves lifting bright dreams skyward,',
      'Explode into top gear seizing ultimate honor on the grand scoreboard.',
    ],
    preset: 'phonk',
    customNotes: [
      587.33, 0, 659.25, 783.99, 880.0, 783.99, 659.25, 587.33,
      440.0, 587.33, 659.25, 783.99, 880.0, 1046.5, 880.0, 0,
      1046.5, 880.0, 783.99, 659.25, 783.99, 880.0, 783.99, 659.25,
      587.33, 523.25, 440.0, 523.25, 587.33, 659.25, 587.33, 0,
    ],
    customBass: [
      73.42, 0, 73.42, 0, 55.0, 0, 55.0, 0,
      65.41, 0, 65.41, 0, 49.0, 0, 49.0, 0,
      73.42, 0, 55.0, 0, 65.41, 0, 49.0, 0,
      55.0, 0, 49.0, 0, 73.42, 0, 73.42, 0,
    ],
    customChords: [
      [293.66, 349.23, 440.0],
      [220.0, 261.63, 329.63],
      [261.63, 329.63, 392.0],
      [196.0, 246.94, 293.66],
    ],
  },
];

// ======================== NHẠC SAY HI, PHONK & LOFI CHILL (WEB AUDIO OFFLINE 100%) ========================

export const FEATURED_CUSTOM_TRACKS: SpinMusicTrack[] = [
  {
    id: 'hermosa',
    title: 'Hermosa — Anh Trai Say Hi',
    artists: 'Sơn.K, buitruonglinh, CONGB, Mason Nguyễn, Tez',
    genre: 'Nhạc Trẻ · Anh Trai "Say Hi"',
    region: 'Việt Nam · Say Hi',
    tier: 'free',
    price: 0,
    bpm: 120,
    semitoneShift: 0,
    melodyVariant: 0,
    description:
      'Giai điệu điệp khúc "Hola hermosa, tựa như tranh vẽ..." tông Em 120 BPM với tiếng đàn triangle/sine ấm áp.',
    lyrics: [
      'Lạc-lạc-lạc-lạc vào sâu trong mắt em, nửa ly sao say mèm với gã si tình...',
      'Đừng-đừng-đừng-đừng ngại cho anh biết tên, cứ theo em hoài chẳng thể lên tiếng...',
      'Hola hermosa, tựa như tranh vẽ — Làm cho trái tim anh rung động không ngừng...',
      'Hola hermosa-mosa-mosa — Nàng như thắp sáng cả bầu trời đêm nay.',
    ],
    lyricsEn: [
      'Lost deep inside your captivating eyes, half a glass and drunk on love...',
      'Do not be shy, let me know your sweet name...',
      'Hola hermosa, like a living painting — making my heart race endlessly...',
      'Hola hermosa-mosa-mosa — You illuminate the entire night sky.',
    ],
    preset: 'pop',
    // Điệp khúc tông Em (120 BPM): E5-E5-D5-B4-G4-A4-B4 | C5-B4-A4-G4-F#4-G4-E4
    customNotes: [
      659.25, 659.25, 587.33, 493.88, 392.0, 440.0, 493.88, 0,
      523.25, 493.88, 440.0, 392.0, 369.99, 392.0, 329.63, 0,
      659.25, 783.99, 739.99, 659.25, 587.33, 493.88, 440.0, 493.88,
      523.25, 587.33, 493.88, 440.0, 392.0, 369.99, 329.63, 0,
    ],
    // Bass Em -> C -> G -> D
    customBass: [
      82.41, 0, 82.41, 0, 65.41, 0, 65.41, 0,
      98.0, 0, 98.0, 0, 73.42, 0, 73.42, 0,
      82.41, 0, 65.41, 0, 98.0, 0, 73.42, 0,
      65.41, 0, 73.42, 0, 82.41, 0, 82.41, 0,
    ],
    // Hợp âm tông Em (Em - C - G - D)
    customChords: [
      [164.81, 196.0, 246.94],
      [130.81, 164.81, 196.0],
      [196.0, 246.94, 293.66],
      [146.83, 185.0, 220.0],
    ],
    supportedSingers: ['congb', 'buitruonglinh', 'quanghung', 'rhyder', 'duongdomic', 'beat'],
  },
  {
    id: 'thuytrieu',
    title: 'Thủy Triều — Quang Hùng MasterD',
    artists: 'Quang Hùng MasterD, CONGB, Bùi Trường Linh',
    genre: 'V-Pop · Chill Sóng Biển',
    region: 'Việt Nam · Đa Giọng',
    tier: 'free',
    price: 0,
    bpm: 118,
    semitoneShift: 0,
    melodyVariant: 1,
    description:
      'Giai điệu V-Pop cuốn hút tông Am - F - C - G 118 BPM, hỗ trợ chuyển nhanh giọng Quang Hùng MasterD, CONGB, Bùi Trường Linh và Nhạc Beat.',
    lyrics: [
      'Nhắm mắt lại và cảm nhận từng nhịp sóng thủy triều dâng trào trong đêm,',
      'Ánh đèn phố lên lung linh hòa cùng giai điệu ngọt ngào sâu lắng,',
      'Chuyển giọng ca sĩ bất kỳ để nghe phiên bản bạn yêu thích nhất,',
      'Vừa nghe nhạc vừa học bài tập trung cùng Max10 thật hiệu quả.',
    ],
    lyricsEn: [
      'Close your eyes and feel the rising midnight tide sweeping gently in,',
      'City lights shimmer softly alongside warm dreamy V-Pop chords,',
      'Switch between singer voices seamlessly without breaking your study flow,',
      'Stay inspired while chatting, solving homework, and leveling up in Max10.',
    ],
    preset: 'pop',
    // Giai điệu tông Am (118 BPM): A4-C5-E5-D5-C5-A4-G4 | F4-G4-A4-C5-D5-E5-C5-A4
    customNotes: [
      440.0, 523.25, 659.25, 587.33, 523.25, 440.0, 392.0, 0,
      349.23, 392.0, 440.0, 523.25, 587.33, 659.25, 523.25, 440.0,
      659.25, 783.99, 659.25, 587.33, 523.25, 440.0, 493.88, 523.25,
      587.33, 523.25, 440.0, 392.0, 349.23, 392.0, 440.0, 0,
    ],
    // Bass Am - F - C - G
    customBass: [
      110.0, 0, 110.0, 0, 87.31, 0, 87.31, 0,
      130.81, 0, 130.81, 0, 98.0, 0, 98.0, 0,
      110.0, 0, 87.31, 0, 130.81, 0, 98.0, 0,
      87.31, 0, 98.0, 0, 110.0, 0, 110.0, 0,
    ],
    customChords: [
      [220.0, 261.63, 329.63],
      [174.61, 220.0, 261.63],
      [130.81, 164.81, 196.0],
      [196.0, 246.94, 293.66],
    ],
    supportedSingers: ['quanghung', 'congb', 'buitruonglinh', 'beat'],
  },
  {
    id: 'phonk-drift-max10',
    title: 'Phonk — Drift Max10',
    artists: 'Max10 Sound · Phonk Drift',
    genre: 'Nhạc Phonk · 140 BPM Drift',
    region: 'Phonk Offline · Max10',
    tier: 'free',
    price: 0,
    bpm: 140,
    semitoneShift: 0,
    melodyVariant: 0,
    phonkStyle: 'aura',
    phonkStyleLabel: 'Phonk Drift',
    description:
      'Bản Phonk Drift 140 BPM sử dụng sóng sawtooth/square sắc lẹm hòa quyện tiếng trống bass 808 cực căng.',
    lyrics: [
      'Phonk — Drift Max10 tăng tốc 140 BPM xé gió trên bảng xếp hạng,',
      'Sóng sawtooth và square kết hợp bass 808 trầm uy lực đập liên hồi,',
      'Tập trung cao độ chinh phục từng mốc điểm thưởng và thăng cấp,',
      'Bứt phá giới hạn bản thân với năng lượng Max10 bất tận.',
    ],
    lyricsEn: [
      'Phonk — Drift Max10 surges at 140 BPM blazing up the leaderboard,',
      'Sharp sawtooth and square leads fuse with thunderous 808 sub-bass,',
      'Stay locked in chasing legendary milestones and non-stop level ups,',
      'Break every limit powered by unstoppable Max10 overdrive.',
    ],
    preset: 'phonk',
    customNotes: [
      440.0, 0, 523.25, 659.25, 440.0, 0, 622.25, 523.25,
      440.0, 0, 698.46, 659.25, 587.33, 523.25, 493.88, 0,
      659.25, 0, 783.99, 659.25, 587.33, 523.25, 440.0, 0,
      587.33, 659.25, 622.25, 523.25, 493.88, 440.0, 440.0, 0,
    ],
    customBass: [
      55.0, 0, 55.0, 55.0, 43.65, 0, 43.65, 0,
      65.41, 0, 65.41, 65.41, 49.0, 0, 49.0, 0,
      55.0, 0, 43.65, 0, 65.41, 0, 49.0, 0,
      43.65, 0, 49.0, 0, 55.0, 0, 55.0, 0,
    ],
    customChords: [
      [220.0, 261.63, 329.63],
      [174.61, 220.0, 261.63],
      [261.63, 329.63, 392.0],
      [196.0, 246.94, 293.66],
    ],
  },
  {
    id: 'phonk-brazilian-bass',
    title: 'Phonk — Brazilian Bass',
    artists: 'Max10 Sound · Brazilian Phonk',
    genre: 'Nhạc Phonk · 140 BPM Brazilian Bass',
    region: 'Brazil · Phonk Offline',
    tier: 'free',
    price: 0,
    bpm: 140,
    semitoneShift: 0,
    melodyVariant: 1,
    phonkStyle: 'brasil',
    phonkStyleLabel: 'Brazilian Bass',
    description:
      'Phonk Brazilian Bass 140 BPM nhịp Baile Funk 3-3-2 bùng nổ với sawtooth/square và sub-bass 808 nặng đô.',
    lyrics: [
      'Phonk — Brazilian Bass khuấy động nhịp 140 BPM cực cháy,',
      'Nhịp trống Baile Funk 3-3-2 giật gân kết hợp sub-bass 808 rung chuyển,',
      'Cowbell và synth vuông sắc nét nạp đầy hưng phấn khi săn quà XP,',
      'Quẩy hết công suất cùng âm thanh lễ hội đường phố Rio rực lửa.',
    ],
    lyricsEn: [
      'Phonk — Brazilian Bass ignites high-voltage 140 BPM energy,',
      'Syncopated Baile Funk 3-3-2 kicks pound alongside heavy 808 drops,',
      'Razor-sharp square synths fuel non-stop XP hunting excitement,',
      'Turn up the heat with fiery Rio street rhythm.',
    ],
    preset: 'phonk',
    customNotes: [
      587.33, 587.33, 0, 698.46, 587.33, 0, 880.0, 783.99,
      587.33, 587.33, 0, 698.46, 659.25, 587.33, 523.25, 0,
      698.46, 0, 880.0, 783.99, 698.46, 659.25, 587.33, 0,
      698.46, 659.25, 587.33, 523.25, 587.33, 0, 587.33, 0,
    ],
    customBass: [
      73.42, 0, 0, 73.42, 0, 0, 73.42, 0,
      58.27, 0, 0, 58.27, 0, 0, 65.41, 0,
      73.42, 0, 0, 58.27, 0, 0, 65.41, 0,
      58.27, 0, 65.41, 0, 73.42, 0, 73.42, 0,
    ],
    customChords: [
      [293.66, 349.23, 440.0],
      [233.08, 293.66, 349.23],
      [261.63, 329.63, 392.0],
      [220.0, 277.18, 329.63],
    ],
  },
  {
    id: 'lofi-chill-thu-gian',
    title: 'Lofi Chill — Thư Giãn',
    artists: 'Max10 Sound · Lofi Study',
    genre: 'Lofi Chill · Hợp Âm Êm Dịu',
    region: 'Thư Giãn · Học Tập',
    tier: 'free',
    price: 0,
    bpm: 78,
    semitoneShift: 0,
    melodyVariant: 0,
    description:
      'Bản nhạc Lofi Chill 78 BPM với hợp âm 7th êm dịu và tiếng mưa nhẹ giúp đầu óc thư thái khi ôn luyện.',
    lyrics: [
      'Giai điệu Lofi Chill êm dịu đưa tâm trí vào trạng thái tập trung bình yên,',
      'Tiếng mưa lất phất bên khung cửa hòa cùng hợp âm ấm áp nhẹ nhàng,',
      'Thả lỏng suy nghĩ, giải từng câu hỏi thật chắc chắn và tự tin,',
      'Chúc bạn học tập hiệu quả và tích lũy thật nhiều điểm XP.',
    ],
    lyricsEn: [
      'Gentle Lofi Chill harmonies guide your mind into calm focus,',
      'Soft raindrops outside blend smoothly with warm electric piano chords,',
      'Breathe easy and solve every challenge with steady confidence,',
      'Enjoy peaceful study vibes while stacking glowing XP rewards.',
    ],
    preset: 'lofi',
    customNotes: [
      659.25, 0, 587.33, 523.25, 440.0, 0, 523.25, 493.88,
      523.25, 0, 440.0, 392.0, 329.63, 0, 392.0, 440.0,
      523.25, 0, 659.25, 587.33, 523.25, 0, 440.0, 392.0,
      329.63, 0, 392.0, 493.88, 523.25, 0, 523.25, 0,
    ],
    customBass: [
      130.81, 0, 0, 0, 110.0, 0, 0, 0,
      87.31, 0, 0, 0, 98.0, 0, 0, 0,
      130.81, 0, 0, 0, 110.0, 0, 0, 0,
      87.31, 0, 98.0, 0, 130.81, 0, 0, 0,
    ],
    customChords: [
      [261.63, 329.63, 392.0, 493.88],
      [220.0, 261.63, 329.63, 392.0],
      [174.61, 220.0, 261.63, 329.63],
      [196.0, 246.94, 293.66, 392.0],
    ],
  },
  {
    id: 'space-cosmic-ambient',
    title: 'Nhạc Vũ Trụ — Chinh Phục Đỉnh Cao',
    artists: 'Max10 Sound · Space Ambient',
    genre: 'Nhạc Vũ Trụ · Không Gian Êm Dịu',
    region: 'Vũ Trụ · Tập Trung Cao Độ',
    tier: 'free',
    price: 0,
    bpm: 68,
    semitoneShift: 0,
    melodyVariant: 0,
    description:
      'Âm thanh vũ trụ huyền bí tổng hợp bằng sóng sine với chuỗi hợp âm rải Am7 - Fmaj7 - Cmaj7 - G6 lơ lửng giữa ngân hà.',
    lyrics: [
      'Giai điệu Vũ Trụ ngân vang nhẹ nhàng giữa muôn ngàn vì sao lấp lánh,',
      'Chuỗi hợp âm không gian Am7 - Fmaj7 - Cmaj7 - G6 giúp tâm trí tĩnh lặng sâu sắc,',
      'Từng điểm XP tích lũy tỏa sáng đưa bạn vươn tới đỉnh cao Vũ Trụ Max10,',
      'Giữ vững tập trung và chinh phục cấp độ tối thượng ngay hôm nay.',
    ],
    lyricsEn: [
      'Cosmic sine waves shimmer softly across infinite starry galaxies,',
      'Floating ambient Am7 - Fmaj7 - Cmaj7 - G6 chords calm the mind for deep focus,',
      'Every earned XP shines brighter lifting you toward the cosmic summit,',
      'Stay steady and conquer your highest Max10 milestone today.',
    ],
    preset: 'space',
    customChords: [
      [220.0, 261.63, 329.63, 392.0],
      [174.61, 220.0, 261.63, 329.63],
      [261.63, 329.63, 392.0, 493.88],
      [196.0, 246.94, 293.66, 329.63],
    ],
  },
];

export const SPIN_MUSIC_CATALOG: SpinMusicTrack[] = [
  ...HOLIDAY_MUSIC_CATALOG,
  ...FEATURED_CUSTOM_TRACKS,
  ...PHONK_FALLBACK_CATALOG,
];

/**
 * Trả về danh sách nhạc ngày lễ phù hợp với tháng hiện tại.
 */
export function getHolidayTracksForDate(date: Date = new Date()): SpinMusicTrack[] {
  const visibleHolidays = getVisibleHolidays(date);
  if (visibleHolidays.length === 0) return [];
  const visibleIdSet = new Set(visibleHolidays.map((h) => h.id));
  return HOLIDAY_MUSIC_CATALOG.filter(
    (track) => track.holidayIds && track.holidayIds.some((hid) => visibleIdSet.has(hid))
  );
}

/**
 * Trả về danh sách nhạc đang kích hoạt:
 * - Nhạc lễ hội của tháng hiện tại + Hermosa (Em 120 BPM) + Phonk Drift Max10 + Phonk Brazilian Bass + Lofi Chill.
 * - Khi tháng không có ngày lễ -> dùng kho Phonk + Hermosa + Lofi Chill.
 */
export function getActiveMonthMusicInfo(date: Date = new Date()): {
  mode: 'holiday' | 'phonk';
  month: number;
  holidayTitles: string[];
  tracks: SpinMusicTrack[];
} {
  const visibleHolidays = getVisibleHolidays(date);
  const holidayTracks = getHolidayTracksForDate(date);
  const month = date.getMonth() + 1;

  if (holidayTracks.length > 0) {
    return {
      mode: 'holiday',
      month,
      holidayTitles: visibleHolidays.map((h) => h.badgeText),
      tracks: [...holidayTracks, ...FEATURED_CUSTOM_TRACKS],
    };
  }

  return {
    mode: 'phonk',
    month,
    holidayTitles: [],
    tracks: [...FEATURED_CUSTOM_TRACKS, ...PHONK_FALLBACK_CATALOG],
  };
}

export function getActiveSpinMusicTracks(date: Date = new Date()): SpinMusicTrack[] {
  return getActiveMonthMusicInfo(date).tracks;
}

const ENGLISH_GENRE_LYRICS: Record<MusicSynthPreset, string[][]> = {
  lofi: [
    [
      'Warm electric piano chords carry calm and steady concentration,',
      'Smooth lo-fi rhythms guide you gracefully toward bright success.',
    ],
  ],
  rpg: [
    [
      'Sparkling harp strings awaken portals of joyful discovery,',
      'Collect radiant XP and rise high onto the heroes hall of fame.',
    ],
  ],
  pop: [
    [
      'Bright holiday melodies sparkle cleanly across cheerful winter skies,',
      'Keep shining brightly until every milestone turns to gold.',
    ],
  ],
  folk: [
    [
      'Delicate traditional strings shimmer beside serene festive lights,',
      'Timeless folk melodies carry joyful strength across generations.',
    ],
  ],
  edm: [
    [
      'Laser-bright chords build steadily toward a massive euphoric drop,',
      'Celebrate every milestone shining across this vibrant arena.',
    ],
  ],
  phonk: [
    [
      'Driving cowbell hits cut sharply through roaring midnight bass,',
      'Relentless Phonk energy keeps your focus locked straight into overdrive.',
    ],
  ],
  rock: [
    [
      'Crashing drums drive your determination higher and higher,',
      'Stand victorious under bright stadium lights.',
    ],
  ],
  bolero: [
    [
      'Warm nylon guitar strings weave tender memories through quiet air,',
      'Gentle grace shines brighter than any spotlight.',
    ],
  ],
  epic: [
    [
      'Thundering orchestral brass announces proud national celebration,',
      'Victory crowns those who march fearlessly into greatness.',
    ],
  ],
  jazz: [
    [
      'Velvet brass slides effortlessly across cool seventh chords tonight,',
      'Timeless elegance turns study into pure pleasure.',
    ],
  ],
  latin: [
    [
      'Golden sunshine dances freely across lively percussion,',
      'Vibrant energy keeps motivation glowing all day long.',
    ],
  ],
  synthwave: [
    [
      'Playful synth arpeggios sparkle cleanly beneath autumn moonlight,',
      'Speed gracefully past every limit toward gleaming stardom.',
    ],
  ],
  trap: [
    [
      'Deep booming sub-bass shakes the floor with razor-sharp hi-hats,',
      'Heavy-hitting grooves crown another fearless champion today.',
    ],
  ],
  reggae: [
    [
      'Laid-back island basslines drift smoothly over turquoise waves,',
      'Easy positive vibrations carry lucky points right to you.',
    ],
  ],
  celtic: [
    [
      'Misty emerald highlands echo with joyful wooden whistles,',
      'Clear highland winds refresh your spirit for victory.',
    ],
  ],
  indian: [
    [
      'Resonant sitar strings shimmer gracefully over intricate tabla beats,',
      'Rise effortlessly toward mastery guided by timeless rhythm.',
    ],
  ],
  arabic: [
    [
      'Golden winds carry haunting oud melodies under starlight,',
      'Uncover sparkling wisdom shining brighter than gold.',
    ],
  ],
  cpop: [
    [
      'Graceful pentatonic melodies drift softly over misty mountains,',
      'Soar freely above peaceful cloud-kissed peaks.',
    ],
  ],
  classical: [
    [
      'Graceful concert piano glides cleanly through timeless harmonies,',
      'Pure elegance illuminates every peaceful moment.',
    ],
  ],
  metal: [
    [
      'Blazing double-kick drums unleash fierce heroic adrenaline,',
      'Charge forward without blinking.',
    ],
  ],
  afrobeat: [
    [
      'Radiant polyrhythmic drums ignite pure contagious joy worldwide,',
      'Celebrate every milestone shining with sunshine.',
    ],
  ],
  space: [
    [
      'Cosmic sine waves shimmer softly across infinite starry galaxies,',
      'Floating ambient chords lift your focus toward the cosmic summit.',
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

// ======================== MULTI-INSTRUMENT WEB AUDIO ENGINE ========================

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
    case 'space':
      return 875;
    default:
      return 280;
  }
}

export function playPresetSynthTick(
  ctx: AudioContext,
  preset: MusicSynthPreset,
  stepIndex: number,
  track?: Pick<
    SpinMusicTrack,
    'semitoneShift' | 'melodyVariant' | 'customNotes' | 'customBass' | 'customChords' | 'phonkStyle'
  >,
  singerVoice: SingerVoiceId = 'congb'
) {
  const now = ctx.currentTime;
  const barStep = stepIndex % 16;
  const chordIdx = Math.floor(barStep / 4);
  const shift = track?.semitoneShift || 0;
  const variant = track?.melodyVariant || 0;
  const customNotes = track?.customNotes;
  const customBass = track?.customBass;
  const customChords = track?.customChords;
  const hasCustomMel = Boolean(customNotes && customNotes.length > 0);
  const hasCustomBass = Boolean(customBass && customBass.length > 0);
  const hasCustomChords = Boolean(customChords && customChords.length > 0);
  const isBeatOnly = singerVoice === 'beat';
  const voiceShiftMap: Record<SingerVoiceId, number> = {
    congb: 0,
    buitruonglinh: -3,
    quanghung: 2,
    rhyder: -1,
    duongdomic: 1,
    beat: 0,
  };
  const voiceShiftOffset = voiceShiftMap[singerVoice] ?? 0;
  const pickChord = (fallbackChords: number[][]) => {
    if (hasCustomChords && customChords) {
      return customChords[Math.floor(stepIndex / 4) % customChords.length];
    }
    return fallbackChords[chordIdx % fallbackChords.length];
  };

  if (hasCustomMel && customNotes && !isBeatOnly) {
    const rawMel = customNotes[stepIndex % customNotes.length];
    if (rawMel > 0) {
      const cMel = shiftFreq(rawMel, shift + voiceShiftOffset);
      if (singerVoice === 'buitruonglinh' && (preset === 'pop' || preset === 'lofi' || preset === 'bolero' || preset === 'folk')) {
        // Giọng trầm ấm Bùi Trường Linh: sóng sine dày + cộng hưởng quãng 8 dưới ấm áp
        triggerTone(ctx, now, cMel, 0.4, 'sine', 0.056, 1750);
        triggerTone(ctx, now, cMel * 0.5, 0.34, 'triangle', 0.022, 950);
      } else if (singerVoice === 'quanghung' && preset === 'pop') {
        // Giọng luyến láy bắt tai Quang Hùng MasterD: pluck sáng + hòa âm quãng 5 mềm
        triggerTone(ctx, now, cMel, 0.28, 'triangle', 0.056, 3300);
        triggerTone(ctx, now, cMel * 1.498, 0.14, 'sine', 0.018, 2200);
      } else if (singerVoice === 'rhyder' && preset === 'pop') {
        // Giọng trap/pop cá tính RHYDER: sawtooth cắt gọn kết hợp triangle
        triggerTone(ctx, now, cMel, 0.22, 'sawtooth', 0.032, 2400);
        triggerTone(ctx, now, cMel, 0.28, 'triangle', 0.044, 2800);
      } else if (singerVoice === 'duongdomic' && preset === 'pop') {
        // Giọng ballad sáng mượt Dương Domic: sine thanh thoát + triangle nhẹ
        triggerTone(ctx, now, cMel, 0.38, 'sine', 0.054, 2600);
        triggerTone(ctx, now, cMel, 0.24, 'triangle', 0.028, 3000);
      } else {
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
          case 'pop':
            // Giọng sáng CONGB / Say Hi (kết hợp triangle + sine sáng rõ)
            triggerTone(ctx, now, cMel, 0.32, 'triangle', 0.054, 2900);
            triggerTone(ctx, now, cMel, 0.36, 'sine', 0.038, 2000);
            break;
          case 'phonk':
            // Phonk sawtooth/square sắc bén hòa quyện cowbell đặc trưng 140 BPM
            triggerTone(ctx, now, cMel, 0.19, 'sawtooth', 0.036, 2300, true);
            triggerTone(ctx, now, cMel, 0.16, 'square', 0.024, 1750);
            triggerCowbell(ctx, now, cMel, track?.phonkStyle === 'brasil' ? 0.048 : 0.042);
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
        triggerTone(ctx, now, cBass, 0.4, 'sine', 0.15, 320, preset === 'phonk');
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
          pickChord(chords).map((f) => shiftFreq(f, shift)),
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
          pickChord(chords).map((f) => shiftFreq(f, shift)),
          0.38,
          'triangle',
          isBeatOnly ? 0.038 : 0.026,
          2400
        );
      }
      if (barStep === 0 || barStep === 6 || barStep === 8) triggerKick(ctx, now, isBeatOnly ? 0.23 : 0.19, 145, 45);
      if (barStep === 4 || barStep === 12) triggerSnare(ctx, now, isBeatOnly ? 0.11 : 0.09, true);
      triggerHat(ctx, now, barStep % 2 === 0 ? 0.035 : 0.018);
      if (!hasCustomMel && !isBeatOnly) {
        const popMel = [523.25, 659.25, 783.99, 783.99, 880, 783.99, 659.25, 587.33, 523.25, 587.33, 659.25, 783.99, 698.46, 659.25, 587.33, 523.25];
        triggerTone(ctx, now, pickMelNote(popMel, barStep, variant, shift + voiceShiftOffset), 0.24, singerVoice === 'buitruonglinh' ? 'sine' : 'triangle', 0.048, 3400);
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

    case 'synthwave': {
      if (barStep % 4 === 0) {
        triggerKick(ctx, now, 0.24, 145, 42);
        if (hasCustomChords && customChords) {
          triggerChordPad(
            ctx,
            now,
            customChords[Math.floor(stepIndex / 4) % customChords.length].map((f) => shiftFreq(f, shift)),
            0.85,
            'sawtooth',
            0.02,
            1300
          );
        }
      }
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
      const pStyle = track?.phonkStyle;
      if (barStep % 4 === 0 && hasCustomChords && customChords) {
        triggerChordPad(
          ctx,
          now,
          customChords[Math.floor(stepIndex / 4) % customChords.length].map((f) => shiftFreq(f, shift)),
          0.95,
          pStyle === 'aura' ? 'sawtooth' : 'square',
          pStyle === 'aura' ? 0.022 : 0.015,
          pStyle === 'aura' ? 980 : 780
        );
      }
      if (!hasCustomMel) {
        const cowbellMel = [523.25, 0, 523.25, 622.25, 523.25, 0, 698.46, 622.25, 523.25, 0, 783.99, 698.46, 622.25, 523.25, 466.16, 0];
        const cb = pickMelNote(cowbellMel, barStep, variant, shift);
        if (cb) triggerCowbell(ctx, now, cb, 0.075);
      }
      const isBrasilKick =
        pStyle === 'brasil' &&
        (barStep === 0 || barStep === 3 || barStep === 6 || barStep === 8 || barStep === 11 || barStep === 14);
      const isStandardKick =
        pStyle !== 'brasil' && (barStep === 0 || barStep === 3 || barStep === 8 || barStep === 11);
      if (isBrasilKick || isStandardKick) {
        triggerKick(ctx, now, 0.34, pStyle === 'brasil' ? 160 : 148, 34);
        if (!hasCustomBass) {
          triggerTone(ctx, now, shiftFreq(barStep < 8 ? 65.41 : 77.78, shift), 0.38, 'sine', 0.15, 300, true);
        }
      }
      if (barStep === 4 || barStep === 12) triggerSnare(ctx, now, 0.12, true);
      triggerHat(ctx, now, barStep % 2 === 0 ? 0.042 : 0.025);
      if (barStep >= 13) triggerHat(ctx, now + 0.05, 0.024);
      break;
    }

    case 'classical': {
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
          pickChord(clChords).slice(0, 3).map((f) => shiftFreq(f, shift)),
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
          pickChord(epicChords).map((f) => shiftFreq(f, shift)),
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

    case 'latin': {
      const latinChords = [
        [220.0, 261.63, 329.63],
        [174.61, 220.0, 261.63],
        [261.63, 329.63, 392.0],
        [196.0, 246.94, 293.66],
      ];
      if (barStep === 0 || barStep === 6 || barStep === 8 || barStep === 14) {
        triggerChordPad(
          ctx,
          now,
          pickChord(latinChords).map((f) => shiftFreq(f, shift)),
          0.32,
          'triangle',
          0.032,
          2400
        );
      }
      if (barStep === 0 || barStep === 4 || barStep === 8 || barStep === 12) {
        triggerKick(ctx, now, 0.22, 138, 42);
      }
      if (barStep === 3 || barStep === 6 || barStep === 11 || barStep === 14) {
        triggerSnare(ctx, now, 0.085, true);
      }
      triggerHat(ctx, now, barStep % 2 === 0 ? 0.032 : 0.018);
      if (!hasCustomMel) {
        const latinMel = [
          659.25, 0, 783.99, 659.25, 587.33, 523.25, 587.33, 0,
          659.25, 783.99, 880.0, 783.99, 659.25, 587.33, 523.25, 0,
        ];
        const lm = pickMelNote(latinMel, barStep, variant, shift);
        if (lm) triggerTone(ctx, now, lm, 0.28, 'triangle', 0.052, 3100);
      }
      break;
    }

    case 'space': {
      const spaceChords = [
        [220.0, 261.63, 329.63, 392.0],
        [174.61, 220.0, 261.63, 329.63],
        [261.63, 329.63, 392.0, 493.88],
        [196.0, 246.94, 293.66, 329.63],
      ];
      if (barStep % 4 === 0) {
        const chord = pickChord(spaceChords);
        chord.forEach((freq, idx) => {
          const noteTime = now + idx * 0.25;
          const osc = ctx.createOscillator();
          const gainNode = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(shiftFreq(freq, shift), noteTime);
          gainNode.gain.setValueAtTime(0.001, noteTime);
          gainNode.gain.exponentialRampToValueAtTime(0.068, noteTime + 0.4);
          gainNode.gain.exponentialRampToValueAtTime(0.0001, noteTime + 3.4);
          osc.connect(gainNode);
          gainNode.connect(ctx.destination);
          osc.start(noteTime);
          osc.stop(noteTime + 3.45);
        });
      }
      break;
    }

    default: {
      if (barStep === 0 || barStep === 8) triggerKick(ctx, now, 0.18, 135, 44);
      if (barStep === 4 || barStep === 12) triggerSnare(ctx, now, 0.08, true);
      if (barStep % 2 === 0) triggerHat(ctx, now, 0.025);
      break;
    }
  }
}
