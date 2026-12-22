/* Dữ liệu trang "Copilot & Trapcode" */
var PLUGS = [
  { n: 'Saber', by: 'Video Copilot, miễn phí', st: ['ok', 'Đã chạy thử trên AE 2024'], d: 'Vẽ lõi sáng kèm quầng chạy theo đường thẳng, mask hoặc viền chữ. Làm kiếm ánh sáng, neon, tia điện, vòng lửa.', ids: ['sabersword', 'saberring', 'sabertext', 'saberbolt'],
    how: ['Tạo Solid đen, thêm Effect > Video Copilot > Saber.', 'Customize Core > Core Type: chọn Saber (đường thẳng), Layer Masks (theo mask) hoặc Text Layer (theo chữ).', 'Chọn Preset cho gần ý, rồi chỉnh Glow Color, Glow Intensity và Core Size.', 'Muốn hình tự vẽ ra: đặt key End Offset từ 100% về 0%.', 'Lửa và điện nằm ở Glow Distortion, Core Distortion.'],
    p: [['Core Size', 'Độ dày lõi trắng'], ['Start Size / End Size', 'Hai đầu to nhỏ khác nhau, đặt 0 là nhọn'], ['Start Offset / End Offset', 'Cắt bớt đường từ đầu hoặc cuối'], ['Mask Evolution', 'Đẩy đoạn sáng chạy vòng quanh mask'], ['Glow / Core Distortion', 'Làm viền rung như lửa hoặc điện']],
    loop: 'Mask kín thì cho Mask Evolution chạy đúng một vòng (360°) mỗi chu kỳ. Phần nhiễu trong Distortion không có nút Cycle, nên dùng Crossfade.', loopx: 'time*360*n/D   // Mask Evolution',
    black: 'Render Settings > Composite Settings: để Black rồi blend Add, hoặc đổi sang Transparent để có alpha sẵn.' },
  { n: 'Trapcode Particular', by: 'Maxon Red Giant, trả phí', st: ['ok', 'Đã chạy thử trên AE 2024'], d: 'Máy phát hạt 3D: tia lửa, khói, pháo hoa, vệt sáng bay theo đường, cổng không gian.', ids: ['porbit', 'pportal', 'pburst', 'psmoke'],
    how: ['Thêm vào Solid, chỉnh Emitter trước: kiểu phát, vị trí, vận tốc.', 'Vệt sáng lượn: cho Position chạy bằng expression, Velocity về gần 0, tăng Particles/sec để hạt nối liền.', 'Nổ: Particles/sec thật cao ở frame đầu, frame sau về 0. Thêm Air Resistance cho hạt hãm lại.', 'Khói: hạt mềm rất to, opacity 3–8%, thêm Turbulence.', 'Chỉnh Size over Life và Opacity over Life để hạt tắt dần.'],
    p: [['Particles/sec', 'Số hạt sinh mỗi giây'], ['Velocity, Velocity from Motion', 'Hạt văng mạnh hay bám theo đường bay'], ['Life, Life Random', 'Độ dài vệt và độ lởm chởm ở đuôi'], ['Gravity, Air Resistance', 'Rơi xuống và hãm dần'], ['Turbulence > Affect Position', 'Làm hạt cuộn như khói'], ['Blend Mode', 'Add cho lửa và sáng, Normal cho khói']],
    loop: 'Hạt sinh ngẫu nhiên nên không tự khép. Cho phát sớm trước frame 0 ít nhất bằng Life, rồi Crossfade. Riêng vụ nổ chỉ cần mọi hạt chết trước frame cuối.', loopx: 'D dài hơn Life của hạt\nRender dư X giây → Crossfade',
    black: 'Đặt trên Solid riêng là có alpha sẵn. Hạt sáng thì vẫn nên để blend Add cho rực.' },
  { n: 'Trapcode Tao', by: 'Maxon Red Giant, trả phí', st: ['ok', 'Đã chạy thử trên AE 2024'], d: 'Dựng khối 3D dọc theo đường: ruy băng, ống, chùm sợi sáng.', ids: ['taoribbon', 'taolines'],
    how: ['Path Generator: chọn Circle, Line hoặc Fractal. Cũng có thể lấy đường từ mask.', 'Segment: Size X lớn, Size Y nhỏ thì ra ruy băng. Hai số bằng nhau thì ra sợi.', 'Tăng Segments lên 200 trở lên cho đường mịn.', 'Repeat Paths nhân một đường thành cả bó sợi.', 'Fractal > Amplitude và Frequency uốn cả bó như lụa.'],
    p: [['Segments', 'Độ mịn của đường'], ['Size X / Size Y', 'Bề ngang và bề dày'], ['Twist Z', 'Xoắn dải băng'], ['Repetitions', 'Số bản sao của đường'], ['Fractal Amplitude / Frequency', 'Độ cao và độ dày của sóng'], ['Loop Evolution', 'Khoảng Evolution mà sau đó nhiễu quay lại đầu']],
    loop: 'Có loop thật: đặt Loop Evolution bằng đúng quãng Evolution chạy trong một chu kỳ. Hoặc xoay số vòng nguyên.', loopx: 'time*E/D        // Evolution\nLoop Evolution = E',
    black: 'Có alpha sẵn. Sợi mảnh nên thêm Glow và blend Add.' },
  { n: 'Trapcode Shine', by: 'Maxon Red Giant, trả phí', st: ['ok', 'Đã chạy thử trên AE 2024'], d: 'Kéo dài vùng sáng thành tia ra từ một điểm. Dùng cho chữ toả tia, nắng xuyên mây.', ids: ['shinetext'],
    how: ['Đặt Shine lên Adjustment Layer nằm trên chữ và nền đen. Đặt thẳng lên chữ trong suốt dễ bị xám.', 'Cho Source Point chạy ngang qua chữ.', 'Bật Shimmer để tia có sọc, cho Phase chạy để tia rung.', 'Colorize: chọn bộ 3 màu, hoặc None để giữ màu gốc.'],
    p: [['Source Point', 'Điểm toả tia'], ['Ray Length', 'Độ dài tia'], ['Boost Light', 'Độ gắt của tia'], ['Shimmer', 'Sọc lấp lánh trong tia'], ['Colorize', 'Bảng màu của tia']],
    loop: 'Cho Source Point đi theo sin và cos là khép. Phase của Shimmer cũng cho quay số vòng nguyên.', loopx: 'w = time*2*Math.PI/D;\n[cx + Math.sin(w)*500, cy]',
    black: 'Ghép trên nền đen rồi Unmult, hoặc để blend Add.' },
  { n: 'Trapcode Starglow', by: 'Maxon Red Giant, trả phí', st: ['ok', 'Đã chạy thử trên AE 2024'], d: 'Mỗi điểm sáng bắn ra tia sao 4 hoặc 8 cánh. Hợp kim tuyến, đèn đêm, trang sức.', ids: ['starglow'],
    how: ['Cần nguồn là các chấm sáng nhỏ trên nền đen: hạt, đèn, viền chữ.', 'Đặt lên Adjustment Layer rồi chọn Preset hình sao.', 'Tăng Threshold để chỉ điểm sáng nhất mới có tia.', 'Chỉnh Streak Length và Boost Light. Mỗi hướng có thể dài ngắn khác nhau.'],
    p: [['Preset', 'Số cánh và bảng màu'], ['Threshold', 'Sáng từ mức nào mới ra tia'], ['Streak Length', 'Độ dài cánh sao'], ['Boost Light', 'Độ rực'], ['Individual Lengths', 'Chỉnh riêng từng hướng']],
    loop: 'Effect này không tự chuyển động. Lớp bên dưới khép vòng thì nó cũng khép.', loopx: '',
    black: 'Unmult hoặc blend Add.' },
  { n: 'Trapcode 3D Stroke', by: 'Maxon Red Giant, trả phí', st: ['ok', 'Đã chạy thử trên AE 2024'], d: 'Kẻ nét theo mask rồi nhân bản và bẻ cong trong không gian 3D. Hợp vệt sáng, hoa xoắn, chữ tự viết.', ids: ['strokeflower', 'strokeswoosh'],
    how: ['Vẽ mask bằng Pen trên Solid rồi thêm 3D Stroke.', 'Cho Offset chạy, End khoảng 20–40%, bật Loop để vệt chạy vòng.', 'Bật Taper để hai đầu nhọn.', 'Bật Repeater, xoay mỗi bản một góc là ra hoa.', 'Thêm Glow hoặc Starglow ở trên.'],
    p: [['Thickness', 'Độ dày nét'], ['Start / End / Offset', 'Đoạn nét được vẽ và vị trí của nó'], ['Loop', 'Nét chạy hết đường thì vòng lại đầu'], ['Taper', 'Vuốt nhọn hai đầu'], ['Repeater', 'Nhân bản, xoay, dời theo 3D']],
    loop: 'Bật Loop, dùng mask kín, cho Offset đi trọn 100% (hoặc bội số) mỗi chu kỳ.', loopx: 'time*100*n/D   // Offset',
    black: 'Có alpha sẵn trên Solid riêng. Vệt sáng nên blend Add.' },
  { n: 'Trapcode Form', by: 'Maxon Red Giant, trả phí', st: ['warn', 'Máy thử không có license nên hình bị gạch chéo đỏ'], d: 'Lưới hạt đứng yên, không sinh ra và không chết đi. Hợp nền công nghệ, quả cầu hạt, sóng chấm.', ids: ['formcreature', 'formsphere'],
    how: ['Base Form: Box Grid, Box Strings hoặc Sphere.', 'Đặt số hạt theo X, Y, Z. Z lớn thì rất nặng.', 'Disperse & Twist: tung hạt ra và xoắn cả khối.', 'Fractal Field > Displace đẩy hạt thành sóng.', 'Layer Maps: lấy màu, kích thước, độ rời rạc từ layer khác.'],
    p: [['Base Form', 'Hình gốc của lưới'], ['Particles in X / Y / Z', 'Mật độ'], ['Disperse', 'Độ tung toé'], ['Twist', 'Xoắn khối'], ['Fractal Displace', 'Biên độ sóng'], ['Flow Loop, Loop Time', 'Cho nhiễu tự lặp']],
    loop: 'Bật Flow Loop rồi đặt Loop Time đúng bằng D. Flow X (hoặc Y, Z) phải khác 0, để 0 thì hình vẫn nhảy ở điểm nối. Flow quá chậm thì Form báo Loop Time quá ngắn, cứ tăng Flow lên. Hạt không sinh ngẫu nhiên nên khép rất sạch.', loopx: 'Flow Loop:  On\nLoop Time [sec]:  D\nFlow X:  khoảng 1500 / D',
    black: 'Có alpha sẵn. Blend Add khi hạt chồng dày.' },
  { n: 'Trapcode Mir', by: 'Maxon Red Giant, trả phí', st: ['warn', 'Máy thử không có license nên hình bị gạch chéo đỏ'], d: 'Tấm lưới đa giác 3D bị nhiễu đẩy lồi lõm. Hợp nền low-poly, địa hình, đường hầm.', ids: ['mirmesh'],
    how: ['Geometry: đặt số Vertices X và Y. Ít thì ra low-poly, nhiều thì mịn.', 'Fractal > Amplitude đẩy cao thấp, Frequency đổi độ dày của sóng.', 'Shader > Draw: Fill, Wireframe hoặc Point.', 'Thêm Light của AE để thấy khối.'],
    p: [['Vertices X / Y', 'Số ô lưới'], ['Amplitude', 'Độ cao'], ['Frequency', 'Sóng to hay nhỏ'], ['Loop Evolution', 'Giống Tao']],
    loop: 'Đặt Loop Evolution bằng quãng Evolution chạy trong một chu kỳ.', loopx: 'time*E/D        // Evolution\nLoop Evolution = E',
    black: 'Có alpha sẵn.' }
];
/* Kiểu dựng của Video Copilot làm lại bằng effect có sẵn */
var VCWAYS = [
  ['energy', 'Fractal Noise tương phản cực cao, lấy viền, bẻ bằng Turbulent Displace. Lật vài bản chồng lên nhau rồi Glow.'],
  ['muzzle', 'Vài hình giọt nhọn, làm méo mỗi phát một kiểu, chỉ sáng vài khung hình.'],
  ['dust', 'Quét một mask mềm qua chữ. Chỗ mask đi qua bị Scatter và Displace thổi bay.'],
  ['smoketrail', 'Shape vuốt theo đường bay, làm méo bằng nhiễu, lõi lửa chỉ nằm ở đầu.'],
  ['shock', 'Vòng tròn nở nhanh rồi chậm dần, kèm một lớp Displacement bẻ cong nền.'],
  ['shatter', 'Effect Shatter có sẵn, điểm nổ đặt giữa chữ.'],
  ['vegas', 'Vegas chạy đoạn sáng quanh viền chữ, có thể thay Saber khi cần viền chạy.'],
  ['radiowave', 'Radio Waves phát ngôi sao liên tục, xoay dần theo tuổi.']
];
var PLUGSRC = [
  ['Saber: trang giới thiệu', 'https://www.videocopilot.net/tutorials/saber_plug-in/'], ['Electric Energy, Video Copilot', 'https://www.videocopilot.net/blog/2008/09/electric-energy/'], ['Shockwaves, Video Copilot', 'https://www.videocopilot.net/blog/2014/07/new-tutorial-shockwaves-in-after-effects'], ['Sci-Fi Weapon FX, Video Copilot', 'https://www.videocopilot.net/blog/2014/07/new-tutorial-sci-fi-weapon-fx'], ['Procedural Disintegration, Video Copilot', 'https://www.videocopilot.net/blog/2009/04/procedural-disintegration'], ['Smoke Trails, Video Copilot', 'https://www.videocopilot.net/tutorials/smoke_trails/'],
  ['Pháo hoa bằng Particular, Surfaced Studio', 'https://www.surfacedstudio.com/tutorials/trapcode-particular-fireworks/'], ['Loop Particular, Creative COW', 'https://creativecow.net/forums/thread/looping-in-trapcode-particular/'], ['Loop mưa tuyết bằng Particular, Mike Afford', 'https://www.mikeafford.com/blog/seamless-looping-weather-symbol-animation-using-trapcode-particular-jquery-and-spritely/'], ['Form là gì, Maxon', 'https://help.maxon.net/rg/en-us/Content/html/03-Form-what-is-form.html'], ['Ruy băng bằng Tao', 'http://trapcode.squarespace.com/journal/2016/1/28/tao-flowing-ribbons-tutorial.html'], ['Đường hầm lặp bằng Mir, Toolfarm', 'https://www.toolfarm.com/tutorial/trapcode_mir_seamless_tunnels/'], ['Vệt sáng 3D, Mattrunks', 'https://mattrunks.com/en/tutorials/after-effects/3d-light-paths']
];
