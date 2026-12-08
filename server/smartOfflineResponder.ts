// Smart Direct Responder (ChatGPT-style fallback when upstream Gemini API is temporarily overloaded/rate-limited)
// Always returns a direct, concrete answer first (never generic "Phương pháp giải: Bước 1 đặt điều kiện..." placeholders)

interface VocabEntry {
  vi: string[];
  en: string;
  ipa: string;
  partOfSpeech: string;
  detail: string;
  examples: { en: string; vi: string }[];
}

const VI_EN_LEXICON: VocabEntry[] = [
  {
    vi: ["xin lỗi", "xin loi", "từ xin lỗi", "nói xin lỗi", "lời xin lỗi"],
    en: "Sorry / I'm sorry / Excuse me / I apologize",
    ipa: "/ˈsɒr.i/ · /ɪkˈskjuːz miː/ · /əˈpɒl.ə.dʒaɪz/",
    partOfSpeech: "Tính từ / Cụm từ / Động từ",
    detail:
      "- **Sorry** / **I'm sorry**: Cách nói phổ biến nhất khi bạn thấy hối tiếc hoặc làm ai đó buồn/phiền.\n" +
      "- **Excuse me**: Dùng lịch sự để xin phép làm phiền, hỏi đường, hoặc chen qua.\n" +
      "- **I apologize** (hoặc **My apologies**): Trang trọng hơn, dùng trong công việc, email, viết thư.\n" +
      "- **Pardon me**: Lịch sự khi nghe chưa rõ và muốn người khác nhắc lại.",
    examples: [
      { en: "I'm sorry I'm late.", vi: "Tôi xin lỗi vì đã đến muộn." },
      { en: "Excuse me, where is the nearest bus stop?", vi: "Xin lỗi, trạm xe buýt gần nhất ở đâu ạ?" },
      { en: "I sincerely apologize for the mistake.", vi: "Tôi chân thành xin lỗi vì sai sót này." },
    ],
  },
  {
    vi: ["cảm ơn", "cam on", "cám ơn", "cam ơn", "biết ơn"],
    en: "Thank you / Thanks / Appreciate it",
    ipa: "/θæŋk juː/ · /θæŋks/",
    partOfSpeech: "Động từ / Cụm giao tiếp",
    detail:
      "- **Thank you** / **Thank you very much**: Lịch sự, dùng được trong mọi tình huống.\n" +
      "- **Thanks** / **Thanks a lot**: Thân mật với bạn bè, người thân.\n" +
      "- **I really appreciate it**: Trang trọng, thể hiện sự trân trọng sâu sắc.",
    examples: [
      { en: "Thank you so much for helping me!", vi: "Cảm ơn bạn rất nhiều vì đã giúp mình!" },
      { en: "Thanks for the gift!", vi: "Cảm ơn món quà nhé!" },
    ],
  },
  {
    vi: ["xin chào", "xin chao", "chào bạn", "chào"],
    en: "Hello / Hi / Hey",
    ipa: "/həˈləʊ/ · /haɪ/",
    partOfSpeech: "Thán từ (Interjection)",
    detail:
      "- **Hello**: Lịch sự, dùng trong mọi hoàn cảnh.\n" +
      "- **Hi / Hey**: Thân thiện, gần gũi với bạn bè.\n" +
      "- Theo buổi: **Good morning** (sáng), **Good afternoon** (chiều), **Good evening** (tối).",
    examples: [
      { en: "Hello! Nice to meet you.", vi: "Xin chào! Rất vui được gặp bạn." },
      { en: "Hi there, how are you today?", vi: "Chào bạn, hôm nay bạn thế nào?" },
    ],
  },
  {
    vi: ["tạm biệt", "tam biet", "chào tạm biệt", "hẹn gặp lại"],
    en: "Goodbye / Bye / See you later",
    ipa: "/ɡʊdˈbaɪ/ · /baɪ/",
    partOfSpeech: "Thán từ / Cụm từ",
    detail:
      "- **Goodbye**: Lịch sự, chuẩn mực.\n" +
      "- **Bye / Bye-bye**: Thân mật, ngắn gọn.\n" +
      "- **See you later / See you soon**: Hẹn gặp lại bạn sau.",
    examples: [
      { en: "Goodbye! Have a great day.", vi: "Tạm biệt! Chúc bạn một ngày tuyệt vời." },
      { en: "See you tomorrow at school!", vi: "Hẹn gặp lại bạn ngày mai ở trường nhé!" },
    ],
  },
  {
    vi: ["không có gì", "khong co gi", "đừng khách sáo"],
    en: "You're welcome / No problem / My pleasure",
    ipa: "/jʊər ˈwel.kəm/",
    partOfSpeech: "Cụm từ đáp lại lời cảm ơn",
    detail:
      "- **You're welcome**: Phổ biến và lịch sự nhất.\n" +
      "- **No problem / Anytime**: Tự nhiên, thân mật.\n" +
      "- **My pleasure**: Rất hân hạnh (lịch sự).",
    examples: [
      { en: "You're welcome! Glad I could help.", vi: "Không có gì đâu! Rất vui vì giúp được bạn." },
    ],
  },
  {
    vi: ["làm ơn", "lam on", "vui lòng"],
    en: "Please",
    ipa: "/pliːz/",
    partOfSpeech: "Phó từ / Thán từ",
    detail: "Đặt ở đầu hoặc cuối câu nhờ vả để thể hiện sự lịch sự.",
    examples: [{ en: "Could you help me, please?", vi: "Bạn làm ơn giúp mình được không?" }],
  },
  {
    vi: ["chúc mừng sinh nhật", "sinh nhật vui vẻ"],
    en: "Happy Birthday",
    ipa: "/ˈhæp.i ˈbɜːθ.deɪ/",
    partOfSpeech: "Cụm lời chúc",
    detail: "Lời chúc mừng sinh nhật thông dụng nhất trong tiếng Anh.",
    examples: [{ en: "Happy Birthday! Wishing you all the best.", vi: "Chúc mừng sinh nhật! Chúc bạn mọi điều tốt đẹp nhất." }],
  },
  {
    vi: ["chúc mừng năm mới", "năm mới vui vẻ"],
    en: "Happy New Year",
    ipa: "/ˈhæp.i njuː jɪər/",
    partOfSpeech: "Cụm lời chúc",
    detail: "Dùng để chúc mừng năm mới hoặc Tết Nguyên Đán (**Happy Lunar New Year**).",
    examples: [{ en: "Happy New Year to you and your family!", vi: "Chúc mừng năm mới bạn và gia đình!" }],
  },
  {
    vi: ["chúc mừng", "chuc mung"],
    en: "Congratulations",
    ipa: "/kənˌɡrætʃ.əˈleɪ.ʃənz/",
    partOfSpeech: "Danh từ (luôn có -s khi chúc mừng)",
    detail: "Dùng để chúc mừng ai đó đạt thành tích, đỗ kỳ thi hoặc có tin vui.",
    examples: [{ en: "Congratulations on passing the exam!", vi: "Chúc mừng bạn đã vượt qua kỳ thi!" }],
  },
  {
    vi: ["chúc may mắn", "may mắn"],
    en: "Good luck / Luck",
    ipa: "/ɡʊd lʌk/",
    partOfSpeech: "Cụm từ / Danh từ",
    detail: "**Good luck** (chúc may mắn), **Lucky** (tính từ: may mắn).",
    examples: [{ en: "Good luck with your test tomorrow!", vi: "Chúc bạn may mắn trong bài kiểm tra ngày mai nhé!" }],
  },
  {
    vi: ["ngủ ngon", "ngu ngon", "chúc ngủ ngon"],
    en: "Good night / Sweet dreams",
    ipa: "/ɡʊd naɪt/",
    partOfSpeech: "Cụm lời chúc",
    detail: "Dùng trước khi đi ngủ vào buổi tối.",
    examples: [{ en: "Good night! Sleep well.", vi: "Chúc ngủ ngon! Ngủ thật ngon nhé." }],
  },
  {
    vi: ["chào buổi sáng", "buổi sáng tốt lành"],
    en: "Good morning",
    ipa: "/ɡʊd ˈmɔː.nɪŋ/",
    partOfSpeech: "Cụm chào hỏi",
    detail: "Dùng để chào hỏi vào buổi sáng (trước 12 giờ trưa).",
    examples: [{ en: "Good morning, everyone!", vi: "Chào buổi sáng mọi người!" }],
  },
  {
    vi: ["yêu", "tình yêu", "thương"],
    en: "Love",
    ipa: "/lʌv/",
    partOfSpeech: "Động từ / Danh từ",
    detail: "Diễn tả tình yêu thương (gia đình, bạn bè, đôi lứa, đam mê).",
    examples: [
      { en: "I love my family.", vi: "Tôi yêu gia đình mình." },
      { en: "I love learning English.", vi: "Tôi rất thích học tiếng Anh." },
    ],
  },
  {
    vi: ["thích", "yêu thích"],
    en: "Like / Enjoy / Be fond of",
    ipa: "/laɪk/ · /ɪnˈdʒɔɪ/",
    partOfSpeech: "Động từ",
    detail: "**Like** (thích nói chung), **Enjoy + V-ing** (tận hưởng, rất thích làm gì).",
    examples: [{ en: "I like listening to music.", vi: "Tôi thích nghe nhạc." }],
  },
  {
    vi: ["ghét", "căm ghét"],
    en: "Hate / Dislike",
    ipa: "/heɪt/",
    partOfSpeech: "Động từ",
    detail: "**Hate** mang sắc thái mạnh hơn **Dislike** (không thích).",
    examples: [{ en: "I hate waking up early on rainy days.", vi: "Tôi ghét phải dậy sớm vào những ngày mưa." }],
  },
  {
    vi: ["vui", "vui vẻ", "hạnh phúc"],
    en: "Happy / Joyful / Cheerful",
    ipa: "/ˈhæp.i/",
    partOfSpeech: "Tính từ (Adjective)",
    detail: "**Happy** là từ thông dụng nhất cho cả vui vẻ và hạnh phúc. Danh từ là **Happiness**.",
    examples: [{ en: "I feel very happy today.", vi: "Hôm nay tôi cảm thấy rất vui." }],
  },
  {
    vi: ["buồn", "buồn bã"],
    en: "Sad / Unhappy",
    ipa: "/sæd/",
    partOfSpeech: "Tính từ (Adjective)",
    detail: "**Sad** dùng phổ biến nhất. Danh từ là **Sadness**.",
    examples: [{ en: "Don't be sad, everything will be okay.", vi: "Đừng buồn nữa, mọi chuyện rồi sẽ ổn thôi." }],
  },
  {
    vi: ["tức giận", "giận dữ", "giận", "bực mình"],
    en: "Angry / Mad / Upset",
    ipa: "/ˈæŋ.ɡri/",
    partOfSpeech: "Tính từ",
    detail: "**Angry with someone** (giận ai), **Angry about something** (giận về chuyện gì).",
    examples: [{ en: "Please don't be angry with me.", vi: "Làm ơn đừng giận mình nhé." }],
  },
  {
    vi: ["lo lắng", "lo âu"],
    en: "Worried / Anxious",
    ipa: "/ˈwʌr.id/",
    partOfSpeech: "Tính từ",
    detail: "**Worried about...** (lo lắng về điều gì). Động từ gốc: **Worry**.",
    examples: [{ en: "She is worried about the upcoming exam.", vi: "Cô ấy đang lo lắng về kỳ thi sắp tới." }],
  },
  {
    vi: ["sợ", "sợ hãi"],
    en: "Afraid / Scared / Fear",
    ipa: "/əˈfreɪd/ · /skeəd/",
    partOfSpeech: "Tính từ / Danh từ",
    detail: "**Be afraid of / Be scared of** (sợ cái gì đó).",
    examples: [{ en: "He is not afraid of failure.", vi: "Cậu ấy không sợ thất bại." }],
  },
  {
    vi: ["tự hào"],
    en: "Proud",
    ipa: "/praʊd/",
    partOfSpeech: "Tính từ",
    detail: "**Be proud of...** (tự hào về...). Danh từ: **Pride**.",
    examples: [{ en: "My parents are proud of me.", vi: "Bố mẹ rất tự hào về tôi." }],
  },
  {
    vi: ["tự tin"],
    en: "Confident",
    ipa: "/ˈkɒn.fɪ.dənt/",
    partOfSpeech: "Tính từ",
    detail: "Danh từ là **Confidence** (sự tự tin).",
    examples: [{ en: "Be confident when speaking English!", vi: "Hãy tự tin khi nói tiếng Anh nhé!" }],
  },
  {
    vi: ["cố gắng", "nỗ lực"],
    en: "Try / Make an effort / Strive",
    ipa: "/traɪ/ · /ˈef.ət/",
    partOfSpeech: "Động từ / Cụm động từ",
    detail: "**Try one's best** nghĩa là cố gắng hết sức.",
    examples: [{ en: "I will try my best to get 10 points.", vi: "Mình sẽ cố gắng hết sức để đạt điểm 10." }],
  },
  {
    vi: ["thành công"],
    en: "Success (danh từ) / Succeed (động từ) / Successful (tính từ)",
    ipa: "/səkˈses/ · /səkˈsiːd/",
    partOfSpeech: "Danh từ / Động từ / Tính từ",
    detail: "Ví dụ: **Succeed in doing something** (thành công trong việc gì).",
    examples: [{ en: "Hard work leads to success.", vi: "Chăm chỉ sẽ dẫn tới thành công." }],
  },
  {
    vi: ["thất bại"],
    en: "Fail (động từ) / Failure (danh từ)",
    ipa: "/feɪl/ · /ˈfeɪ.ljər/",
    partOfSpeech: "Động từ / Danh từ",
    detail: "Cụm hay gặp: **Failure is the mother of success** (Thất bại là mẹ thành công).",
    examples: [{ en: "Never give up after a failure.", vi: "Đừng bao giờ bỏ cuộc sau một thất bại." }],
  },
  {
    vi: ["hy vọng", "hi vọng"],
    en: "Hope",
    ipa: "/həʊp/",
    partOfSpeech: "Động từ / Danh từ",
    detail: "**Hope + mệnh đề** hoặc **Hope to V**.",
    examples: [{ en: "I hope to see you again soon.", vi: "Tôi hy vọng sẽ sớm gặp lại bạn." }],
  },
  {
    vi: ["ước mơ", "giấc mơ"],
    en: "Dream",
    ipa: "/driːm/",
    partOfSpeech: "Danh từ / Động từ",
    detail: "**Dream of / about...** (mơ ước về...).",
    examples: [{ en: "Follow your dreams!", vi: "Hãy theo đuổi ước mơ của bạn!" }],
  },
  {
    vi: ["tha thứ"],
    en: "Forgive",
    ipa: "/fəˈɡɪv/",
    partOfSpeech: "Động từ (forgive - forgave - forgiven)",
    detail: "Danh từ là **Forgiveness** (sự tha thứ).",
    examples: [{ en: "Please forgive me for being late.", vi: "Xin hãy tha thứ cho tôi vì đã đến muộn." }],
  },
  {
    vi: ["giúp đỡ", "giúp"],
    en: "Help / Assist / Support",
    ipa: "/help/",
    partOfSpeech: "Động từ / Danh từ",
    detail: "**Help someone (to) do something**.",
    examples: [{ en: "Can you help me with this exercise?", vi: "Bạn giúp mình làm bài tập này được không?" }],
  },
  {
    vi: ["hiểu"],
    en: "Understand",
    ipa: "/ˌʌn.dəˈstænd/",
    partOfSpeech: "Động từ (understand - understood - understood)",
    detail: "Tính từ: **Understandable** (có thể hiểu được).",
    examples: [{ en: "Do you understand this lesson?", vi: "Bạn có hiểu bài học này không?" }],
  },
  {
    vi: ["biết"],
    en: "Know",
    ipa: "/nəʊ/",
    partOfSpeech: "Động từ (know - knew - known)",
    detail: "Danh từ: **Knowledge** (kiến thức).",
    examples: [{ en: "I don't know the answer yet.", vi: "Tôi vẫn chưa biết đáp án." }],
  },
  {
    vi: ["nhớ"],
    en: "Remember (nhớ lại) / Miss (nhớ nhung)",
    ipa: "/rɪˈmem.bər/ · /mɪs/",
    partOfSpeech: "Động từ",
    detail: "**Remember** dùng cho ghi nhớ kiến thức/việc cần làm; **Miss** dùng khi nhớ người thân, quê hương.",
    examples: [
      { en: "Remember to do your homework.", vi: "Nhớ làm bài tập về nhà nhé." },
      { en: "I miss my hometown.", vi: "Tôi nhớ quê hương mình." },
    ],
  },
  {
    vi: ["quên"],
    en: "Forget",
    ipa: "/fəˈɡet/",
    partOfSpeech: "Động từ (forget - forgot - forgotten)",
    detail: "**Forget to V** (quên phải làm gì); **Forget V-ing** (quên đã từng làm gì).",
    examples: [{ en: "Don't forget to bring your pen.", vi: "Đừng quên mang bút nhé." }],
  },
  {
    vi: ["học", "học tập"],
    en: "Study / Learn",
    ipa: "/ˈstʌd.i/ · /lɜːn/",
    partOfSpeech: "Động từ",
    detail: "**Study** nhấn mạnh quá trình học bài/môn học; **Learn** nhấn mạnh tiếp thu kỹ năng, kiến thức mới.",
    examples: [{ en: "She studies hard every evening.", vi: "Cô ấy học hành chăm chỉ mỗi tối." }],
  },
  {
    vi: ["dạy", "giảng dạy"],
    en: "Teach",
    ipa: "/tiːtʃ/",
    partOfSpeech: "Động từ (teach - taught - taught)",
    detail: "Người dạy là **Teacher**.",
    examples: [{ en: "Mr. Nam teaches Mathematics.", vi: "Thầy Nam dạy môn Toán." }],
  },
  {
    vi: ["học sinh", "sinh viên"],
    en: "Student / Pupil",
    ipa: "/ˈstjuː.dənt/",
    partOfSpeech: "Danh từ",
    detail: "**Pupil** thường dùng cho học sinh tiểu học; **Student** dùng cho mọi cấp học & đại học.",
    examples: [{ en: "I am a high school student.", vi: "Tôi là học sinh trung học phổ thông." }],
  },
  {
    vi: ["giáo viên", "thầy giáo", "cô giáo"],
    en: "Teacher",
    ipa: "/ˈtiː.tʃər/",
    partOfSpeech: "Danh từ",
    detail: "Giáo sư đại học gọi là **Professor**, gia sư là **Tutor**.",
    examples: [{ en: "Our English teacher is very kind.", vi: "Cô giáo tiếng Anh của chúng tôi rất tốt bụng." }],
  },
  {
    vi: ["trường học", "ngôi trường", "trường"],
    en: "School",
    ipa: "/skuːl/",
    partOfSpeech: "Danh từ",
    detail: "Cụm hay gặp: **Go to school** (đi học), **High school** (trường THPT).",
    examples: [{ en: "My school is very big and clean.", vi: "Trường của tôi rất lớn và sạch sẽ." }],
  },
  {
    vi: ["lớp học"],
    en: "Class / Classroom",
    ipa: "/klɑːs/ · /ˈklɑːs.ruːm/",
    partOfSpeech: "Danh từ",
    detail: "**Class** là tập thể lớp hoặc tiết học; **Classroom** là phòng học.",
    examples: [{ en: "There are 40 students in my class.", vi: "Có 40 học sinh trong lớp của tôi." }],
  },
  {
    vi: ["bạn bè", "người bạn", "bạn"],
    en: "Friend",
    ipa: "/frend/",
    partOfSpeech: "Danh từ",
    detail: "**Best friend** (bạn thân), **Friendship** (tình bạn), **Friendly** (thân thiện).",
    examples: [{ en: "Minh is my best friend.", vi: "Minh là bạn thân nhất của tôi." }],
  },
  {
    vi: ["gia đình"],
    en: "Family",
    ipa: "/ˈfæm.əl.i/",
    partOfSpeech: "Danh từ",
    detail: "Số nhiều là **Families**.",
    examples: [{ en: "I live with my family in Hanoi.", vi: "Tôi sống cùng gia đình ở Hà Nội." }],
  },
  {
    vi: ["bố", "cha", "ba"],
    en: "Father / Dad",
    ipa: "/ˈfɑː.ðər/ · /dæd/",
    partOfSpeech: "Danh từ",
    detail: "**Father** trang trọng; **Dad / Daddy** thân mật.",
    examples: [{ en: "My father works as an engineer.", vi: "Bố tôi làm nghề kỹ sư." }],
  },
  {
    vi: ["mẹ", "má"],
    en: "Mother / Mom / Mum",
    ipa: "/ˈmʌð.ər/ · /mɒm/",
    partOfSpeech: "Danh từ",
    detail: "**Mom** (Anh-Mỹ), **Mum** (Anh-Anh), **Mother** (trang trọng).",
    examples: [{ en: "My mother cooks delicious meals.", vi: "Mẹ tôi nấu ăn rất ngon." }],
  },
  {
    vi: ["anh trai", "em trai"],
    en: "Brother (older brother / younger brother)",
    ipa: "/ˈbrʌð.ər/",
    partOfSpeech: "Danh từ",
    detail: "Anh trai: **Older/Elder brother**; Em trai: **Younger/Little brother**.",
    examples: [{ en: "I have one younger brother.", vi: "Tôi có một người em trai." }],
  },
  {
    vi: ["chị gái", "em gái"],
    en: "Sister (older sister / younger sister)",
    ipa: "/ˈsɪs.tər/",
    partOfSpeech: "Danh từ",
    detail: "Chị gái: **Older/Elder sister**; Em gái: **Younger/Little sister**.",
    examples: [{ en: "My older sister is at university.", vi: "Chị gái tôi đang học đại học." }],
  },
  {
    vi: ["ông", "ông nội", "ông ngoại"],
    en: "Grandfather / Grandpa",
    ipa: "/ˈɡræn.fɑː.ðər/",
    partOfSpeech: "Danh từ",
    detail: "Ông bà nói chung: **Grandparents**.",
    examples: [{ en: "My grandfather loves gardening.", vi: "Ông tôi rất thích làm vườn." }],
  },
  {
    vi: ["bà", "bà nội", "bà ngoại"],
    en: "Grandmother / Grandma",
    ipa: "/ˈɡræn.mʌð.ər/",
    partOfSpeech: "Danh từ",
    detail: "Gọi thân mật: **Grandma / Granny**.",
    examples: [{ en: "My grandmother tells great stories.", vi: "Bà tôi kể chuyện rất hay." }],
  },
  {
    vi: ["con mèo", "mèo"],
    en: "Cat",
    ipa: "/kæt/",
    partOfSpeech: "Danh từ",
    detail: "Mèo con gọi là **Kitten**.",
    examples: [{ en: "The cat is sleeping on the sofa.", vi: "Con mèo đang ngủ trên ghế sô-pha." }],
  },
  {
    vi: ["con chó", "chó"],
    en: "Dog",
    ipa: "/dɒɡ/",
    partOfSpeech: "Danh từ",
    detail: "Chó con gọi là **Puppy**.",
    examples: [{ en: "Dogs are loyal animals.", vi: "Chó là loài vật trung thành." }],
  },
  {
    vi: ["con chim", "chim"],
    en: "Bird",
    ipa: "/bɜːd/",
    partOfSpeech: "Danh từ",
    detail: "Số nhiều: **Birds**.",
    examples: [{ en: "Birds are singing in the morning.", vi: "Những chú chim đang hót vào buổi sáng." }],
  },
  {
    vi: ["con cá", "cá"],
    en: "Fish",
    ipa: "/fɪʃ/",
    partOfSpeech: "Danh từ",
    detail: "Lưu ý: số nhiều của **fish** vẫn là **fish**.",
    examples: [{ en: "There are many colorful fish in the sea.", vi: "Có rất nhiều cá đầy màu sắc dưới biển." }],
  },
  {
    vi: ["bông hoa", "hoa"],
    en: "Flower",
    ipa: "/ˈflaʊ.ər/",
    partOfSpeech: "Danh từ",
    detail: "Hoa nở: **Bloom / Blossom**.",
    examples: [{ en: "The flowers look so fresh.", vi: "Những bông hoa trông thật tươi tắn." }],
  },
  {
    vi: ["cây", "cây cối"],
    en: "Tree / Plant",
    ipa: "/triː/ · /plɑːnt/",
    partOfSpeech: "Danh từ",
    detail: "**Tree** dùng cho cây thân gỗ lớn; **Plant** dùng cho thực vật nói chung.",
    examples: [{ en: "Planting trees helps protect our environment.", vi: "Trồng cây giúp bảo vệ môi trường." }],
  },
  {
    vi: ["mặt trời"],
    en: "Sun",
    ipa: "/sʌn/",
    partOfSpeech: "Danh từ",
    detail: "Thường đi với mạo từ **the**: **The sun**.",
    examples: [{ en: "The sun rises in the east.", vi: "Mặt trời mọc ở hướng đông." }],
  },
  {
    vi: ["mặt trăng", "trăng"],
    en: "Moon",
    ipa: "/muːn/",
    partOfSpeech: "Danh từ",
    detail: "Ánh trăng: **Moonlight**; Trăng tròn: **Full moon**.",
    examples: [{ en: "The moon is very bright tonight.", vi: "Tối nay mặt trăng rất sáng." }],
  },
  {
    vi: ["ngôi sao", "sao"],
    en: "Star",
    ipa: "/stɑːr/",
    partOfSpeech: "Danh từ",
    detail: "Bầu trời đầy sao: **Starry sky**.",
    examples: [{ en: "Look at the stars in the sky!", vi: "Hãy nhìn những ngôi sao trên bầu trời kìa!" }],
  },
  {
    vi: ["bầu trời", "trời"],
    en: "Sky",
    ipa: "/skaɪ/",
    partOfSpeech: "Danh từ",
    detail: "Thường dùng: **In the sky** (trên bầu trời).",
    examples: [{ en: "The sky is blue today.", vi: "Hôm nay bầu trời thật xanh." }],
  },
  {
    vi: ["mưa", "cơn mưa"],
    en: "Rain",
    ipa: "/reɪn/",
    partOfSpeech: "Danh từ / Động từ",
    detail: "Tính từ có mưa: **Rainy**; Mưa to: **Heavy rain**.",
    examples: [{ en: "It is raining outside.", vi: "Ngoài trời đang mưa." }],
  },
  {
    vi: ["nắng", "ánh nắng"],
    en: "Sunshine / Sunny",
    ipa: "/ˈsʌn.ʃaɪn/ · /ˈsʌn.i/",
    partOfSpeech: "Danh từ / Tính từ",
    detail: "**It is sunny** = Trời có nắng.",
    examples: [{ en: "It's a bright sunny day.", vi: "Hôm nay là một ngày nắng đẹp." }],
  },
  {
    vi: ["nước"],
    en: "Water",
    ipa: "/ˈwɔː.tər/",
    partOfSpeech: "Danh từ không đếm được / Động từ (tưới cây)",
    detail: "Nước uống: **Drinking water**.",
    examples: [{ en: "Drink enough water every day.", vi: "Hãy uống đủ nước mỗi ngày." }],
  },
  {
    vi: ["cơm", "gạo"],
    en: "Rice",
    ipa: "/raɪs/",
    partOfSpeech: "Danh từ không đếm được",
    detail: "Dùng chung cho cả gạo và cơm chín (**cooked rice**).",
    examples: [{ en: "Vietnamese people eat rice every day.", vi: "Người Việt Nam ăn cơm mỗi ngày." }],
  },
  {
    vi: ["ngôi nhà", "nhà"],
    en: "House / Home",
    ipa: "/haʊs/ · /həʊm/",
    partOfSpeech: "Danh từ",
    detail: "**House** chỉ kiến trúc ngôi nhà; **Home** chỉ tổ ấm, gia đình.",
    examples: [{ en: "Home sweet home.", vi: "Không đâu bằng nhà mình." }],
  },
  {
    vi: ["quyển sách", "sách"],
    en: "Book",
    ipa: "/bʊk/",
    partOfSpeech: "Danh từ / Động từ (đặt chỗ)",
    detail: "Sách giáo khoa: **Textbook**; Vở ghi: **Notebook**.",
    examples: [{ en: "Reading books widens our knowledge.", vi: "Đọc sách mở rộng kiến thức của chúng ta." }],
  },
  {
    vi: ["bút", "cây bút", "bút mực", "bút chì"],
    en: "Pen (bút mực/bi) / Pencil (bút chì)",
    ipa: "/pen/ · /ˈpen.səl/",
    partOfSpeech: "Danh từ",
    detail: "Hộp bút: **Pencil case**.",
    examples: [{ en: "May I borrow your pen?", vi: "Mình mượn cây bút của bạn được không?" }],
  },
  {
    vi: ["máy tính"],
    en: "Computer / Laptop",
    ipa: "/kəmˈpjuː.tər/",
    partOfSpeech: "Danh từ",
    detail: "Máy tính để bàn: **Desktop**; Máy tính xách tay: **Laptop**; Máy tính bỏ túi: **Calculator**.",
    examples: [{ en: "I use my computer to study online.", vi: "Tôi dùng máy tính để học trực tuyến." }],
  },
  {
    vi: ["điện thoại"],
    en: "Phone / Smartphone / Telephone",
    ipa: "/fəʊn/",
    partOfSpeech: "Danh từ",
    detail: "Điện thoại thông minh: **Smartphone**.",
    examples: [{ en: "Call me on my phone later.", vi: "Lát nữa gọi điện cho mình nhé." }],
  },
  {
    vi: ["xe đạp"],
    en: "Bicycle / Bike",
    ipa: "/ˈbaɪ.sɪ.kəl/ · /baɪk/",
    partOfSpeech: "Danh từ",
    detail: "Đi xe đạp: **Ride a bike**.",
    examples: [{ en: "I go to school by bicycle.", vi: "Tôi đi học bằng xe đạp." }],
  },
  {
    vi: ["ô tô", "xe hơi", "xe ô tô"],
    en: "Car",
    ipa: "/kɑːr/",
    partOfSpeech: "Danh từ",
    detail: "Lái ô tô: **Drive a car**.",
    examples: [{ en: "My dad drives a blue car.", vi: "Bố tôi lái một chiếc ô tô màu xanh." }],
  },
  {
    vi: ["máy bay"],
    en: "Airplane / Plane / Aeroplane",
    ipa: "/ˈeə.pleɪn/",
    partOfSpeech: "Danh từ",
    detail: "**Airplane** (Anh-Mỹ), **Aeroplane** (Anh-Anh), **Plane** (ngắn gọn).",
    examples: [{ en: "The plane took off on time.", vi: "Máy bay đã cất cánh đúng giờ." }],
  },
  {
    vi: ["bệnh viện"],
    en: "Hospital",
    ipa: "/ˈhɒs.pɪ.təl/",
    partOfSpeech: "Danh từ",
    detail: "Bác sĩ: **Doctor**; Y tá: **Nurse**.",
    examples: [{ en: "My aunt works as a doctor in a hospital.", vi: "Cô tôi làm bác sĩ ở bệnh viện." }],
  },
  {
    vi: ["thời gian"],
    en: "Time",
    ipa: "/taɪm/",
    partOfSpeech: "Danh từ",
    detail: "Đúng giờ: **On time**; Kịp lúc: **In time**.",
    examples: [{ en: "Time flies when you're having fun.", vi: "Thời gian trôi nhanh khi bạn vui." }],
  },
  {
    vi: ["tiền", "tiền bạc"],
    en: "Money",
    ipa: "/ˈmʌn.i/",
    partOfSpeech: "Danh từ không đếm được",
    detail: "Tiết kiệm tiền: **Save money**.",
    examples: [{ en: "Money cannot buy true happiness.", vi: "Tiền không thể mua được hạnh phúc đích thực." }],
  },
  {
    vi: ["sức khỏe"],
    en: "Health",
    ipa: "/helθ/",
    partOfSpeech: "Danh từ",
    detail: "Tính từ khỏe mạnh: **Healthy**.",
    examples: [{ en: "Health is more important than wealth.", vi: "Sức khỏe quan trọng hơn tiền bạc." }],
  },
  {
    vi: ["môi trường"],
    en: "Environment",
    ipa: "/ɪnˈvaɪ.rən.mənt/",
    partOfSpeech: "Danh từ",
    detail: "Tính từ: **Environmental** (thuộc về môi trường).",
    examples: [{ en: "We must protect the environment.", vi: "Chúng ta phải bảo vệ môi trường." }],
  },
  {
    vi: ["công nghệ"],
    en: "Technology",
    ipa: "/tekˈnɒl.ə.dʒi/",
    partOfSpeech: "Danh từ",
    detail: "Trí tuệ nhân tạo: **Artificial Intelligence (AI)**.",
    examples: [{ en: "Modern technology makes life easier.", vi: "Công nghệ hiện đại làm cuộc sống dễ dàng hơn." }],
  },
  {
    vi: ["toán học", "môn toán"],
    en: "Mathematics / Math / Maths",
    ipa: "/ˌmæθˈmæt.ɪks/ · /mæθ/",
    partOfSpeech: "Danh từ",
    detail: "**Math** (Anh-Mỹ), **Maths** (Anh-Anh).",
    examples: [{ en: "Math is my favorite subject.", vi: "Toán học là môn học yêu thích của tôi." }],
  },
  {
    vi: ["vật lý", "môn lý"],
    en: "Physics",
    ipa: "/ˈfɪz.ɪks/",
    partOfSpeech: "Danh từ (chia động từ số ít)",
    detail: "Lưu ý dù có -s nhưng luôn đi với động từ số ít (**Physics is...**).",
    examples: [{ en: "Physics helps us understand how the universe works.", vi: "Vật lý giúp chúng ta hiểu vũ trụ vận hành thế nào." }],
  },
  {
    vi: ["hóa học", "môn hóa"],
    en: "Chemistry",
    ipa: "/ˈkem.ɪ.stri/",
    partOfSpeech: "Danh từ",
    detail: "Chất hóa học: **Chemical**.",
    examples: [{ en: "We have a Chemistry lab today.", vi: "Hôm nay chúng tôi có tiết thực hành Hóa." }],
  },
  {
    vi: ["sinh học", "môn sinh"],
    en: "Biology",
    ipa: "/baɪˈɒl.ə.dʒi/",
    partOfSpeech: "Danh từ",
    detail: "Tế bào: **Cell**; Quang hợp: **Photosynthesis**.",
    examples: [{ en: "Biology studies living organisms.", vi: "Sinh học nghiên cứu các sinh vật sống." }],
  },
  {
    vi: ["lịch sử", "môn sử"],
    en: "History",
    ipa: "/ˈhɪs.tər.i/",
    partOfSpeech: "Danh từ",
    detail: "Tính từ: **Historical** (thuộc lịch sử) / **Historic** (mang tính lịch sử trọng đại).",
    examples: [{ en: "History teaches us valuable lessons.", vi: "Lịch sử dạy cho chúng ta những bài học quý giá." }],
  },
  {
    vi: ["địa lý", "môn địa"],
    en: "Geography",
    ipa: "/dʒiˈɒɡ.rə.fi/",
    partOfSpeech: "Danh từ",
    detail: "Bản đồ: **Map**; Lục địa: **Continent**.",
    examples: [{ en: "She got an A in Geography.", vi: "Cô ấy đạt điểm A môn Địa lý." }],
  },
  {
    vi: ["văn học", "ngữ văn", "môn văn"],
    en: "Literature",
    ipa: "/ˈlɪt.ər.ə.tʃər/",
    partOfSpeech: "Danh từ",
    detail: "Bài thơ: **Poem**; Tiểu thuyết: **Novel**.",
    examples: [{ en: "I enjoy reading Vietnamese literature.", vi: "Tôi thích đọc văn học Việt Nam." }],
  },
  {
    vi: ["tiếng anh", "môn tiếng anh"],
    en: "English",
    ipa: "/ˈɪŋ.ɡlɪʃ/",
    partOfSpeech: "Danh từ / Tính từ",
    detail: "Ngôn ngữ quốc tế phổ biến nhất thế giới.",
    examples: [{ en: "Practicing English every day builds fluency.", vi: "Luyện tiếng Anh mỗi ngày giúp nói trôi chảy." }],
  },
  {
    vi: ["đẹp", "xinh đẹp"],
    en: "Beautiful / Pretty / Gorgeous",
    ipa: "/ˈbjuː.tɪ.fəl/",
    partOfSpeech: "Tính từ",
    detail: "**Beautiful** (đẹp toàn diện), **Pretty** (xinh xắn), **Handsome** (đẹp trai).",
    examples: [{ en: "What a beautiful sunset!", vi: "Hoàng hôn thật đẹp!" }],
  },
  {
    vi: ["tốt", "giỏi", "tuyệt vời"],
    en: "Good / Great / Excellent / Wonderful",
    ipa: "/ɡʊd/ · /ɡreɪt/",
    partOfSpeech: "Tính từ",
    detail: "Cấp so sánh hơn: **Better**; So sánh nhất: **Best**.",
    examples: [{ en: "You did a great job!", vi: "Bạn làm tốt lắm!" }],
  },
  {
    vi: ["thông minh"],
    en: "Smart / Intelligent / Clever",
    ipa: "/smɑːt/ · /ɪnˈtel.ɪ.dʒənt/",
    partOfSpeech: "Tính từ",
    detail: "Trí thông minh: **Intelligence**.",
    examples: [{ en: "He is a very smart student.", vi: "Cậu ấy là một học sinh rất thông minh." }],
  },
  {
    vi: ["chăm chỉ"],
    en: "Hard-working / Diligent",
    ipa: "/ˌhɑːdˈwɜː.kɪŋ/",
    partOfSpeech: "Tính từ",
    detail: "Làm việc chăm chỉ: **Work hard**.",
    examples: [{ en: "She is hard-working and polite.", vi: "Cô ấy rất chăm chỉ và lễ phép." }],
  },
  {
    vi: ["hôm nay"],
    en: "Today",
    ipa: "/təˈdeɪ/",
    partOfSpeech: "Trạng từ / Danh từ",
    detail: "Tối nay: **Tonight**.",
    examples: [{ en: "What day is it today?", vi: "Hôm nay là thứ mấy?" }],
  },
  {
    vi: ["ngày mai"],
    en: "Tomorrow",
    ipa: "/təˈmɒr.əʊ/",
    partOfSpeech: "Trạng từ / Danh từ",
    detail: "Ngày kia: **The day after tomorrow**.",
    examples: [{ en: "We have a trip tomorrow.", vi: "Ngày mai chúng tôi có chuyến đi chơi." }],
  },
  {
    vi: ["hôm qua"],
    en: "Yesterday",
    ipa: "/ˈjes.tə.deɪ/",
    partOfSpeech: "Trạng từ / Danh từ",
    detail: "Hôm kia: **The day before yesterday**.",
    examples: [{ en: "I finished my homework yesterday.", vi: "Tôi đã làm xong bài tập từ hôm qua." }],
  },
  {
    vi: ["tình bạn"],
    en: "Friendship",
    ipa: "/ˈfrend.ʃɪp/",
    partOfSpeech: "Danh từ",
    detail: "Ghép từ **Friend** + hậu tố **-ship**.",
    examples: [{ en: "True friendship lasts forever.", vi: "Tình bạn chân thành sẽ bền lâu mãi mãi." }],
  },
  {
    vi: ["hòa bình"],
    en: "Peace",
    ipa: "/piːs/",
    partOfSpeech: "Danh từ",
    detail: "Tính từ yên bình: **Peaceful**.",
    examples: [{ en: "Everyone wishes to live in peace.", vi: "Ai cũng mong muốn được sống trong hòa bình." }],
  },
  {
    vi: ["dũng cảm", "can đảm"],
    en: "Brave / Courageous",
    ipa: "/breɪv/",
    partOfSpeech: "Tính từ",
    detail: "Lòng dũng cảm: **Bravery / Courage**.",
    examples: [{ en: "Firefighters are very brave.", vi: "Những người lính cứu hỏa rất dũng cảm." }],
  },
  {
    vi: ["trung thực", "thật thà"],
    en: "Honest",
    ipa: "/ˈɒn.ɪst/",
    partOfSpeech: "Tính từ (chữ h đầu câm)",
    detail: "Chú ý phát âm chữ **h** câm (/ˈɒn.ɪst/), nên đi với **an** (**an honest person**).",
    examples: [{ en: "To be honest, I really like this idea.", vi: "Thành thật mà nói, tôi rất thích ý tưởng này." }],
  },
  {
    vi: ["lịch sự", "lễ phép"],
    en: "Polite",
    ipa: "/pəˈlaɪt/",
    partOfSpeech: "Tính từ",
    detail: "Trái nghĩa: **Impolite / Rude** (bất lịch sự).",
    examples: [{ en: "Always be polite to elders.", vi: "Hãy luôn lễ phép với người lớn tuổi." }],
  },
  {
    vi: ["tử tế", "tốt bụng"],
    en: "Kind / Generous",
    ipa: "/kaɪnd/",
    partOfSpeech: "Tính từ",
    detail: "Lòng tốt: **Kindness**.",
    examples: [{ en: "It's very kind of you to help.", vi: "Bạn thật tốt bụng khi đã giúp đỡ." }],
  },
  {
    vi: ["bảo vệ"],
    en: "Protect",
    ipa: "/prəˈtekt/",
    partOfSpeech: "Động từ",
    detail: "**Protect A from B** (bảo vệ A khỏi B). Danh từ: **Protection**.",
    examples: [{ en: "Wear sunscreen to protect your skin.", vi: "Hãy bôi kem chống nắng để bảo vệ da." }],
  },
  {
    vi: ["chia sẻ"],
    en: "Share",
    ipa: "/ʃeər/",
    partOfSpeech: "Động từ / Danh từ",
    detail: "**Share something with someone** (chia sẻ cái gì với ai).",
    examples: [{ en: "Let's share our notes before the test.", vi: "Hãy cùng chia sẻ vở ghi trước giờ kiểm tra nhé." }],
  },
  {
    vi: ["kiên trì", "kiên nhẫn"],
    en: "Patient / Persistent",
    ipa: "/ˈpeɪ.ʃənt/ · /pəˈsɪs.tənt/",
    partOfSpeech: "Tính từ",
    detail: "**Patient** là kiên nhẫn (cũng có nghĩa là bệnh nhân khi là danh từ); **Persistent** là bền bỉ kiên trì.",
    examples: [{ en: "Be patient, success takes time.", vi: "Hãy kiên nhẫn, thành công cần có thời gian." }],
  },
  {
    vi: ["tôi yêu bạn", "anh yêu em", "em yêu anh"],
    en: "I love you",
    ipa: "/aɪ lʌv juː/",
    partOfSpeech: "Câu giao tiếp",
    detail: "Cách bày tỏ tình cảm trực tiếp và phổ biến nhất trong tiếng Anh.",
    examples: [{ en: "I love you to the moon and back.", vi: "Tôi yêu bạn rất nhiều." }],
  },
  {
    vi: ["rất vui được gặp bạn"],
    en: "Nice to meet you / Pleased to meet you",
    ipa: "/naɪs tuː miːt juː/",
    partOfSpeech: "Câu chào hỏi khi mới quen",
    detail: "Người đối diện thường đáp lại: **Nice to meet you, too!**",
    examples: [{ en: "Hi, I'm Lan. Nice to meet you!", vi: "Chào bạn, mình là Lan. Rất vui được gặp bạn!" }],
  },
  {
    vi: ["bạn khỏe không"],
    en: "How are you? / How are you doing?",
    ipa: "/haʊ ɑːr juː/",
    partOfSpeech: "Câu hỏi thăm sức khỏe",
    detail: "Cách đáp tự nhiên: **I'm doing great, thanks! And you?**",
    examples: [{ en: "How are you doing today?", vi: "Hôm nay bạn thế nào?" }],
  },
  {
    vi: ["nước lọc", "nước uống"],
    en: "Drinking water / Pure water",
    ipa: "/ˈdrɪŋ.kɪŋ ˈwɔː.tər/",
    partOfSpeech: "Cụm danh từ",
    detail: "Nước khoáng: **Mineral water**.",
    examples: [{ en: "Can I have a bottle of water?", vi: "Cho mình xin một chai nước được không?" }],
  },
  {
    vi: ["đói", "đói bụng"],
    en: "Hungry",
    ipa: "/ˈhʌŋ.ɡri/",
    partOfSpeech: "Tính từ",
    detail: "Rất đói (thân mật): **Starving**.",
    examples: [{ en: "I'm so hungry, let's have lunch!", vi: "Mình đói quá rồi, đi ăn trưa thôi!" }],
  },
  {
    vi: ["khát", "khát nước"],
    en: "Thirsty",
    ipa: "/ˈθɜː.sti/",
    partOfSpeech: "Tính từ",
    detail: "Rất khát: **Very thirsty / Parched**.",
    examples: [{ en: "I feel thirsty after running.", vi: "Tôi thấy khát nước sau khi chạy bộ." }],
  },
  {
    vi: ["mệt", "mệt mỏi"],
    en: "Tired / Exhausted",
    ipa: "/taɪəd/",
    partOfSpeech: "Tính từ",
    detail: "**Exhausted** nghĩa là kiệt sức, rất mệt.",
    examples: [{ en: "You look tired, take some rest.", vi: "Trông bạn hơi mệt đấy, nghỉ ngơi chút đi." }],
  },
  {
    vi: ["nóng"],
    en: "Hot / Warm",
    ipa: "/hɒt/",
    partOfSpeech: "Tính từ",
    detail: "**Warm** là ấm áp; **Hot** là nóng.",
    examples: [{ en: "It is very hot in summer.", vi: "Mùa hè trời rất nóng." }],
  },
  {
    vi: ["lạnh"],
    en: "Cold / Chilly / Cool",
    ipa: "/kəʊld/",
    partOfSpeech: "Tính từ",
    detail: "**Cool** là mát mẻ; **Chilly** là se lạnh; **Cold** là lạnh.",
    examples: [{ en: "Wear a coat because it's cold outside.", vi: "Mặc áo khoác vào vì bên ngoài trời lạnh đấy." }],
  },
  {
    vi: ["nhanh"],
    en: "Fast / Quick",
    ipa: "/fɑːst/ · /kwɪk/",
    partOfSpeech: "Tính từ / Trạng từ",
    detail: "Lưu ý: **Fast** vừa là tính từ vừa là trạng từ (KHÔNG viết *fastly*). Còn **Quick** -> **Quickly**.",
    examples: [{ en: "He runs very fast.", vi: "Cậu ấy chạy rất nhanh." }],
  },
  {
    vi: ["chậm"],
    en: "Slow / Slowly",
    ipa: "/sləʊ/",
    partOfSpeech: "Tính từ / Trạng từ",
    detail: "Tính từ là **Slow**, trạng từ là **Slowly**.",
    examples: [{ en: "Please speak slowly so I can follow.", vi: "Làm ơn nói chậm lại để tôi theo kịp." }],
  },
  {
    vi: ["dễ"],
    en: "Easy",
    ipa: "/ˈiː.zi/",
    partOfSpeech: "Tính từ",
    detail: "Trạng từ: **Easily** (một cách dễ dàng).",
    examples: [{ en: "This math problem is quite easy.", vi: "Bài toán này khá dễ." }],
  },
  {
    vi: ["khó"],
    en: "Difficult / Hard",
    ipa: "/ˈdɪf.ɪ.kəlt/ · /hɑːd/",
    partOfSpeech: "Tính từ",
    detail: "Danh từ: **Difficulty** (sự khó khăn).",
    examples: [{ en: "Nothing is too difficult if we try.", vi: "Không có gì quá khó nếu chúng ta cố gắng." }],
  },
  {
    vi: ["đúng", "chính xác"],
    en: "Right / Correct / True / Accurate",
    ipa: "/raɪt/ · /kəˈrekt/",
    partOfSpeech: "Tính từ",
    detail: "Đáp án đúng: **Correct answer**.",
    examples: [{ en: "Your answer is completely correct!", vi: "Câu trả lời của bạn hoàn toàn chính xác!" }],
  },
  {
    vi: ["sai"],
    en: "Wrong / Incorrect / False",
    ipa: "/rɒŋ/ · /ˌɪn.kəˈrekt/",
    partOfSpeech: "Tính từ",
    detail: "Đừng lo sai lầm: **Mistake** (lỗi sai).",
    examples: [{ en: "It's okay to make mistakes while learning.", vi: "Mắc lỗi khi đang học là chuyện bình thường." }],
  },
  {
    vi: ["con người", "người"],
    en: "Human / Person / People",
    ipa: "/ˈpɜː.sən/ · /ˈpiː.pəl/",
    partOfSpeech: "Danh từ",
    detail: "1 người: **One person**; Từ 2 người trở lên: **People**.",
    examples: [{ en: "Many people love traveling.", vi: "Nhiều người thích đi du lịch." }],
  },
  {
    vi: ["thế giới"],
    en: "World",
    ipa: "/wɜːld/",
    partOfSpeech: "Danh từ",
    detail: "Trên toàn thế giới: **Around the world / Worldwide**.",
    examples: [{ en: "English is spoken all around the world.", vi: "Tiếng Anh được nói trên khắp thế giới." }],
  },
  {
    vi: ["việt nam"],
    en: "Vietnam",
    ipa: "/ˌvjetˈnæm/",
    partOfSpeech: "Danh từ riêng",
    detail: "Người Việt Nam / Tiếng Việt: **Vietnamese**.",
    examples: [{ en: "Vietnam is a beautiful country.", vi: "Việt Nam là một đất nước xinh đẹp." }],
  },
  {
    vi: ["ăn", "ăn uống"],
    en: "Eat / Have a meal",
    ipa: "/iːt/",
    partOfSpeech: "Động từ (eat - ate - eaten)",
    detail: "Ăn sáng: **Have breakfast**; Ăn trưa: **Have lunch**; Ăn tối: **Have dinner**.",
    examples: [{ en: "What would you like to eat?", vi: "Bạn muốn ăn gì?" }],
  },
  {
    vi: ["uống"],
    en: "Drink",
    ipa: "/drɪŋk/",
    partOfSpeech: "Động từ (drink - drank - drunk)",
    detail: "Đồ uống nói chung cũng gọi là **Drink / Beverage**.",
    examples: [{ en: "I drink milk every morning.", vi: "Tôi uống sữa mỗi buổi sáng." }],
  },
  {
    vi: ["ngủ"],
    en: "Sleep",
    ipa: "/sliːp/",
    partOfSpeech: "Động từ (sleep - slept - slept)",
    detail: "Đi ngủ: **Go to sleep / Go to bed**; Buồn ngủ: **Sleepy**.",
    examples: [{ en: "Teenagers need 8 hours of sleep.", vi: "Thanh thiếu niên cần ngủ 8 tiếng mỗi ngày." }],
  },
  {
    vi: ["đọc"],
    en: "Read",
    ipa: "/riːd/ (quá khứ phát âm là /red/)",
    partOfSpeech: "Động từ (read - read - read)",
    detail: "Viết giống nhau ở cả 3 cột nhưng cột 2 và cột 3 đọc là **/red/**.",
    examples: [{ en: "I read a book before going to bed.", vi: "Tôi đọc sách trước khi đi ngủ." }],
  },
  {
    vi: ["viết"],
    en: "Write",
    ipa: "/raɪt/",
    partOfSpeech: "Động từ (write - wrote - written)",
    detail: "Nhà văn: **Writer**.",
    examples: [{ en: "Write your name at the top of the page.", vi: "Hãy viết tên bạn ở đầu trang giấy." }],
  },
  {
    vi: ["nói"],
    en: "Speak / Talk / Say / Tell",
    ipa: "/spiːk/ · /tɔːk/ · /seɪ/ · /tel/",
    partOfSpeech: "Động từ",
    detail:
      "- **Speak**: Nói ngôn ngữ (**speak English**) hoặc phát biểu.\n" +
      "- **Talk**: Nói chuyện trao đổi (**talk to/with someone**).\n" +
      "- **Say**: Nói ra nội dung gì (**say something**).\n" +
      "- **Tell**: Kể, bảo ai đó (**tell someone something**).",
    examples: [{ en: "Can you speak English?", vi: "Bạn có nói được tiếng Anh không?" }],
  },
  {
    vi: ["nghe"],
    en: "Listen / Hear",
    ipa: "/ˈlɪs.ən/ · /hɪər/",
    partOfSpeech: "Động từ",
    detail: "**Listen to** là chủ động lắng nghe; **Hear** là âm thanh tự lọt vào tai.",
    examples: [{ en: "I like listening to music.", vi: "Tôi thích nghe nhạc." }],
  },
  {
    vi: ["đi"],
    en: "Go / Walk",
    ipa: "/ɡəʊ/ · /wɔːk/",
    partOfSpeech: "Động từ (go - went - gone)",
    detail: "**Go** là đi chung; **Walk** là đi bộ.",
    examples: [{ en: "Let's go!", vi: "Đi thôi nào!" }],
  },
  {
    vi: ["chạy"],
    en: "Run",
    ipa: "/rʌn/",
    partOfSpeech: "Động từ (run - ran - run)",
    detail: "Chạy bộ thể dục: **Jog / Go jogging**.",
    examples: [{ en: "He runs in the park every morning.", vi: "Cậu ấy chạy bộ trong công viên mỗi sáng." }],
  },
  {
    vi: ["mua"],
    en: "Buy / Purchase",
    ipa: "/baɪ/",
    partOfSpeech: "Động từ (buy - bought - bought)",
    detail: "Đi mua sắm: **Go shopping**.",
    examples: [{ en: "I want to buy a new backpack.", vi: "Tôi muốn mua một chiếc ba lô mới." }],
  },
  {
    vi: ["bán"],
    en: "Sell",
    ipa: "/sel/",
    partOfSpeech: "Động từ (sell - sold - sold)",
    detail: "Người bán: **Seller**.",
    examples: [{ en: "This bookstore sells English novels.", vi: "Hiệu sách này bán tiểu thuyết tiếng Anh." }],
  },
  {
    vi: ["màu đỏ"],
    en: "Red",
    ipa: "/red/",
    partOfSpeech: "Danh từ / Tính từ",
    detail: "Màu sắc của lá cờ Việt Nam và hoa hồng đỏ.",
    examples: [{ en: "She is wearing a red dress.", vi: "Cô ấy đang mặc một chiếc váy đỏ." }],
  },
  {
    vi: ["màu xanh dương", "xanh dương", "xanh nước biển"],
    en: "Blue",
    ipa: "/bluː/",
    partOfSpeech: "Danh từ / Tính từ",
    detail: "Xanh nhạt: **Light blue**; Xanh đậm: **Dark blue**.",
    examples: [{ en: "The ocean looks deep blue.", vi: "Đại dương trông xanh thẳm." }],
  },
  {
    vi: ["màu xanh lá", "xanh lá", "xanh lá cây", "xanh lục"],
    en: "Green",
    ipa: "/ɡriːn/",
    partOfSpeech: "Danh từ / Tính từ",
    detail: "Năng lượng xanh: **Green energy**.",
    examples: [{ en: "Green is the color of nature.", vi: "Màu xanh lá là màu của thiên nhiên." }],
  },
  {
    vi: ["màu vàng"],
    en: "Yellow",
    ipa: "/ˈjel.əʊ/",
    partOfSpeech: "Danh từ / Tính từ",
    detail: "Màu vàng kim loại: **Gold / Golden**.",
    examples: [{ en: "Sunflowers are bright yellow.", vi: "Hoa hướng dương có màu vàng rực rỡ." }],
  },
  {
    vi: ["màu trắng"],
    en: "White",
    ipa: "/waɪt/",
    partOfSpeech: "Danh từ / Tính từ",
    detail: "Trắng tinh: **Pure white / Snow white**.",
    examples: [{ en: "The clouds are white and fluffy.", vi: "Những đám mây trắng xốp." }],
  },
  {
    vi: ["màu đen"],
    en: "Black",
    ipa: "/blæk/",
    partOfSpeech: "Danh từ / Tính từ",
    detail: "Bảng đen: **Blackboard**.",
    examples: [{ en: "I have a black pen.", vi: "Tôi có một cây bút màu đen." }],
  },
];

function stripAccents(str: string): string {
  return str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .trim();
}

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function hasWholePhrase(haystack: string, phrase: string): boolean {
  if (!phrase) return false;
  const re = new RegExp(`(^|[^\\p{L}\\p{N}])${escapeRegex(phrase)}(?=$|[^\\p{L}\\p{N}])`, "iu");
  return re.test(haystack);
}

function tryAnswerEnglishVocabOrTranslation(q: string): string | null {
  const raw = q.trim();
  const lower = raw.toLowerCase();
  const ascii = stripAccents(raw);

  const asksEnglish =
    lower.includes("tiếng anh") ||
    lower.includes("tieng anh") ||
    lower.includes("english") ||
    lower.includes("nghĩa là gì") ||
    lower.includes("nghia la gi") ||
    lower.includes("nghĩa tiếng việt") ||
    lower.includes("dịch sang") ||
    lower.includes("dich sang") ||
    /\b(viết thế nào|viet the nao|đọc là gì|doc la gi|nói thế nào|noi the nao|phát âm)\b/i.test(lower);

  const asksDefinition =
    asksEnglish || /\b(là gì|la gi|nghĩa của)\b/i.test(lower);

  if (!asksDefinition && raw.split(/\s+/).length > 4) {
    return null;
  }

  // Clean query to extract target word/phrase
  let extracted = lower
    .replace(/[?!.,:;"'()\[\]]/g, " ")
    .replace(
      /(?:^|\s)(cho mình hỏi|cho tôi hỏi|cho hỏi|hỏi|từ|cụm từ|chữ|nghĩa của từ|nghĩa của|trong tiếng anh|bằng tiếng anh|sang tiếng anh|tiếng anh|nghĩa là gì|là gì|viết như thế nào|viết thế nào|nói như thế nào|nói thế nào|đọc là gì|dịch giúp mình|dịch giúp|dịch|giúp mình|với|nhé|ạ|vậy|sao|thế|đi|luôn|ngay)(?=\s|$)/gi,
      " "
    )
    .replace(/\s+/g, " ")
    .trim();

  const extractedAscii = stripAccents(extracted);

  // Skip vocab lookup for math/geography/science style queries unless explicitly asking English translation
  if (
    !asksEnglish &&
    (/\d\s*[+\-*/×÷^=]\s*\d/.test(raw) ||
      /\b(thủ đô|bao nhiêu|diện tích|chu vi|định luật|phương trình|công thức|truyện kiều|tuyên ngôn)\b/i.test(lower))
  ) {
    return null;
  }

  // 1. Direct match against VI_EN_LEXICON (exact extracted phrase OR whole-phrase match when asking English)
  let bestMatch: VocabEntry | null = null;
  let bestScore = 0;

  for (const entry of VI_EN_LEXICON) {
    for (const alias of entry.vi) {
      const aliasAscii = stripAccents(alias);
      if (extracted && (extracted === alias || extractedAscii === aliasAscii)) {
        bestMatch = entry;
        bestScore = 200 + alias.length;
        break;
      }
      if (asksEnglish && hasWholePhrase(lower, alias)) {
        const score = 50 + alias.length;
        if (score > bestScore) {
          bestScore = score;
          bestMatch = entry;
        }
      }
    }
    if (bestScore >= 200) break;

    // Reverse check: user asks an English word meaning in Vietnamese
    const enMainTokens = entry.en
      .toLowerCase()
      .split(/[\/,]/)
      .map((s) => s.replace(/\(.*?\)/g, "").trim())
      .filter(Boolean);
    for (const tok of enMainTokens) {
      if (
        extracted === tok ||
        (asksDefinition && hasWholePhrase(lower, tok))
      ) {
        const score = 100 + tok.length;
        if (score > bestScore) {
          bestScore = score;
          bestMatch = entry;
        }
      }
    }
  }

  if (bestMatch) {
    const label = bestMatch.vi[0];
    const capLabel = label.charAt(0).toUpperCase() + label.slice(1);
    const exLines = bestMatch.examples
      .map((ex) => `- *"${ex.en}"* → ${ex.vi}`)
      .join("\n");
    return (
      `**Đáp án:** **"${capLabel}"** trong tiếng Anh là **${bestMatch.en}**\n\n` +
      `- **Phiên âm:** \`${bestMatch.ipa}\`\n` +
      `- **Từ loại:** ${bestMatch.partOfSpeech}\n\n` +
      `### Cách dùng nhanh:\n${bestMatch.detail}\n\n` +
      `### Ví dụ thực tế:\n${exLines}`
    );
  }

  // Common short English -> Vietnamese lookup for frequent words not listed as Vietnamese keys
  const quickEnToVi: Record<string, { vi: string; ipa: string; ex: string }> = {
    apologize: { vi: "Xin lỗi (trang trọng, động từ)", ipa: "/əˈpɒl.ə.dʒaɪz/", ex: "I apologize for the delay. (Tôi xin lỗi vì sự chậm trễ.)" },
    apology: { vi: "Lời xin lỗi (danh từ)", ipa: "/əˈpɒl.ə.dʒi/", ex: "Please accept my sincere apology. (Xin hãy chấp nhận lời xin lỗi chân thành của tôi.)" },
    sorry: { vi: "Xin lỗi / Rất tiếc", ipa: "/ˈsɒr.i/", ex: "I'm sorry! (Mình xin lỗi!)" },
    "excuse me": { vi: "Xin lỗi (để hỏi đường, làm phiền lịch sự)", ipa: "/ɪkˈskjuːz miː/", ex: "Excuse me, may I ask a question?" },
    grateful: { vi: "Biết ơn", ipa: "/ˈɡreɪt.fəl/", ex: "I'm grateful for your help. (Tôi biết ơn sự giúp đỡ của bạn.)" },
    awesome: { vi: "Tuyệt vời, xuất sắc", ipa: "/ˈɔː.səm/", ex: "That idea is awesome! (Ý tưởng đó thật tuyệt!)" },
    amazing: { vi: "Tuyệt vời, đáng kinh ngạc", ipa: "/əˈmeɪ.zɪŋ/", ex: "You did an amazing job! (Bạn làm xuất sắc lắm!)" },
    impossible: { vi: "Bất khả thi, không thể", ipa: "/ɪmˈpɒs.ə.bəl/", ex: "Nothing is impossible. (Không có gì là không thể.)" },
    possible: { vi: "Có thể, khả thi", ipa: "/ˈpɒs.ə.bəl/", ex: "Please reply as soon as possible. (Vui lòng trả lời sớm nhất có thể.)" },
    necessary: { vi: "Cần thiết", ipa: "/ˈnes.ə.ser.i/", ex: "Sleep is necessary for good health." },
    important: { vi: "Quan trọng", ipa: "/ɪmˈpɔː.tənt/", ex: "Education is very important." },
    experience: { vi: "Kinh nghiệm, trải nghiệm", ipa: "/ɪkˈspɪə.ri.əns/", ex: "It was an unforgettable experience." },
    challenge: { vi: "Thử thách", ipa: "/ˈtʃæl.ɪndʒ/", ex: "Every challenge brings new growth." },
    improve: { vi: "Cải thiện, nâng cao", ipa: "/ɪmˈpruːv/", ex: "I want to improve my English." },
    practice: { vi: "Luyện tập, thực hành", ipa: "/ˈpræk.tɪs/", ex: "Practice makes perfect. (Có công mài sắt có ngày nên kim.)" },
    pronunciation: { vi: "Phát âm", ipa: "/prəˌnʌn.siˈeɪ.ʃən/", ex: "Her English pronunciation is very clear." },
    vocabulary: { vi: "Từ vựng", ipa: "/vəˈkæb.jə.lər.i/", ex: "Learning vocabulary daily helps a lot." },
    grammar: { vi: "Ngữ pháp", ipa: "/ˈɡræm.ər/", ex: "English grammar is easy once you practice." },
  };

  if (extractedAscii && quickEnToVi[extractedAscii]) {
    const info = quickEnToVi[extractedAscii];
    return (
      `**Đáp án:** **${extracted}** nghĩa tiếng Việt là **${info.vi}**\n\n` +
      `- **Phiên âm:** \`${info.ipa}\`\n` +
      `- **Ví dụ:** *${info.ex}*`
    );
  }

  // English Grammar Quick Direct Answers
  if (asksEnglish || lower.includes("thì ") || lower.includes("câu điều kiện") || lower.includes("bị động") || lower.includes("so sánh")) {
    if (lower.includes("hiện tại đơn") || ascii.includes("present simple")) {
      return (
        `**Đáp án nhanh — Thì Hiện Tại Đơn (Present Simple):**\n\n` +
        `- **Động từ thường:** \`S + V(s/es)\` · Phủ định: \`S + do/does not + V\` · Nghi vấn: \`Do/Does + S + V?\`\n` +
        `- **Động từ to be:** \`S + am/is/are + ...\`\n` +
        `- **Cách dùng:** Diễn tả thói quen, sự thật hiển nhiên, lịch trình.\n` +
        `- **Dấu hiệu:** *always, usually, often, sometimes, every day.*\n` +
        `- **Ví dụ:** *She **goes** to school every morning.*`
      );
    }
    if (lower.includes("hiện tại tiếp diễn") || ascii.includes("present continuous")) {
      return (
        `**Đáp án nhanh — Thì Hiện Tại Tiếp Diễn (Present Continuous):**\n\n` +
        `- **Công thức:** \`S + am/is/are + V-ing\`\n` +
        `- **Cách dùng:** Hành động đang xảy ra ngay tại thời điểm nói, hoặc kế hoạch chắc chắn trong tương lai gần.\n` +
        `- **Dấu hiệu:** *now, right now, at the moment, Look!, Listen!*\n` +
        `- **Ví dụ:** *They **are studying** English right now.*`
      );
    }
    if (lower.includes("hiện tại hoàn thành") || ascii.includes("present perfect")) {
      return (
        `**Đáp án nhanh — Thì Hiện Tại Hoàn Thành (Present Perfect):**\n\n` +
        `- **Công thức:** \`S + have/has + V3/ed\`\n` +
        `- **Cách dùng:** Việc bắt đầu ở quá khứ kéo dài tới hiện tại, hoặc trải nghiệm vừa mới xảy ra.\n` +
        `- **Dấu hiệu:** *since, for, already, yet, just, ever, never, recently.*\n` +
        `- **Ví dụ:** *I **have lived** here for 5 years.*`
      );
    }
    if (lower.includes("quá khứ đơn") || ascii.includes("past simple")) {
      return (
        `**Đáp án nhanh — Thì Quá Khứ Đơn (Past Simple):**\n\n` +
        `- **Công thức:** \`S + V2/ed\` (to be: \`was/were\`) · Phủ định: \`S + did not + V\` · Nghi vấn: \`Did + S + V?\`\n` +
        `- **Dấu hiệu:** *yesterday, last week/month/year, ... ago, in 2020.*\n` +
        `- **Ví dụ:** *We **visited** Da Nang last summer.*`
      );
    }
    if (lower.includes("tương lai đơn") || ascii.includes("future simple")) {
      return (
        `**Đáp án nhanh — Thì Tương Lai Đơn (Future Simple):**\n\n` +
        `- **Công thức:** \`S + will + V (nguyên mẫu)\`\n` +
        `- **Dấu hiệu:** *tomorrow, next week/year, soon, I think, maybe.*\n` +
        `- **Ví dụ:** *I **will call** you tomorrow.*`
      );
    }
    if (lower.includes("câu điều kiện") || ascii.includes("conditional")) {
      return (
        `**Đáp án nhanh — 3 Loại Câu Điều Kiện Chính Trong Tiếng Anh:**\n\n` +
        `1. **Loại 1 (Có thật ở hiện tại/tương lai):** \`If + S + V(hiện tại đơn), S + will + V\`\n` +
        `2. **Loại 2 (Không có thật ở hiện tại):** \`If + S + V2/ed (were), S + would/could + V\`\n` +
        `3. **Loại 3 (Không có thật trong quá khứ):** \`If + S + had + V3/ed, S + would/could + have + V3/ed\``
      );
    }
    if (lower.includes("bị động") || ascii.includes("passive voice")) {
      return (
        `**Đáp án nhanh — Công Thức Câu Bị Động (Passive Voice):**\n\n` +
        `- **Công thức tổng quát:** \`S + be (chia theo thì) + V3/ed (+ by O)\`\n` +
        `- Hiện tại đơn: \`am/is/are + V3/ed\`\n` +
        `- Quá khứ đơn: \`was/were + V3/ed\`\n` +
        `- Tương lai / Động từ khuyết thiếu: \`will/can/must + be + V3/ed\`\n` +
        `- **Ví dụ:** *The letter **was written** by Lan yesterday.*`
      );
    }
  }

  return null;
}

function tryEvaluateMathDirectly(q: string): string | null {
  const raw = q.trim();
  const lower = raw.toLowerCase();

  // 1. Quadratic equations: ax^2 + bx + c = d
  const quadMatch = raw.match(/([+-]?\s*\d*\.?\d*)\s*[xX]\s*(?:\^2|²)\s*([+-]\s*\d*\.?\d*\s*[xX])?\s*([+-]\s*\d+\.?\d*)?\s*=\s*([+-]?\s*\d+\.?\d*)/);
  if (quadMatch) {
    const parseCoef = (s?: string) => {
      if (!s) return 0;
      const cleaned = s.replace(/[xX\s]/g, "");
      if (cleaned === "" || cleaned === "+") return 1;
      if (cleaned === "-") return -1;
      return parseFloat(cleaned);
    };
    const a = parseCoef(quadMatch[1] || "1");
    const b = quadMatch[2] ? parseCoef(quadMatch[2]) : 0;
    const cLeft = quadMatch[3] ? parseFloat(quadMatch[3].replace(/\s+/g, "")) : 0;
    const dRight = parseFloat(quadMatch[4].replace(/\s+/g, ""));
    const c = cLeft - dRight;

    if (!isNaN(a) && a !== 0 && !isNaN(b) && !isNaN(c)) {
      const delta = b * b - 4 * a * c;
      const fmt = (n: number) => (Number.isInteger(n) ? String(n) : Number(n.toFixed(4)).toString());
      if (delta > 0) {
        const sqrtD = Math.sqrt(delta);
        const x1 = (-b + sqrtD) / (2 * a);
        const x2 = (-b - sqrtD) / (2 * a);
        return (
          `**Đáp án:** **x₁ = ${fmt(x1)}** và **x₂ = ${fmt(x2)}** (Tập nghiệm S = {${fmt(x2)}; ${fmt(x1)}})\n\n` +
          `**Cách giải nhanh:**\n` +
          `- Chuẩn hóa phương trình: ${a === 1 ? "" : a === -1 ? "-" : fmt(a)}x² ${b >= 0 ? `+ ${fmt(b)}` : `- ${fmt(Math.abs(b))}`}x ${c >= 0 ? `+ ${fmt(c)}` : `- ${fmt(Math.abs(c))}`} = 0\n` +
          `- Δ = b² - 4 × a × c = (${fmt(b)})² - 4 × (${fmt(a)}) × (${fmt(c)}) = ${fmt(delta)} > 0\n` +
          `- x₁ = (${fmt(-b)} + √${fmt(delta)}) / ${fmt(2 * a)} = **${fmt(x1)}** ; x₂ = (${fmt(-b)} - √${fmt(delta)}) / ${fmt(2 * a)} = **${fmt(x2)}**`
        );
      }
      if (delta === 0) {
        const x0 = -b / (2 * a);
        return (
          `**Đáp án:** Nghiệm kép **x₁ = x₂ = ${fmt(x0)}**\n\n` +
          `- Δ = ${fmt(b)}² - 4 × ${fmt(a)} × ${fmt(c)} = 0 → x = -b / (2 × a) = **${fmt(x0)}**`
        );
      }
      return `**Đáp án:** Phương trình **vô nghiệm** trên tập số thực ℝ (vì Δ = ${fmt(delta)} < 0).`;
    }
  }

  // 2. Linear equations ax + b = c
  const linearMatch = !lower.includes("x^2") && !lower.includes("x²")
    ? raw.match(/([+-]?\s*\d*\.?\d*)\s*[xX]\s*([+-]\s*\d+\.?\d*)?\s*=\s*([+-]?\s*\d+\.?\d*)/)
    : null;
  if (linearMatch) {
    const aStr = (linearMatch[1] || "").replace(/\s+/g, "");
    const a = aStr === "" || aStr === "+" ? 1 : aStr === "-" ? -1 : parseFloat(aStr);
    const b = linearMatch[2] ? parseFloat(linearMatch[2].replace(/\s+/g, "")) : 0;
    const c = parseFloat(linearMatch[3].replace(/\s+/g, ""));
    if (!isNaN(a) && a !== 0 && !isNaN(b) && !isNaN(c)) {
      const xVal = (c - b) / a;
      const fmtX = Number.isInteger(xVal) ? String(xVal) : Number(xVal.toFixed(4)).toString();
      return (
        `**Đáp án:** **x = ${fmtX}**\n\n` +
        `**Cách giải:**\n` +
        `- ${a === 1 ? "" : a === -1 ? "-" : a}x = ${c} ${b >= 0 ? `- ${b}` : `+ ${Math.abs(b)}`} = ${c - b}\n` +
        `- x = ${c - b} : ${a} = **${fmtX}**`
      );
    }
  }

  // 3. Percentage: "20% của 150"
  const pctMatch = lower.match(/(\d+(?:[.,]\d+)?)\s*%\s*(?:của|of)\s*(\d+(?:[.,]\d+)?)/i);
  if (pctMatch) {
    const pct = parseFloat(pctMatch[1].replace(",", "."));
    const base = parseFloat(pctMatch[2].replace(",", "."));
    const result = (pct / 100) * base;
    const fmt = Number.isInteger(result) ? String(result) : Number(result.toFixed(4)).toString();
    return `**Đáp án:** **${fmt}**\n\n- Cách tính: ${pct}% × ${base} = (${pct} : 100) × ${base} = **${fmt}**`;
  }

  // 4. Safe arithmetic expression evaluation (e.g., "25 * 4 + 10 bằng bao nhiêu", "12 + 8 * 3", "2^10", "√144")
  const sqrtMatch = lower.match(/(?:căn bậc hai(?: của)?|sqrt)\s*\(?\s*(\d+(?:[.,]\d+)?)\s*\)?/i) ||
    raw.match(/√\s*(\d+(?:[.,]\d+)?)/);
  if (sqrtMatch && raw.length < 40) {
    const n = parseFloat(sqrtMatch[1].replace(",", "."));
    if (!isNaN(n) && n >= 0) {
      const val = Math.sqrt(n);
      const fmt = Number.isInteger(val) ? String(val) : Number(val.toFixed(6)).toString();
      return `**Đáp án:** **√${n} = ${fmt}**`;
    }
  }

  const exprCleaned = raw
    .replace(/^(?:tính|kết quả của|giá trị của|cho mình hỏi|cho hỏi|hỏi)\s+/gi, "")
    .replace(/\s*(?:bằng bao nhiêu|là mấy|là bao nhiêu|\?|=)+\s*$/gi, "")
    .replace(/×|x(?=\s*\d)|\*/gi, "*")
    .replace(/÷|:/g, "/")
    .replace(/,/g, ".")
    .replace(/\^/g, "**")
    .trim();

  if (
    exprCleaned &&
    /^[0-9+\-*/().\s*]+$/.test(exprCleaned) &&
    /[+\-*/]/.test(exprCleaned) &&
    exprCleaned.length <= 80
  ) {
    try {
      // Safe math-only evaluation after strict regex whitelist ^[0-9+\-*/().\s]+$
      const fn = new Function(`"use strict"; return (${exprCleaned});`);
      const val = fn();
      if (typeof val === "number" && Number.isFinite(val)) {
        const fmt = Number.isInteger(val) ? String(val) : Number(val.toFixed(6)).toString();
        const prettyExpr = exprCleaned.replace(/\*\*/g, "^").replace(/\*/g, " × ").replace(/\//g, " : ");
        return `**Đáp án:** **${fmt}**\n\n- Phép tính: ${prettyExpr} = **${fmt}**`;
      }
    } catch {
      // ignore invalid math expression
    }
  }

  // 5. Common math / geometry formulas
  if (lower.includes("diện tích hình tròn") || lower.includes("chu vi hình tròn")) {
    const rMatch = lower.match(/(?:r\s*=|bán kính\s*(?:là|bằng|=)?)\s*(\d+(?:[.,]\d+)?)/i);
    if (rMatch) {
      const r = parseFloat(rMatch[1].replace(",", "."));
      const s = Math.PI * r * r;
      const c = 2 * Math.PI * r;
      return (
        `**Đáp án (với bán kính r = ${r}):**\n` +
        `- **Chu vi hình tròn:** C = 2 × π × r ≈ **${c.toFixed(2)}**\n` +
        `- **Diện tích hình tròn:** S = π × r² ≈ **${s.toFixed(2)}**`
      );
    }
    return (
      `**Đáp án — Công thức Hình Tròn (bán kính r, đường kính d = 2r):**\n` +
      `- **Chu vi:** C = 2 × π × r = π × d (với π ≈ 3,14)\n` +
      `- **Diện tích:** S = π × r²`
    );
  }

  if (lower.includes("hằng đẳng thức")) {
    return (
      `**Đáp án — 7 Hằng Đẳng Thức Đáng Nhớ:**\n\n` +
      `1. (A + B)² = A² + 2AB + B²\n` +
      `2. (A - B)² = A² - 2AB + B²\n` +
      `3. A² - B² = (A - B)(A + B)\n` +
      `4. (A + B)³ = A³ + 3A²B + 3AB² + B³\n` +
      `5. (A - B)³ = A³ - 3A²B + 3AB² - B³\n` +
      `6. A³ + B³ = (A + B)(A² - AB + B²)\n` +
      `7. A³ - B³ = (A - B)(A² + AB + B²)`
    );
  }

  if (lower.includes("pytago") || lower.includes("pi-ta-go") || lower.includes("pitago")) {
    return (
      `**Đáp án — Định lý Py-ta-go:**\n\n` +
      `Trong tam giác vuông, bình phương cạnh huyền bằng tổng bình phương hai cạnh góc vuông:\n` +
      `- **c² = a² + b²** (với c là cạnh huyền; a, b là hai cạnh góc vuông).\n` +
      `- Ví dụ: Tam giác vuông có hai cạnh góc vuông 3 và 4 → cạnh huyền c = √(3² + 4²) = √25 = **5**.`
    );
  }

  return null;
}

function tryAnswerGeneralKnowledge(q: string): string | null {
  const lower = q.toLowerCase().trim();

  // Natural greetings & meta-chat
  if (/^(chào|xin chào|hello|hi|hey|alo|chào bạn|chào max10)\b[!?. ]*$/i.test(lower)) {
    return `Chào bạn! Mình là **Max10 AI** đây. Bạn cần hỏi đáp án bài tập, dịch từ vựng tiếng Anh, tra cứu kiến thức hay trò chuyện gì cứ nhắn thẳng cho mình nhé!`;
  }
  if (/^(cảm ơn|cam on|thank you|thanks|tks|ok cảm ơn)(\s+(bạn|nhiều|ad|max10|nhé|ạ))*[!?. ]*$/i.test(lower)) {
    return `Không có gì đâu! Cần hỏi thêm bất kỳ câu nào bạn cứ nhắn tiếp cho mình nhé.`;
  }
  if (lower.includes("bạn khỏe không") || lower.includes("how are you")) {
    return `Mình luôn sẵn sàng hỗ trợ bạn hết mình! Hôm nay bạn muốn hỏi câu gì nào?`;
  }

  // Science / Chemistry / Physics / History / Geography instant answers
  if (/\bh2o\b/i.test(lower)) {
    return `**Đáp án:** **H₂O** là công thức hóa học của **Nước** (gồm 2 nguyên tử Hiđro và 1 nguyên tử Oxi, khối lượng mol M = 18 g/mol).`;
  }
  if (/\bco2\b/i.test(lower)) {
    return `**Đáp án:** **CO₂** là **Khí cacbonic (Cacbon đioxit)** (M = 44 g/mol), làm đục nước vôi trong Ca(OH)₂ và gây hiệu ứng nhà kính nếu tích tụ quá nhiều.`;
  }
  if (/\bh2so4\b/i.test(lower)) {
    return `**Đáp án:** **H₂SO₄** là **Axit sunfuric** (M = 98 g/mol) — một axit mạnh rất quan trọng trong công nghiệp hóa chất.`;
  }
  if (/\bnacl\b/i.test(lower)) {
    return `**Đáp án:** **NaCl** là **Natri clorua** — thành phần chính của **muối ăn** (M = 58,5 g/mol).`;
  }
  if (lower.includes("định luật ôm") || lower.includes("dinh luat om")) {
    return (
      `**Đáp án — Định luật Ôm:**\n\n` +
      `**I = U / R**\n` +
      `- Trong đó: **I** là cường độ dòng điện (A), **U** là hiệu điện thế (V), **R** là điện trở (Ω).\n` +
      `- Ý nghĩa: Cường độ dòng điện chạy qua dây dẫn tỉ lệ thuận với hiệu điện thế hai đầu dây và tỉ lệ nghịch với điện trở của dây.`
    );
  }
  if (lower.includes("công thức vận tốc") || lower.includes("tính vận tốc")) {
    return (
      `**Đáp án — Công thức Vận tốc:**\n\n` +
      `**v = s / t** (suy ra **s = v × t** và **t = s / v**)\n` +
      `- Trong đó: **v** là vận tốc (km/h hoặc m/s), **s** là quãng đường, **t** là thời gian.`
    );
  }
  if (lower.includes("quang hợp")) {
    return (
      `**Đáp án — Quang hợp ở thực vật:**\n\n` +
      `Quang hợp là quá trình lá cây sử dụng **ánh sáng mặt trời** và **chất diệp lục** để tổng hợp chất hữu cơ (glucôzơ) từ **CO₂** và **H₂O**, đồng thời giải phóng **khí Oxi (O₂)**.\n` +
      `- Phương trình tổng quát: **6 CO₂ + 6 H₂O → C₆H₁₂O₆ + 6 O₂** (ánh sáng, diệp lục).`
    );
  }
  if (lower.includes("truyện kiều") || lower.includes("nguyễn du")) {
    return `**Đáp án:** Tác giả của kiệt tác **Truyện Kiều** (Đoạn trường tân thanh) là đại thi hào **Nguyễn Du** (1765–1820), viết bằng chữ Nôm theo thể thơ **lục bát** gồm **3.254 câu**.`;
  }
  if (lower.includes("tuyên ngôn độc lập")) {
    return `**Đáp án:** Bản **Tuyên ngôn Độc lập** khai sinh ra nước Việt Nam Dân chủ Cộng hòa do **Chủ tịch Hồ Chí Minh** soạn thảo và đọc tại Quảng trường Ba Đình (Hà Nội) vào ngày **2 tháng 9 năm 1945**.`;
  }
  if (lower.includes("thủ đô") && (lower.includes("việt nam") || lower.includes("viet nam"))) {
    return `**Đáp án:** Thủ đô của nước Cộng hòa Xã hội Chủ nghĩa Việt Nam là **Hà Nội**.`;
  }
  if (lower.includes("thủ đô") && lower.includes("pháp")) {
    return `**Đáp án:** Thủ đô của nước Pháp là **Paris**.`;
  }
  if (lower.includes("thủ đô") && (lower.includes("nhật") || lower.includes("nhật bản"))) {
    return `**Đáp án:** Thủ đô của Nhật Bản là **Tokyo**.`;
  }
  if (lower.includes("thủ đô") && (lower.includes("hàn quốc") || lower.includes("han quoc"))) {
    return `**Đáp án:** Thủ đô của Hàn Quốc là **Seoul**.`;
  }
  if (lower.includes("thủ đô") && (lower.includes("mỹ") || lower.includes("hoa kỳ"))) {
    return `**Đáp án:** Thủ đô của Hoa Kỳ (Mỹ) là **Washington, D.C.** (không phải New York).`;
  }
  if (lower.includes("thủ đô") && lower.includes("anh")) {
    return `**Đáp án:** Thủ đô của Vương quốc Anh là **London**.`;
  }

  return null;
}

export function generateDirectOfflineAnswer(
  userQuestion: string,
  _grade: string = "Lớp 10",
  _subject: string = "Tổng hợp",
  userName: string = "bạn"
): string {
  const q = (userQuestion || "").trim();
  if (!q) {
    return `Chào **${userName}**! Bạn hãy nhập câu hỏi để mình trả lời ngay nhé.`;
  }

  // 1. Check Math / Calculation / Equations / Formulas first
  const mathAns = tryEvaluateMathDirectly(q);
  if (mathAns) return mathAns;

  // 2. Check General Knowledge / Greetings
  const generalAns = tryAnswerGeneralKnowledge(q);
  if (generalAns) return generalAns;

  // 3. Check English vocabulary / translation / grammar
  const vocabOrGrammar = tryAnswerEnglishVocabOrTranslation(q);
  if (vocabOrGrammar) return vocabOrGrammar;

  // 4. Honest ChatGPT-style notice when Gemini API upstream is temporarily busy (never output fake "Phương pháp giải: Bước 1 đặt điều kiện...")
  return (
    `Hiện tại máy chủ AI đang quá tải tạm thời nên chưa lấy được câu trả lời chi tiết cho câu hỏi **"${q}"** ngay lúc này.\n\n` +
    `Bạn vui lòng bấm **gửi lại sau vài giây** để nhận đáp án đầy đủ như ChatGPT nhé! *(Các câu hỏi tra từ vựng tiếng Anh, tính toán, giải phương trình và công thức cơ bản vẫn luôn trả lời ngay lập tức kể cả khi máy chủ bận.)*`
  );
}
