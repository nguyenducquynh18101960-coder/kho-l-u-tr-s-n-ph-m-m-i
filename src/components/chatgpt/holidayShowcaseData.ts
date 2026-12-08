import {
  HOLIDAY_CONFIGS,
  HOLIDAY_GIFT_POOLS,
  HolidayConfig,
  HolidayGiftItem,
  HolidayId,
  getVisibleHolidays,
  detectActiveHoliday,
} from './HolidayGiftAnimationModal';

import noelAvatarImg from '../../assets/images/max10_holiday_noel_1796737174394.jpg';
import tetAvatarImg from '../../assets/images/max10_holiday_tet_1796737175001.jpg';
import womensDayAvatarImg from '../../assets/images/max10_holiday_womens_day_1796737174793.jpg';
import midAutumnAvatarImg from '../../assets/images/max10_holiday_mid_autumn_1796737174853.jpg';
import halloweenAvatarImg from '../../assets/images/max10_holiday_halloween_1796737175388.jpg';
import teachersDayAvatarImg from '../../assets/images/max10_holiday_teachers_day_1796737175837.jpg';

export interface HolidayTraditionCard {
  emoji: string;
  title: string;
  detail: string;
}

export interface HolidayShowcaseProfile {
  holidayId: HolidayId;
  months: number[];
  monthLabel: string;
  shortName: string;
  emoji: string;
  avatarImg: string;
  fallbackImg: string;
  categoryLabel: string;
  ringGradient: string;
  badgeSurface: string;
  heroGradient: string;
  accentText: string;
  originTitle: string;
  originStory: string;
  traditions: HolidayTraditionCard[];
  funFacts: string[];
  studyInspiration: string;
  config: HolidayConfig;
  gifts: HolidayGiftItem[];
}

export const HOLIDAY_SHOWCASE_DATA: Record<HolidayId, Omit<HolidayShowcaseProfile, 'config' | 'gifts'>> = {
  tet: {
    holidayId: 'tet',
    months: [1, 2],
    monthLabel: 'Tháng 1 – 2',
    shortName: 'Tết Nguyên Đán',
    emoji: '🧧',
    avatarImg: tetAvatarImg,
    fallbackImg: '/max10-avatar.jpg',
    categoryLabel: 'Lễ Hội Cổ Truyền Việt Nam',
    ringGradient: 'from-red-500 via-amber-400 to-yellow-300',
    badgeSurface: 'bg-red-600 text-white border-amber-300/60',
    heroGradient: 'from-red-700 via-rose-600 to-amber-500',
    accentText: 'text-amber-500',
    originTitle: 'Nguồn gốc & Ý nghĩa Tết Cổ Truyền',
    originStory:
      'Tết Nguyên Đán (Tết Ta) là dịp lễ lớn và thiêng liêng nhất trong năm của người Việt, đánh dấu sự chuyển giao giữa năm cũ và năm mới theo Âm lịch. Đây là khoảnh khắc mọi thành viên gia đình sum họp bên mâm cơm tất niên, tưởng nhớ tổ tiên và gửi trao những lời chúc an khang thịnh vượng.',
    traditions: [
      {
        emoji: '🎋',
        title: 'Gói bánh chưng, bánh tét',
        detail: 'Biểu tượng Trời tròn Đất vuông, nhắc nhớ công ơn tổ tiên và truyền thống lúa nước ngàn đời.',
      },
      {
        emoji: '🌸',
        title: 'Chưng hoa đào & hoa mai',
        detail: 'Miền Bắc rực hồng sắc đào, miền Nam tươi thắm sắc mai vàng đón lộc xuân gõ cửa.',
      },
      {
        emoji: '🧧',
        title: 'Mừng tuổi & Bao lì xì đỏ',
        detail: 'Trao phong bao lì xì may mắn cầu chúc ông bà sống lâu, học sinh chăm ngoan học giỏi.',
      },
      {
        emoji: '✍️',
        title: 'Khai bút đầu xuân',
        detail: 'Nét chữ đầu năm gửi gắm quyết tâm học tập, thi cử đỗ đạt và chinh phục điểm 10.',
      },
    ],
    funFacts: [
      'Cụm từ "Nguyên Đán" có nghĩa là buổi sáng đầu tiên của ngày mồng Một đầu năm mới.',
      'Mâm ngũ quả tượng trưng cho 5 yếu tố Ngũ hành hài hòa và ước vọng Sung Túc – Bình An.',
      'Nhiều học sinh THCS giữ thói quen khai bút giải một bài toán hay đọc một bài văn ngay sáng mùng 1.',
    ],
    studyInspiration: 'Mùa xuân là khởi đầu rực rỡ nhất để lập mục tiêu bứt phá điểm 10 cùng Max10 AI!',
  },
  '14_02': {
    holidayId: '14_02',
    months: [2],
    monthLabel: 'Tháng 2',
    shortName: 'Lễ Yêu Thương 14/2',
    emoji: '💝',
    avatarImg: womensDayAvatarImg,
    fallbackImg: '/max10-avatar.jpg',
    categoryLabel: 'Ngày Tri Ân & Gắn Kết',
    ringGradient: 'from-rose-500 via-pink-400 to-red-400',
    badgeSurface: 'bg-rose-600 text-white border-pink-300/60',
    heroGradient: 'from-rose-600 via-pink-500 to-amber-500',
    accentText: 'text-rose-500',
    originTitle: 'Nguồn gốc Ngày Lễ 14/2',
    originStory:
      'Ngày 14 tháng 2 gắn với truyền thuyết về sự nhân hậu, lòng bao dung và tinh thần sẻ chia yêu thương. Ngày nay trên khắp thế giới và trong học đường, đây cũng là dịp để gửi lời cảm ơn chân thành tới gia đình, thầy cô và những người bạn luôn đồng hành bên ta.',
    traditions: [
      {
        emoji: '💌',
        title: 'Viết thiệp gửi lời cảm ơn',
        detail: 'Những tấm thiệp viết tay bày tỏ sự trân trọng với cha mẹ, thầy cô và bạn cùng bàn.',
      },
      {
        emoji: '🍫',
        title: 'Sẻ chia sô-cô-la ngọt ngào',
        detail: 'Vị ngọt đắng hòa quyện tượng trưng cho sự nỗ lực và thành quả ngọt ngào.',
      },
      {
        emoji: '🌹',
        title: 'Trao tặng hoa tươi thắm',
        detail: 'Đóa hoa tươi mang lại năng lượng tích cực và niềm vui lan tỏa khắp lớp học.',
      },
      {
        emoji: '🤝',
        title: 'Lan tỏa tình bạn đẹp',
        detail: 'Cùng bạn bè ôn tập, giúp đỡ nhau tiến bộ mỗi ngày trong học tập.',
      },
    ],
    funFacts: [
      'Tại nhiều nước châu Á như Nhật Bản, Hàn Quốc, mọi người còn tặng "sô-cô-la tình bạn" (Tomo-choco) cho bạn học thân.',
      'Khoa học chứng minh sự biết ơn và sẻ chia giúp tăng cảm giác hạnh phúc và tập trung học tập hơn.',
    ],
    studyInspiration: 'Học giỏi hơn mỗi ngày cũng là cách tuyệt vời để tri ân cha mẹ và thầy cô!',
  },
  '08_03': {
    holidayId: '08_03',
    months: [3],
    monthLabel: 'Tháng 3',
    shortName: 'Quốc tế Phụ nữ 8/3',
    emoji: '🌹',
    avatarImg: womensDayAvatarImg,
    fallbackImg: '/max10-avatar.jpg',
    categoryLabel: 'Ngày Hội Tôn Vinh Phái Đẹp',
    ringGradient: 'from-pink-500 via-rose-400 to-fuchsia-400',
    badgeSurface: 'bg-pink-600 text-white border-rose-300/60',
    heroGradient: 'from-pink-600 via-rose-500 to-fuchsia-600',
    accentText: 'text-pink-500',
    originTitle: 'Lịch sử Ngày Quốc tế Phụ nữ 8/3',
    originStory:
      'Ngày Quốc tế Phụ nữ 8/3 bắt nguồn từ phong trào đấu tranh đòi quyền bình đẳng, cải thiện điều kiện lao động và quyền bầu cử của phụ nữ vào đầu thế kỷ 20, được Liên Hợp Quốc chính thức công nhận toàn cầu. Ở Việt Nam, ngày 8/3 còn gắn với truyền thống anh hùng bất khuất của Hai Bà Trưng.',
    traditions: [
      {
        emoji: '💐',
        title: 'Tặng hoa cho Mẹ & Cô giáo',
        detail: 'Học sinh chuẩn bị hoa tươi, thiệp chúc mừng gửi tới bà, mẹ và các cô giáo kính mến.',
      },
      {
        emoji: '🎤',
        title: 'Hội diễn văn nghệ & Báo tường',
        detail: 'Nhiều trường THCS tổ chức thi cắm hoa, làm thiệp và viết báo tường tri ân.',
      },
      {
        emoji: '🏡',
        title: 'Giúp việc nhà thay Mẹ',
        detail: 'Một bữa cơm tự tay chuẩn bị hay góc học tập gọn gàng là món quà thiết thực nhất.',
      },
      {
        emoji: '🌟',
        title: 'Tôn vinh nữ sinh tài năng',
        detail: 'Khuyến khích các bạn nữ tự tin theo đuổi STEM, khoa học, nghệ thuật và thể thao.',
      },
    ],
    funFacts: [
      'Hai Bà Trưng phất cờ khởi nghĩa vào mùa xuân năm 40 sau Công nguyên — niềm tự hào lịch sử Việt Nam.',
      'Màu sắc biểu tượng toàn cầu của ngày 8/3 gồm tím (công lý), xanh lá (hy vọng) và trắng (thuần khiết).',
    ],
    studyInspiration: 'Cùng Max10 gửi ngàn lời chúc rạng rỡ tới các Cô giáo và các bạn Nữ chăm ngoan!',
  },
  '30_04': {
    holidayId: '30_04',
    months: [4, 5],
    monthLabel: 'Tháng 4 – 5',
    shortName: 'Đại lễ 30/4 - 1/5',
    emoji: '🇻🇳',
    avatarImg: '/max10-avatar.jpg',
    fallbackImg: '/max10-avatar.jpg',
    categoryLabel: 'Đại Lễ Lịch Sử Dân Tộc',
    ringGradient: 'from-red-600 via-yellow-400 to-amber-500',
    badgeSurface: 'bg-red-600 text-white border-yellow-300/70',
    heroGradient: 'from-red-700 via-rose-600 to-amber-500',
    accentText: 'text-red-500',
    originTitle: 'Dấu mốc 30/4, Quốc tế Lao động 1/5 & Tháng 5 Lịch sử',
    originStory:
      'Ngày 30/4/1975 là trang sử vàng chói lọi đánh dấu Đại thắng Mùa Xuân, non sông thu về một mối, đất nước hoàn toàn thống nhất và hòa bình. Tiếp nối ngay sau đó là Ngày Quốc tế Lao động 1/5 tôn vinh giá trị lao động sáng tạo và Ngày sinh Chủ tịch Hồ Chí Minh 19/5.',
    traditions: [
      {
        emoji: '🚩',
        title: 'Treo cờ Tổ quốc rực rỡ',
        detail: 'Khắp phố phường, trường học rợp bóng cờ đỏ sao vàng đầy tự hào.',
      },
      {
        emoji: '🏛️',
        title: 'Tham quan di tích lịch sử',
        detail: 'Tìm hiểu Dinh Độc Lập, Bảo tàng Lịch sử để thêm yêu quê hương đất nước.',
      },
      {
        emoji: '🎆',
        title: 'Chương trình nghệ thuật & Pháo hoa',
        detail: 'Không khí lễ hội tưng bừng chào mừng hòa bình, độc lập và phát triển.',
      },
      {
        emoji: '📚',
        title: 'Thi đua học tập tốt',
        detail: 'Học sinh ôn thi học kỳ II sôi nổi, phấn đấu đạt danh hiệu Cháu ngoan Bác Hồ.',
      },
    ],
    funFacts: [
      'Chiến dịch Hồ Chí Minh lịch sử kết thúc vào trưa 30/4/1975 mở ra kỷ nguyên thống nhất đất nước.',
      'Tháng 4 – 5 còn có ngày Giỗ Tổ Hùng Vương (10/3 Âm lịch) nhắc nhớ cội nguồn Lạc Hồng.',
    ],
    studyInspiration: 'Tự hào truyền thống cha anh — Nạp đầy năng lượng bứt phá kỳ thi Học kỳ II!',
  },
  '01_06': {
    holidayId: '01_06',
    months: [6],
    monthLabel: 'Tháng 6',
    shortName: 'Quốc tế Thiếu nhi 1/6',
    emoji: '🎈',
    avatarImg: midAutumnAvatarImg,
    fallbackImg: '/max10-avatar.jpg',
    categoryLabel: 'Ngày Hội Tuổi Thơ',
    ringGradient: 'from-sky-400 via-emerald-400 to-amber-400',
    badgeSurface: 'bg-sky-600 text-white border-cyan-300/60',
    heroGradient: 'from-sky-600 via-teal-500 to-emerald-500',
    accentText: 'text-sky-500',
    originTitle: 'Ý nghĩa Ngày Quốc tế Thiếu nhi 1/6',
    originStory:
      'Ngày 1/6 được chọn làm Ngày Quốc tế Bảo vệ Thiếu nhi nhằm khẳng định quyền được học tập, vui chơi, phát triển toàn diện và sống trong môi trường an toàn, yêu thương của trẻ em trên toàn thế giới.',
    traditions: [
      {
        emoji: '🎁',
        title: 'Nhận quà & Phần thưởng tổng kết',
        detail: 'Khởi đầu kỳ nghỉ hè sảng khoái sau một năm học nỗ lực hết mình.',
      },
      {
        emoji: '🎨',
        title: 'Hoạt động sáng tạo & Trại hè',
        detail: 'Vẽ tranh, múa hát, đọc sách, lập trình và tham gia các câu lạc bộ kỹ năng.',
      },
      {
        emoji: '🎈',
        title: 'Trang trí bóng bay sắc màu',
        detail: 'Không gian gia đình và nhà văn hóa thiếu nhi ngập tràn tiếng cười.',
      },
      {
        emoji: '⚽',
        title: 'Rèn luyện thể thao mùa hè',
        detail: 'Bơi lội, đá bóng, cầu lông giúp tăng cường sức khỏe và tinh thần đồng đội.',
      },
    ],
    funFacts: [
      'Việt Nam là quốc gia đầu tiên ở châu Á và thứ hai trên thế giới phê chuẩn Công ước về Quyền trẻ em (1990).',
      'Tháng 6 cũng là thời điểm mở màn cho các kỳ thi tuyển sinh vào lớp 10 đầy quyết tâm.',
    ],
    studyInspiration: 'Vừa vui chơi mùa hè rực rỡ, vừa giữ nhịp học thông minh cùng Max10 AI!',
  },
  '27_07': {
    holidayId: '27_07',
    months: [7],
    monthLabel: 'Tháng 7',
    shortName: 'Tri Ân & Mùa Hè 27/7',
    emoji: '🪷',
    avatarImg: teachersDayAvatarImg,
    fallbackImg: '/max10-avatar.jpg',
    categoryLabel: 'Đạo Lý Uống Nước Nhớ Nguồn',
    ringGradient: 'from-amber-400 via-emerald-400 to-teal-500',
    badgeSurface: 'bg-amber-600 text-white border-amber-300/60',
    heroGradient: 'from-amber-600 via-orange-500 to-emerald-600',
    accentText: 'text-amber-500',
    originTitle: 'Truyền thống Ngày 27/7 & Tinh thần Mùa Hè Xanh',
    originStory:
      'Ngày Thương binh - Liệt sĩ 27/7 hàng năm là dịp toàn dân tộc bày tỏ lòng biết ơn sâu sắc đối với những anh hùng đã hy sinh, cống hiến cho độc lập tự do của Tổ quốc. Tháng 7 cũng gắn liền với các hoạt động tình nguyện Mùa Hè Xanh đầy nhiệt huyết của tuổi trẻ.',
    traditions: [
      {
        emoji: '🕯️',
        title: 'Thắp nến tri ân 27/7',
        detail: 'Thanh thiếu niên tổ chức dâng hương, thắp nến tưởng niệm tại các nghĩa trang liệt sĩ.',
      },
      {
        emoji: '🌿',
        title: 'Chiến dịch Mùa Hè Xanh',
        detail: 'Trồng cây xanh, giữ gìn vệ sinh môi trường và giúp đỡ các gia đình chính sách.',
      },
      {
        emoji: '📖',
        title: 'Ôn luyện kiến thức hè',
        detail: 'Củng cố nền tảng Toán – Văn – Anh trước khi bước vào năm học mới.',
      },
      {
        emoji: '❤️',
        title: 'Lan tỏa lòng nhân ái',
        detail: 'Sẻ chia sách vở, dụng cụ học tập cho bạn nhỏ vùng sâu vùng xa.',
      },
    ],
    funFacts: [
      'Ngày 27/7/1947 được chọn làm Ngày Thương binh toàn quốc tại xã Phú Minh, Đại Từ, Thái Nguyên.',
      'Mỗi việc làm nhỏ đầy lòng biết ơn giúp thế hệ trẻ trân trọng giá trị hòa bình hôm nay.',
    ],
    studyInspiration: 'Uống nước nhớ nguồn — Rèn đức luyện tài để xây dựng quê hương ngày càng giàu đẹp!',
  },
  '19_08': {
    holidayId: '19_08',
    months: [8],
    monthLabel: 'Tháng 8',
    shortName: 'Cách Mạng 19/8 & Tựu Trường',
    emoji: '🎒',
    avatarImg: teachersDayAvatarImg,
    fallbackImg: '/max10-avatar.jpg',
    categoryLabel: 'Mùa Thu Lịch Sử & Tựu Trường',
    ringGradient: 'from-red-500 via-amber-400 to-emerald-500',
    badgeSurface: 'bg-red-600 text-white border-amber-300/60',
    heroGradient: 'from-red-600 via-amber-500 to-emerald-600',
    accentText: 'text-amber-500',
    originTitle: 'Hào khí Cách mạng Tháng Tám (19/8) & Bước vào Năm Học Mới',
    originStory:
      'Ngày 19/8/1945 đánh dấu thắng lợi vĩ đại của cuộc Tổng khởi nghĩa giành chính quyền trên cả nước, mở đường cho sự ra đời của nước Việt Nam Dân chủ Cộng hòa. Cuối tháng 8 cũng là khoảnh khắc học sinh cả nước nô nức tựu trường, chuẩn bị sách vở đón năm học mới.',
    traditions: [
      {
        emoji: '🎒',
        title: 'Sắm sửa hành trang năm học',
        detail: 'Bọc vở mới, chuẩn bị bút thước, thời khóa biểu và mục tiêu học tập.',
      },
      {
        emoji: '⭐',
        title: 'Tìm hiểu lịch sử mùa thu',
        detail: 'Ôn lại bài học hào hùng về Tổng khởi nghĩa Tháng Tám năm 1945.',
      },
      {
        emoji: '🏫',
        title: 'Ngày hội tựu trường',
        detail: 'Gặp lại thầy cô, bạn bè sau kỳ nghỉ hè và làm quen phòng học mới.',
      },
      {
        emoji: '🧭',
        title: 'Lập lộ trình bứt phá điểm 10',
        detail: 'Xây dựng thói quen tự học mỗi ngày ngay từ những tuần đầu tiên.',
      },
    ],
    funFacts: [
      'Hình ảnh lá cờ đỏ sao vàng tung bay giữa mùa thu Hà Nội 19/8/1945 đã đi vào thơ ca và lịch sử.',
      'Chuẩn bị bài trước 15 phút mỗi tối giúp ghi nhớ kiến thức trên lớp hiệu quả gấp đôi.',
    ],
    studyInspiration: 'Khởi động tháng 8 rực rỡ — Sẵn sàng chinh phục mọi môn học cùng Max10 AI!',
  },
  '02_09': {
    holidayId: '02_09',
    months: [9],
    monthLabel: 'Tháng 9',
    shortName: 'Quốc Khánh 2/9',
    emoji: '🇻🇳',
    avatarImg: '/max10-avatar.jpg',
    fallbackImg: '/max10-avatar.jpg',
    categoryLabel: 'Tết Độc Lập Việt Nam',
    ringGradient: 'from-red-600 via-yellow-400 to-red-500',
    badgeSurface: 'bg-red-600 text-white border-yellow-300/70',
    heroGradient: 'from-red-700 via-red-600 to-amber-500',
    accentText: 'text-red-500',
    originTitle: 'Ý nghĩa Ngày Quốc Khánh 2/9 & Lễ Khai Giảng 5/9',
    originStory:
      'Ngày 2/9/1945 tại Quảng trường Ba Đình lịch sử, Chủ tịch Hồ Chí Minh đã đọc bản Tuyên ngôn Độc lập, khai sinh nước Việt Nam mới. Chỉ ba ngày sau đó, 5/9 trở thành Ngày Toàn dân đưa trẻ đến trường — mở đầu một năm học mới đầy hy vọng.',
    traditions: [
      {
        emoji: '🇻🇳',
        title: 'Chào cờ Tổ quốc trang nghiêm',
        detail: 'Khoảnh khắc thiêng liêng hát vang Quốc ca trong nắng thu tháng 9.',
      },
      {
        emoji: '🔔',
        title: 'Tiếng trống Khai giảng 5/9',
        detail: 'Âm vang rộn rã báo hiệu một năm học mới với bao ước mơ bay cao.',
      },
      {
        emoji: '🎆',
        title: 'Lễ hội Tết Độc Lập',
        detail: 'Gia đình sum họp, thăm viếng Lăng Bác và các công trình văn hóa.',
      },
      {
        emoji: '📘',
        title: 'Quyết tâm tuần học đầu tiên',
        detail: 'Giữ vững phong độ học tốt ngay từ ngày đầu khai trường.',
      },
    ],
    funFacts: [
      'Thư gửi học sinh nhân ngày khai trường đầu tiên của Bác Hồ (9/1945) viết: "Non sông Việt Nam có trở nên tươi đẹp hay không... chính là nhờ một phần lớn ở công học tập của các em."',
      'Tháng 9 còn có Tết Trung Thu rộn ràng đèn ông sao trong ánh trăng thu.',
    ],
    studyInspiration: 'Tự hào Quốc Khánh 2/9 — Tiến bước vững vàng trong năm học mới!',
  },
  trung_thu: {
    holidayId: 'trung_thu',
    months: [9],
    monthLabel: 'Tháng 9 (Rằm 15/8 ÂL)',
    shortName: 'Tết Trung Thu',
    emoji: '🏮',
    avatarImg: midAutumnAvatarImg,
    fallbackImg: '/max10-avatar.jpg',
    categoryLabel: 'Đêm Hội Trăng Rằm',
    ringGradient: 'from-amber-400 via-orange-500 to-indigo-500',
    badgeSurface: 'bg-amber-600 text-white border-yellow-300/60',
    heroGradient: 'from-indigo-800 via-amber-600 to-orange-500',
    accentText: 'text-amber-500',
    originTitle: 'Nguồn gốc & Nét đẹp Tết Trung Thu',
    originStory:
      'Tết Trung Thu (Rằm tháng 8 Âm lịch) là Tết Thiếu nhi và Tết Đoàn viên lâu đời ở Việt Nam. Dưới ánh trăng tròn sáng nhất mùa thu, thiếu nhi cùng nhau rước đèn ông sao, xem múa lân và phá cỗ trông trăng cùng gia đình.',
    traditions: [
      {
        emoji: '⭐',
        title: 'Rước đèn ông sao năm cánh',
        detail: 'Ánh nến lung linh từ những chiếc đèn giấy kính rực sáng khắp ngõ xóm.',
      },
      {
        emoji: '🦁',
        title: 'Xem múa Lân Sư Rồng',
        detail: 'Tiếng trống tùng xèng rộn rã mang lại niềm vui và may mắn mùa thu.',
      },
      {
        emoji: '🥮',
        title: 'Bánh nướng & Bánh dẻo',
        detail: 'Chiếc bánh tròn đầy tượng trưng cho sự đoàn tụ, ấm áp tình thân.',
      },
      {
        emoji: '🌕',
        title: 'Sự tích Chú Cuội – Chị Hằng',
        detail: 'Những câu chuyện cổ tích nhiệm màu gắn với cung trăng tuổi thơ.',
      },
    ],
    funFacts: [
      'Trăng Rằm tháng 8 được xem là một trong những đêm trăng sáng và tròn đẹp nhất trong năm.',
      'Đèn cá chép Trung Thu gắn với điển tích "Cá chép vượt Vũ Môn hóa rồng" cổ vũ tinh thần hiếu học.',
    ],
    studyInspiration: 'Chúc bạn đón Trăng Rằm lung linh và bứt phá thành tích học tập thật rực rỡ!',
  },
  '20_10': {
    holidayId: '20_10',
    months: [10],
    monthLabel: 'Tháng 10',
    shortName: 'Phụ nữ Việt Nam 20/10',
    emoji: '💐',
    avatarImg: womensDayAvatarImg,
    fallbackImg: '/max10-avatar.jpg',
    categoryLabel: 'Tôn Vinh Phụ Nữ Việt Nam',
    ringGradient: 'from-rose-500 via-pink-500 to-amber-400',
    badgeSurface: 'bg-rose-600 text-white border-pink-300/60',
    heroGradient: 'from-rose-600 via-pink-600 to-amber-500',
    accentText: 'text-rose-500',
    originTitle: 'Lịch sử Ngày Phụ nữ Việt Nam 20/10',
    originStory:
      'Ngày 20/10/1930, Hội Phụ nữ Phản đế Việt Nam (nay là Hội Liên hiệp Phụ nữ Việt Nam) chính thức được thành lập. Đây là ngày lễ riêng của đất nước nhằm tôn vinh đức tính "Anh hùng – Bất khuất – Trung hậu – Đảm đang" và những đóng góp to lớn của phụ nữ Việt Nam.',
    traditions: [
      {
        emoji: '🪷',
        title: 'Tri ân Mẹ, Bà và Cô giáo',
        detail: 'Gửi những bó hoa tươi, lời chúc ấm áp tới người phụ nữ thân yêu nhất.',
      },
      {
        emoji: '🎀',
        title: 'Hoạt động lớp học thân thiện',
        detail: 'Các bạn nam bí mật chuẩn bị thiệp và bất ngờ nhỏ tặng các bạn nữ trong lớp.',
      },
      {
        emoji: '🎶',
        title: 'Giai điệu ngợi ca Mẹ & Cô',
        detail: 'Những tiết mục văn nghệ mộc mạc mà chứa chan tình cảm chân thành.',
      },
      {
        emoji: '🏆',
        title: 'Hoa điểm 10 dâng Mẹ',
        detail: 'Điểm số cao và sự tiến bộ từng ngày chính là món quà đáng tự hào nhất.',
      },
    ],
    funFacts: [
      'Việt Nam có cả hai ngày tôn vinh phụ nữ trong năm: Quốc tế 8/3 và Truyền thống Việt Nam 20/10.',
      'Hoa sen được xem là biểu tượng thanh cao cho tâm hồn và nghị lực của phụ nữ Việt.',
    ],
    studyInspiration: 'Dành tặng những bông hoa điểm 10 tươi thắm nhất tới Mẹ và Cô giáo nhân ngày 20/10!',
  },
  halloween: {
    holidayId: 'halloween',
    months: [10],
    monthLabel: 'Tháng 10',
    shortName: 'Halloween 31/10',
    emoji: '🎃',
    avatarImg: halloweenAvatarImg,
    fallbackImg: '/max10-avatar.jpg',
    categoryLabel: 'Lễ Hội Hóa Trang Mùa Thu',
    ringGradient: 'from-orange-500 via-purple-500 to-amber-400',
    badgeSurface: 'bg-purple-700 text-white border-orange-400/60',
    heroGradient: 'from-orange-600 via-purple-700 to-slate-900',
    accentText: 'text-orange-500',
    originTitle: 'Nguồn gốc Lễ hội Halloween 31/10',
    originStory:
      'Halloween bắt nguồn từ lễ hội Samhain cổ xưa của người Celt đánh dấu thời điểm chuyển giao sang mùa đông. Ngày nay, Halloween trở thành lễ hội văn hóa vui nhộn dành cho giới trẻ với hoạt động hóa trang sáng tạo, khắc đèn bí ngô và trò chơi "Trick or Treat".',
    traditions: [
      {
        emoji: '🎃',
        title: 'Đèn lồng bí ngô Jack-o’-lantern',
        detail: 'Những quả bí ngô được chạm khắc khuôn mặt ngộ nghĩnh và thắp đèn ấm áp.',
      },
      {
        emoji: '🧙',
        title: 'Hóa trang nhân vật yêu thích',
        detail: 'Thỏa sức sáng tạo trang phục phù thủy, siêu anh hùng hay nhân vật truyện tranh.',
      },
      {
        emoji: '🍬',
        title: 'Cho kẹo hay bị ghẹo (Trick or Treat)',
        detail: 'Trẻ em gõ cửa nhận kẹo ngọt và chia sẻ niềm vui trong đêm hội mùa thu.',
      },
      {
        emoji: '🗣️',
        title: 'Học từ vựng Tiếng Anh chủ đề lễ hội',
        detail: 'Dịp tuyệt vời để thực hành giao tiếp văn hóa và từ vựng tiếng Anh sinh động.',
      },
    ],
    funFacts: [
      'Tên gọi "Halloween" là dạng rút gọn của "All Hallows’ Eve" (Đêm trước Lễ Các Thánh).',
      'Ban đầu người Ireland khắc đèn bằng củ cải đường trước khi chuyển sang bí ngô ở Bắc Mỹ!',
    ],
    studyInspiration: 'Biến không khí Halloween huyền bí thành động lực chinh phục ngoại ngữ & tri thức mới!',
  },
  '20_11': {
    holidayId: '20_11',
    months: [11],
    monthLabel: 'Tháng 11',
    shortName: 'Nhà giáo Việt Nam 20/11',
    emoji: '🌻',
    avatarImg: teachersDayAvatarImg,
    fallbackImg: '/max10-avatar.jpg',
    categoryLabel: 'Ngày Hội Tôn Sư Trọng Đạo',
    ringGradient: 'from-amber-400 via-orange-500 to-emerald-400',
    badgeSurface: 'bg-amber-600 text-white border-yellow-300/60',
    heroGradient: 'from-amber-600 via-orange-500 to-rose-500',
    accentText: 'text-amber-500',
    originTitle: 'Nguồn gốc Ngày Nhà giáo Việt Nam 20/11',
    originStory:
      'Ngày 20/11 được Hội đồng Bộ trưởng (nay là Chính phủ) quyết định làm Ngày Nhà giáo Việt Nam từ năm 1982. Đây là dịp trọng đại để các thế hệ học trò bày tỏ lòng biết ơn sâu sắc tới những "người lái đò thầm lặng" đã tận tâm truyền dạy tri thức và nhân cách.',
    traditions: [
      {
        emoji: '🌻',
        title: 'Dâng hoa tươi tri ân Thầy Cô',
        detail: 'Những bó hướng dương rực vàng gửi tới thầy cô như ánh mặt trời dẫn lối.',
      },
      {
        emoji: '📰',
        title: 'Làm báo tường & Văn nghệ 20/11',
        detail: 'Trang báo viết tay, bài thơ, bức vẽ lưu giữ kỷ niệm đẹp dưới mái trường.',
      },
      {
        emoji: '💯',
        title: 'Tuần lễ hoa điểm 10',
        detail: 'Cả lớp thi đua giơ tay phát biểu và đạt thật nhiều điểm tốt kính tặng thầy cô.',
      },
      {
        emoji: '🍵',
        title: 'Thăm hỏi thầy cô cũ',
        detail: 'Học trò nhiều thế hệ trở về trường cũ chúc sức khỏe thầy cô kính yêu.',
      },
    ],
    funFacts: [
      'Tinh thần "Tôn sư trọng đạo" là truyền thống hiếu học quý báu hàng ngàn năm của dân tộc Việt Nam.',
      'Hoa hướng dương được yêu thích nhất dịp 20/11 vì luôn hướng về ánh sáng chân lý và tri thức.',
    ],
    studyInspiration: 'Mỗi bài học hiểu sâu hôm nay là món quà tri ân ý nghĩa nhất gửi tới Thầy Cô!',
  },
  noel: {
    holidayId: 'noel',
    months: [12],
    monthLabel: 'Tháng 12',
    shortName: 'Giáng Sinh / Noel',
    emoji: '🎄',
    avatarImg: noelAvatarImg,
    fallbackImg: '/max10-avatar.jpg',
    categoryLabel: 'Lễ Hội Mùa Đông An Lành',
    ringGradient: 'from-emerald-400 via-red-500 to-amber-300',
    badgeSurface: 'bg-emerald-600 text-white border-amber-300/70',
    heroGradient: 'from-emerald-700 via-red-600 to-amber-500',
    accentText: 'text-emerald-500',
    originTitle: 'Nguồn gốc & Ý nghĩa Lễ Giáng Sinh (Noel)',
    originStory:
      'Lễ Giáng Sinh (Noel / Christmas) diễn ra vào tối 24/12 và ngày 25/12 hàng năm, bắt nguồn từ văn hóa phương Tây và ngày nay trở thành mùa lễ hội an lành, ấm áp được yêu thích trên toàn thế giới. Tại Việt Nam, tháng 12 ngập tràn ánh đèn cây thông, tiếng chuông rộn ràng và thông điệp yêu thương, sẻ chia.',
    traditions: [
      {
        emoji: '🎄',
        title: 'Trang trí cây thông Noel',
        detail: 'Cây xanh tượng trưng cho sức sống bền bỉ giữa mùa đông, lấp lánh ngôi sao trên đỉnh.',
      },
      {
        emoji: '🎅',
        title: 'Ông già Noel & Đêm phát quà',
        detail: 'Truyền thuyết ông già Noel cưỡi xe tuần lộc gửi quà bất ngờ cho bạn nhỏ chăm ngoan.',
      },
      {
        emoji: '🧦',
        title: 'Treo tất & Gửi thiệp chúc mừng',
        detail: 'Gửi lời chúc bình an, hạnh phúc tới gia đình, thầy cô và bạn bè dịp cuối năm.',
      },
      {
        emoji: '🎶',
        title: 'Giai điệu Jingle Bells rộn ràng',
        detail: 'Âm nhạc Giáng Sinh kết nối mọi người cùng nhìn lại một năm học tập đầy cố gắng.',
      },
    ],
    funFacts: [
      'Từ "Noel" bắt nguồn từ tiếng Pháp "Noël" (gốc Latin "Natalis"), mang ý nghĩa ngày sinh và khởi đầu mới.',
      'Tại Việt Nam, Giáng Sinh còn đánh dấu giai đoạn về đích ôn thi Học kỳ I đầy sôi nổi của học sinh THCS.',
      'Những sắc màu truyền thống: Xanh lá (hy vọng), Đỏ (ấm áp yêu thương) và Vàng (ánh sao rạng ngời).',
    ],
    studyInspiration: 'Giáng Sinh an lành tháng 12 — Bứt phá ôn thi Học kỳ I đạt Điểm 10 cùng Max10 AI!',
  },
};

export function getHolidayShowcaseProfile(holidayId: HolidayId): HolidayShowcaseProfile {
  const base = HOLIDAY_SHOWCASE_DATA[holidayId] || HOLIDAY_SHOWCASE_DATA.noel;
  return {
    ...base,
    config: HOLIDAY_CONFIGS[holidayId] || HOLIDAY_CONFIGS.noel,
    gifts: HOLIDAY_GIFT_POOLS[holidayId] || HOLIDAY_GIFT_POOLS.noel,
  };
}

/**
 * Resolves the primary holiday strictly by the active calendar month
 * (and prioritizes exact holiday day when a month has 2 holidays).
 */
export function getActiveMonthHoliday(date: Date = new Date()): HolidayShowcaseProfile {
  const exact = detectActiveHoliday(date);
  if (exact) {
    return getHolidayShowcaseProfile(exact.id);
  }

  const visible = getVisibleHolidays(date);
  const month = date.getMonth() + 1;
  const day = date.getDate();

  if (month === 2 && day >= 12 && day <= 16 && visible.some((h) => h.id === '14_02')) {
    return getHolidayShowcaseProfile('14_02');
  }
  if (month === 9 && day >= 10 && visible.some((h) => h.id === 'trung_thu')) {
    return getHolidayShowcaseProfile('trung_thu');
  }
  if (month === 10 && day >= 22 && visible.some((h) => h.id === 'halloween')) {
    return getHolidayShowcaseProfile('halloween');
  }

  if (visible.length > 0) {
    return getHolidayShowcaseProfile(visible[0].id);
  }
  return getHolidayShowcaseProfile('noel');
}

export function getMonthVisibleHolidayProfiles(date: Date = new Date()): HolidayShowcaseProfile[] {
  return getVisibleHolidays(date).map((h) => getHolidayShowcaseProfile(h.id));
}

export function getAllHolidayShowcaseProfiles(): HolidayShowcaseProfile[] {
  const orderedIds: HolidayId[] = [
    'tet',
    '14_02',
    '08_03',
    '30_04',
    '01_06',
    '27_07',
    '19_08',
    '02_09',
    'trung_thu',
    '20_10',
    'halloween',
    '20_11',
    'noel',
  ];
  return orderedIds.map((id) => getHolidayShowcaseProfile(id));
}
