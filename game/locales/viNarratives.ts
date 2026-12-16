import {getZeroHourStartClock} from '../../constants';
import {DIFFICULTY_SPECS} from '../difficulty';
import {
  DifficultyId,
  EndingId,
  OperativeId,
  OverlordRadioIntelId,
  PartnerState,
} from '../types';
import {cleanPlainNoHyphen} from '../loreArchive';

export function buildViIntroCutsceneScripts(opts: {
  operativeId: OperativeId;
  difficulty: DifficultyId;
}): {
  introPrompt: string;
  breachFollowup: string;
  extractionFollowup: string;
} {
  const {operativeId, difficulty} = opts;
  const isElena = operativeId === 'elena';
  const vanceStartClock = getZeroHourStartClock(difficulty, 'vance');
  const elenaStartClock = getZeroHourStartClock(difficulty, 'elena');
  const windowHrs = DIFFICULTY_SPECS[difficulty].zeroHourWindowHours;
  const elenaWindowHoursMinus1 = Math.max(1, windowHrs - 1);
  const elenaWindowText = `${elenaWindowHoursMinus1} giờ 45 phút`;

  if (isElena) {
    return {
      introPrompt: cleanPlainNoHyphen(
        `Tín hiệu lạ trên 94.8 megahertz, xác nhận danh tính ngay! [short] Cổng ngoài đã niêm phong lúc {cyan:${vanceStartClock}} khi Recon 01 phá cửa trước. [beat] Đồng hồ hiện tại là {cyan:${elenaStartClock}}, chỉ còn {amber:${elenaWindowText}} trước {crimson:00:00:00 Zero Hour}. [short] Máy đo định vị bộ đàm lính gác trong {cyan:1F 05 Nhà Kính Tây}: ai đang phát tín hiệu?`,
      ),
      breachFollowup: cleanPlainNoHyphen(
        `Rõ rồi, Tiến sĩ Rostova. Tôi đã mở khóa số đạn .38 dự phòng trong túi cô. [short] Người mở đường cổng trước đã vào trước cô mười lăm phút, giữ cảnh giác nhé. [beat] Bản vẽ cho thấy {crimson:Thang Máy Đại Sảnh 1F 04} cần ba {crimson:Huy Hiệu Mặt Trời, Mặt Trăng và Ngôi Sao} từ {cyan:Kho 1F 03, Dược Phẩm 1F 07 và Thư Phòng 1F 09}. Bước thật nhẹ gần {amber:Blind Crawler} và né đòn {amber:Acid Spitter}!`,
      ),
      extractionFollowup: cleanPlainNoHyphen(
        `Lối thoát duy nhất còn mở là {crimson:Thang Hàng B2 15} ở tầng đáy của {cyan:The Cradle}, Tiến sĩ Rostova. [short] Một nhà thầu đã phá cổng nam trước cô mười lăm phút, nên hãy cẩn thận mọi góc khuất. Pha thuốc diệt cỏ tại {cyan:Y Tế 1F 06}, mở khóa {crimson:Kho Vũ Khí 1F 11} và gọi {crimson:Thang Máy B1} trước {crimson:00:00:00 Zero Hour}!`,
      ),
    };
  }

  return {
    introPrompt: cleanPlainNoHyphen(
      `Recon 01 Vance, đây là {cyan:Overlord 01 Chỉ Huy Hale} trên tần số 94.8 MHz từ boong ke sườn đồi. [short] Cửa chống nổ đã hàn kín lúc {cyan:${vanceStartClock}}, chỉ còn {amber:${windowHrs} giờ thực tế} trước {crimson:00:00:00 Zero Hour}. [beat] Tôi thấy tín hiệu cậu tại {crimson:1F 01 Cổng Trước}: báo cáo tình trạng ngay!`,
    ),
    breachFollowup: cleanPlainNoHyphen(
      `Nghe rõ, Vance. Mở khóa số đạn 9mm dự phòng cho cậu. [short] Bản vẽ cho thấy {crimson:Thang Máy Đại Sảnh 1F 04} cần ba {crimson:Huy Hiệu Mặt Trời, Mặt Trăng và Ngôi Sao} từ {cyan:Kho 1F 03, Dược Phẩm 1F 07 và Thư Phòng 1F 09}. [beat] Dưới Tầng 1F tôi không có hình ảnh camera nào, hãy đánh sườn {amber:Riot Husk} và bước thật êm qua {amber:Blind Crawler}!`,
    ),
    extractionFollowup: cleanPlainNoHyphen(
      `Cổng đường bộ đã hàn chết rồi, Vance, nên lối ra duy nhất của cậu là {crimson:Thang Hàng B2 15} trước {crimson:00:00:00 Zero Hour}. [short] Quét sạch {cyan:Y Tế 1F 06} để mở {crimson:Kho Vũ Khí 1F 11}, thu đủ ba {crimson:Huy Hiệu Đại Sảnh} rồi xuống Tầng Hầm B1!`,
    ),
  };
}

export function buildViRadioIntelTextMap(opts: {
  operativeId: OperativeId;
  difficulty: DifficultyId;
}): Record<
  OverlordRadioIntelId,
  {
    code: string;
    title: string;
    frequencyLabel: string;
    voiceScript: string;
    bannerSummary: string;
    bullets: {label: string; richLine: string}[];
  }
> {
  const {operativeId, difficulty} = opts;
  const isElena = operativeId === 'elena';
  const isNightmare = difficulty === 'nightmare';
  const diffSpec = DIFFICULTY_SPECS[difficulty];
  const diffLabel =
    difficulty === 'nightmare'
      ? 'ÁC MỘNG'
      : difficulty === 'hardcore'
        ? 'KHẮC NGHIỆT'
        : 'TIÊU CHUẨN';
  const callsign = isElena ? 'Tiến sĩ' : 'Vance';
  const collarStunTxt = Number.isInteger(diffSpec.wardenCollarStunSec)
    ? `${diffSpec.wardenCollarStunSec}`
    : diffSpec.wardenCollarStunSec.toFixed(1);
  const siegeSecTxt = `${diffSpec.reactorSiegeDurationSec}`;
  const activeStartClock = getZeroHourStartClock(difficulty, operativeId);
  const elenaHoursLeft = Math.max(1, diffSpec.zeroHourWindowHours - 1);
  const activeWindowTxt = isElena
    ? `${elenaHoursLeft} giờ 45 phút`
    : `${diffSpec.zeroHourWindowHours} giờ`;

  return {
    intel_01_deployment: {
      code: isElena ? 'TX 01 // 1F 05 NHÀ KÍNH' : 'TX 01 // 1F 01 CỔNG TRƯỚC',
      title: `TX 01 Tóm Tắt Phong Tỏa Vành Đai [${diffLabel}]`,
      frequencyLabel: '94.8 MHz // TRẠM TIẾP SÓNG OVERLORD 01',
      voiceScript: isElena
        ? `Overlord 01 trên 94.8 MHz đây, ${callsign}. [short] Đồng hồ hiện {cyan:${activeStartClock}}, mười lăm phút sau phong tỏa ngoài, cho cô {amber:${activeWindowTxt}} trước khi {crimson:00:00:00 Zero Hour} thiêu rụi {crimson:The Cradle}. [beat] Xuống {crimson:Thang Hàng B2 15} ở tầng đáy để thoát thân. Dùng {cyan:Phòng Nghỉ 1F 02} để lưu an toàn, và {amber:giữ Ngắm Tập Trung để làm khụy gối mục tiêu}.`
        : `Overlord 01 trên 94.8 MHz đây, ${callsign}. [short] Cổng ngoài đóng kín lúc {cyan:${activeStartClock}}, cho cậu {amber:${activeWindowTxt}} trước khi {crimson:00:00:00 Zero Hour} thiêu rụi {crimson:The Cradle}. [beat] Xuống {crimson:Thang Hàng B2 15} ở tầng đáy để thoát thân. Dùng {cyan:Phòng Nghỉ 1F 02} để lưu an toàn, và {amber:giữ Ngắm Tập Trung để làm khụy gối mục tiêu}.`,
      bannerSummary: `Chỉ Huy Hale (TX 01): Cổng đã khóa tới {crimson:00:00:00 Zero Hour}! Dùng {cyan:Phòng An Toàn 1F 02} và tiến tới {crimson:Thang Máy B2 15}.`,
      bullets: [
        {
          label: 'ĐỒNG HỒ ZERO HOUR',
          richLine: `Thanh tẩy nhiệt kích hoạt lúc {crimson:00:00:00 nửa đêm}, hãy xuống {crimson:Thang Hàng B2 15} kịp lúc.`,
        },
        {
          label: 'NGẮM TẬP TRUNG KHỤY GỐI',
          richLine: `Giữ {cyan:Chuột Phải hoặc Space} để tụ lực bắn và {amber:làm choáng kẻ địch đang lao tới}.`,
        },
      ],
    },

    intel_02_atrium: {
      code: 'TX 02 // 1F 04 ĐẠI SẢNH CHÍNH',
      title: `TX 02 Thang Máy Ba Huy Hiệu Đại Sảnh [${diffLabel}]`,
      frequencyLabel: '94.8 MHz // TRẠM TIẾP SÓNG OVERLORD 01',
      voiceScript: isElena
        ? `Thiết bị định vị báo cô vừa vào {cyan:1F 04 Đại Sảnh Chính}, ${callsign}. [short] Buồng {crimson:Thang Máy B1} phía bắc đang nằm sẵn dưới Tầng B1, bị khóa bởi {cyan:Bệ Ba Huy Hiệu}. [beat] Thu thập {crimson:Huy Hiệu Mặt Trời, Mặt Trăng và Ngôi Sao} từ {crimson:1F 03, 1F 07 và 1F 09}, rồi gắn từng cái ngay để gọi thang máy quay ngược lên tầng 1F.`
        : `Thiết bị định vị báo cậu vừa vào {cyan:1F 04 Đại Sảnh Chính}, ${callsign}. [short] Bản vẽ cho thấy {crimson:Thang Máy B1} phía bắc bị khóa bởi {cyan:Bệ Ba Huy Hiệu}. [beat] Thu thập {crimson:Huy Hiệu Mặt Trời, Mặt Trăng và Ngôi Sao} từ {crimson:1F 03, 1F 07 và 1F 09}, rồi gắn từng cái vào bệ để giải phóng ô ba lô.`,
      bannerSummary: isElena
        ? `Chỉ Huy Hale (TX 02): Gắn {crimson:Huy Hiệu Mặt Trời, Trăng, Sao} vào {cyan:Bệ 1F 04} để gọi {crimson:Thang Máy B1} lên 1F!`
        : `Chỉ Huy Hale (TX 02): Gắn {crimson:Huy Hiệu Mặt Trời, Trăng, Sao} từ {cyan:1F 03, 1F 07, 1F 09} vào {cyan:Bệ 1F 04}!`,
      bullets: [
        {
          label: 'GẮN TỪNG HUY HIỆU',
          richLine: isElena
            ? `Gắn từng {crimson:Huy Hiệu} vào {cyan:Bệ 1F 04} để giải phóng chỗ ba lô và kéo {crimson:Thang B1} lên.`
            : `Gắn từng {crimson:Huy Hiệu} vào {cyan:Bệ 1F 04} ngay khi tìm thấy để mở rộng chỗ ba lô.`,
        },
        {
          label: 'BA PHÒNG CHỨA HUY HIỆU',
          richLine: `Quét sạch {crimson:1F 03 Kho Dụng Cụ, 1F 07 Dược Phẩm và 1F 09 Thư Phòng} để mở khóa {crimson:Thang B1}.`,
        },
      ],
    },

    intel_07_quarantine_armory: {
      code: 'TX 03 // 1F HÀNH LANG CÁCH LY',
      title: `TX 03 Tủ Y Tế và Kho Vũ Khí [${diffLabel}]`,
      frequencyLabel: '94.8 MHz // TRẠM TIẾP SÓNG OVERLORD 01',
      voiceScript: `Đang bắt tín hiệu từ {cyan:Khu Cách Ly Tầng 1F}, ${callsign}. [short] Mở khóa {cyan:Tủ An Ninh 1F 06} để tăng ô chứa đồ và lấy mã vào {crimson:Kho Vũ Khí 1F 11}. [beat] Kiểm tra {cyan:Phòng CCTV 1F 10} để xem luồng camera trực tiếp, và nhớ {amber:đánh sườn Armored Riot Husk} vì đạn bắn thẳng sẽ dội ngược khỏi khiên thép!`,
      bannerSummary: `Chỉ Huy Hale (TX 03): Giải mã {cyan:Tủ 1F 06} để mở {crimson:Kho Vũ Khí 1F 11}, và {amber:đánh vòng sau khiên Riot Husk}!`,
      bullets: [
        {
          label: 'HỎA LỰC KHO VŨ KHÍ',
          richLine: `Giải mã {cyan:Tủ 1F 06} để mở {crimson:Kho 1F 11} và mở chốt {cyan:lối tắt về 1F 06}.`,
        },
        {
          label: 'QUÁI VẬT KHIÊN CHỐNG BẠO ĐỘNG',
          richLine: `{amber:Đạn bắn thẳng mặt sẽ nảy ngược} nên hãy bọc hậu hoặc ngắm bắn vào đầu gối chúng.`,
        },
      ],
    },

    intel_03_b1_containment: {
      code: 'TX 04 // B1 01 LIÊN LẠC MÙ',
      title: `TX 04 Báo Động Khoang Khử Khuẩn B1 [${diffLabel}]`,
      frequencyLabel: '94.8 MHz // TÍN HIỆU TẦNG HẦM SUY YẾU',
      voiceScript: `Cậu đã xuống {cyan:Tầng Hầm B1}, ${callsign}, nơi {amber:toàn bộ camera hầm đã mất kết nối}. [short] Cảm biến địa chấn báo có người sống sót mắc kẹt trong {crimson:Khoang Khử Khuẩn B1 01} khi lượng oxy đang tụt dần! [beat] Cứu họ bằng {crimson:Cầu Chì 400A từ Máy Phát B1 07} hoặc lắp {cyan:Pin Lithium từ Ống Kỹ Thuật B1 02} ngay sát vách!`,
      bannerSummary: `Chỉ Huy Hale (TX 04): Cứu đồng đội ở {crimson:B1 01} bằng {crimson:Cầu Chì 400A B1 07} hoặc {cyan:Pin Lithium B1 02}!`,
      bullets: [
        {
          label: 'GIẢI CỨU KHOANG KHỬ KHUẨN',
          richLine: `Mở {crimson:Khoang B1 01} bằng {crimson:Cầu Chì 400A B1 07} (tức thì) hoặc {cyan:Pin B1 02} (chịu trận ${diffSpec.airlockWaveSec}s).`,
        },
        {
          label: 'PHÒNG TỐI AN TOÀN',
          richLine: `{crimson:Phòng Tối B1 03} phía bắc B1 01 là nơi trú ẩn an toàn tuyệt đối 100 phần trăm.`,
        },
      ],
    },

    intel_08_b1_power_morgue: {
      code: 'TX 05 // B1 04 KHÓA THANG HÀNG',
      title: `TX 05 Nguồn Điện và Thẻ Đông Lạnh [${diffLabel}]`,
      frequencyLabel: '94.8 MHz // TÍN HIỆU TẦNG HẦM SUY YẾU',
      voiceScript: isNightmare
        ? `Bản vẽ cho thấy {crimson:Thang Hàng B1 04 xuống B2} cần mở hai lớp khóa, ${callsign}. [short] Khôi phục {cyan:Điện 480V tại B1 07} và tráng {crimson:Cuộn Phim Nhà Xác B1 06} trong {cyan:Phòng Tối B1 03} để mở {crimson:Thẻ Đông Lạnh trong Hầm B1 10}. [beat] Xả {amber:Van Hơi Đỏ tại B1 07} nếu Goliath tấn công!`
        : `Bản vẽ cho thấy {crimson:Thang Hàng B1 04 xuống B2} cần mở hai lớp khóa, ${callsign}. [short] Khôi phục {cyan:Điện 480V tại B1 07} và lấy {crimson:Thẻ Đông Lạnh tại Phòng Khám Nghiệm B1 05}. [beat] Mở {amber:Van Hơi Đỏ tại B1 07} để làm choáng Goliath, và tráng {cyan:Phim 35mm ở B1 03} để lấy {crimson:.44 Magnum}!`,
      bannerSummary: isNightmare
        ? `Chỉ Huy Hale (TX 05): {crimson:Thang B2} cần {cyan:Điện B1 07} và {crimson:Thẻ B1 10} (tráng phim ở {cyan:B1 03})!`
        : `Chỉ Huy Hale (TX 05): {crimson:Thang B2} cần {cyan:Điện B1 07} và {crimson:Thẻ B1 05}. Dùng {amber:Van Hơi} hạ Goliath!`,
      bullets: [
        {
          label: 'KHÓA KÉP THANG B2',
          richLine: isNightmare
            ? `Mở {crimson:Thang B2 ở B1 04} bằng {cyan:Điện 480V B1 07} và {crimson:Thẻ Đông Lạnh Két B1 10}.`
            : `Mở {crimson:Thang B2 ở B1 04} bằng {cyan:Điện 480V B1 07} và {crimson:Thẻ Đông Lạnh B1 05}.`,
        },
        {
          label: 'BẪY PHÒNG MÁY PHÁT',
          richLine: `Vặn {amber:Van Hơi Đỏ [E]} trong {cyan:B1 07} để làm choáng Subject 04 Goliath.`,
        },
      ],
    },

    intel_04_bio_warden: {
      code: 'TX 06 // CẢNH BÁO ĐỊA CHẤN',
      title: 'TX 06 Cảnh Báo Vòng Cổ Bio Warden',
      frequencyLabel: '94.8 MHz // TÍN HIỆU KHẨN CẤP',
      voiceScript: `Chấn động cực mạnh trên 94.8, ${callsign}: {amber:tiếng bước chân nặng nề} đang lùng sục khắp Tầng B1! [short] {amber:Đừng lãng phí đạn vào thân thể hắn}, vì {amber:Bio Warden} hồi phục vết thương từ đạn thường ngay lập tức! [beat] Đánh vào {cyan:vòng cổ thần kinh} bằng {cyan:Lựu Đạn Choáng, Tụ Điện, Dùi Cui hoặc Phát Bắn Tập Trung} để làm choáng {cyan:${collarStunTxt} giây}, hoặc tắt đèn {[F] TẮT}!`,
      bannerSummary: `Chỉ Huy Hale (TX 06): {amber:Bio Warden tự hồi máu trước đạn thường}! Đánh choáng {cyan:Vòng Cổ (${collarStunTxt}s)} hoặc trốn vào {crimson:B1 03}!`,
      bullets: [
        {
          label: 'LÀM CHOÁNG VÒNG CỔ',
          richLine: `Làm chập {amber:vòng cổ Bio Warden} bằng {cyan:Choáng, Điện hoặc Bắn Tập Trung} trong {cyan:${collarStunTxt} giây}.`,
        },
        {
          label: 'ĐÈN PIN & PHÒNG AN TOÀN',
          richLine: `Tắt {[F] Đèn Pin} sau vật cản để cắt dấu vết, hoặc vào {crimson:Phòng Tối B1 03}.`,
        },
      ],
    },

    intel_09_b1_theater: {
      code: 'TX 07 // B1 KHU PHẪU THUẬT ĐÔNG',
      title: `TX 07 Hành Lang Ngập Nước và Phòng Mổ [${diffLabel}]`,
      frequencyLabel: '94.8 MHz // CẢNH BÁO ÂM THANH TẦNG HẦM',
      voiceScript: `Cẩn thận ở khu phẫu thuật phía đông, ${callsign}. [short] Nước đọng tại {amber:Hành Lang B1 11} phát ra tiếng bước chân rất vang trừ khi xoay {cyan:Bánh Xe Thoát Nước ở B1 08}! [beat] Trước khi vào {crimson:Phòng Mổ B1 12}, nhớ nhặt {cyan:Lựu Đạn Choáng và Tụ Điện} trong {cyan:Phòng Chuẩn Bị B1 13} để giải cứu đồng đội khỏi {amber:Bio Warden}!`,
      bannerSummary: `Chỉ Huy Hale (TX 07): Rút nước {amber:B1 11} tại {cyan:B1 08}, và lấy {cyan:Đồ Choáng B1 13} trước khi vào {crimson:B1 12}!`,
      bullets: [
        {
          label: 'VAN THOÁT NƯỚC BƠM',
          richLine: `Xoay {cyan:Van Thoát Nước B1 08} để triệt tiêu tiếng lội nước tại {amber:Hành Lang B1 11}.`,
        },
        {
          label: 'GIẢI CỨU PHÒNG MỔ',
          richLine: `Dùng {cyan:Choáng hoặc Tụ Điện B1 13} trong 10 giây tại {crimson:B1 12} để giữ đồng đội bình an.`,
        },
      ],
    },

    intel_05_b2_cryo: {
      code: 'TX 08 // B2 01 ĐÁ SÂU',
      title: `TX 08 Tóm Tắt Tầng Hầm B2 [${diffLabel}]`,
      frequencyLabel: '94.8 MHz // SÓNG YẾU TẦNG ĐÁ SÂU',
      voiceScript: `Sóng gần như đứt quãng qua tầng đá sâu tại {cyan:Bến B2 01}, ${callsign}. [short] Sạc lại đèn pin ở trạm phía đông, mở chốt {cyan:Thang Tắt B2 02} thông về B1 04, và lưu lại tại {crimson:Khoang Bảo Trì B2 03}. [beat] Tích trữ {amber:Thảo Dược Lam và Gel Giải Độc} ở {cyan:B2 03 và B2 04} trước khi vượt kênh axit!`,
      bannerSummary: `Chỉ Huy Hale (TX 08): Mở chốt {cyan:Thang B2 02}, lưu tại {crimson:B2 03}, và lấy {amber:Thảo Dược Lam} ở {cyan:B2 04}!`,
      bullets: [
        {
          label: 'THANG TẮT & SẠC PIN',
          richLine: `Sạc đèn tại {cyan:B2 01}, mở {cyan:Thang B2 02} về B1 04, và lưu tại {crimson:Khoang B2 03}.`,
        },
        {
          label: 'CHUẨN BỊ CHỐNG AXIT',
          richLine: `Giữ sẵn {amber:Thảo Dược Lam và Gel Giải Độc} ở {cyan:B2 03 và B2 04} trước khi quay cầu B2 07.`,
        },
      ],
    },

    intel_10_b2_aqueduct: {
      code: 'TX 09 // B2 ĐÔNG LẠNH VÀ KÊNH AXIT',
      title: `TX 09 Chất Trung Hòa và Cầu Kênh Axit [${diffLabel}]`,
      frequencyLabel: '94.8 MHz // SÓNG YẾU TẦNG ĐÁ SÂU',
      voiceScript: isNightmare
        ? `Cảm biến nhiệt tăng vọt trong {cyan:Lab B2 05}, ${callsign}! [short] Mở {amber:bốn Van Đông Lạnh} để đóng băng Hydra, rồi trộn {crimson:Dung Môi B2 08} và {crimson:Chiết Xuất B2 09} trong máy ly tâm. [beat] Mang theo {amber:Thảo Dược Lam} khi quay {cyan:Cầu B2 07} để xử lý bỏng axit kịp thời!`
        : `Cảm biến nhiệt tăng vọt trong {cyan:Lab B2 05}, ${callsign}! [short] Mở {amber:bốn Van Đông Lạnh} để đóng băng Hydra, rồi trộn {crimson:Dung Môi B2 04} và {crimson:Chiết Xuất Thực Vật} thành {crimson:Chất Trung Hòa Băng}. [beat] Mang theo {amber:Thảo Dược Lam} khi hạ {cyan:Cầu Kênh Axit B2 07} về phía đông!`,
      bannerSummary: `Chỉ Huy Hale (TX 09): Đóng băng Hydra bằng {amber:Van Lạnh}, chế {crimson:Chất Trung Hòa} ở {cyan:B2 05}, rồi hạ {cyan:Cầu B2 07}!`,
      bullets: [
        {
          label: 'CHẾ CHẤT TRUNG HÒA BĂNG',
          richLine: isNightmare
            ? `Trộn {crimson:Dung Môi B2 08 và Chiết Xuất B2 09} tại {cyan:B2 05} để làm tan {crimson:dây leo B2 07}.`
            : `Trộn {crimson:Dung Môi B2 04 và Chiết Xuất B2 05} tại {cyan:B2 05} để làm tan {crimson:dây leo B2 07}.`,
        },
        {
          label: 'KIỂM TRA BỎNG AXIT CẦU',
          richLine: `Giữ sẵn {amber:Thảo Dược Lam hoặc Gel Giải Độc} để cứu đồng đội tại {cyan:Tay Quay B2 07}.`,
        },
      ],
    },

    intel_06_aegis_core: {
      code: 'TX 10 // B2 13 LÕI PHẢN ỨNG',
      title: `TX 10 Tử Thủ Lõi Phản Ứng Sinh Học [${diffLabel}]`,
      frequencyLabel: '94.8 MHz // ĐO XA NHIỆT KHẨN CẤP',
      voiceScript: `Nhiệt độ lõi đang tăng vọt, ${callsign}: mở khóa cửa nổ tại {cyan:Đài B2 10} rồi tiến vào {crimson:Lõi B2 13}! [short] Bơm {crimson:Chất Trung Hòa Băng} vào {cyan:Cổng Lõi} và trụ vững trong {cyan:${siegeSecTxt} giây}. [beat] {amber:Bắn hoặc giật điện các u nang đỏ phát sáng} để chặt đứt tua lõi và cứu đồng đội nếu bị trói!`,
      bannerSummary: `Chỉ Huy Hale (TX 10): Bơm {crimson:Chất Trung Hòa} tại {cyan:B2 13} ({cyan:${siegeSecTxt}s}: bắn {amber:U Nang Đỏ}!)`,
      bullets: [
        {
          label: 'ĐÓNG BĂNG CHỦNG MẸ',
          richLine: `Bơm {crimson:Chất Trung Hòa Băng} tại {cyan:B2 13} sẽ phá tan giáp tái sinh của Apex Bio Warden ở {crimson:B2 15}.`,
        },
        {
          label: 'ĐIỂM YẾU U NANG ĐỎ',
          richLine: `Bắn hoặc chích điện vào {amber:u nang đỏ phát sáng} để chặt đứt tua lõi chỉ trong một phát.`,
        },
      ],
    },

    intel_11_final_30m: {
      code: 'TX 11 // 23:30:00 CÒN 30 PHÚT CUỐI',
      title: `TX 11 Cảnh Báo 30 Phút Cuối [${diffLabel}]`,
      frequencyLabel: '94.8 MHz // BẢN TIN KHẨN CẤP',
      voiceScript: `Báo động khẩn trên 94.8 MHz, ${callsign}! [short] Đồng hồ cơ sở vừa điểm {crimson:23:30:00}, chỉ còn {crimson:ba mươi phút trước 00:00:00 Zero Hour}! [beat] Ống plasma dưới {amber:Tầng Hầm B2} đang nóng quá hai nghìn độ. [short] Bơm {cyan:Chất Trung Hòa ở B2 13}, lấy {crimson:Sổ Cái Tổng B2 12} và lên {crimson:Thang Máy B2 15} ngay!`,
      bannerSummary: `Chỉ Huy Hale (TX 11): Đồng hồ điểm {crimson:23:30:00} ({crimson:còn 30 phút})! Thanh tẩy {cyan:B2 13}, lấy {crimson:Sổ Cái B2 12} và lên {crimson:B2 15}!`,
      bullets: [
        {
          label: 'BA MƯƠI PHÚT TỚI NỬA ĐÊM',
          richLine: `Đúng {crimson:00:00:00}, dòng plasma Zero Hour sẽ thiêu rụi mọi căn phòng trong {crimson:The Cradle}.`,
        },
        {
          label: 'DANH SÁCH THOÁT HIỂM CUỐI',
          richLine: `Hoàn tất {cyan:Thanh Tẩy B2 13}, thu {crimson:Sổ Cái B2 12} và lên {crimson:Thang Hàng B2 15}.`,
        },
      ],
    },

    intel_12_freight_climax: {
      code: 'TX 12 // B2 15 GIẾNG THANG HÀNG',
      title: `TX 12 Sổ Cái Tổng và Chặng Thoát Cuối [${diffLabel}]`,
      frequencyLabel: '94.8 MHz // LIÊN KẾT MẶT ĐẤT',
      voiceScript: `Chặng cuối rồi, ${callsign}! [short] Đảm bảo cậu đã giữ {crimson:Sổ Cái Tổng Necrogenesis} tại {cyan:Kho Dữ Liệu B2 12} để không kẻ nào bưng bít được đêm nay, và lấy {crimson:đạn tiếp tế ở B2 14}. [beat] Trên {crimson:Thang Hàng B2 15}, dùng {amber:Trụ Điện Góc} để ghìm chân Apex Warden tới khi {crimson:Pháo Từ Trần [E]} rơi xuống!`,
      bannerSummary: `Chỉ Huy Hale (TX 12): Lấy {crimson:Sổ Cái B2 12}, rồi dùng {amber:Trụ Điện} và {crimson:Pháo Từ Trần [E]} tại {crimson:B2 15}!`,
      bullets: [
        {
          label: 'BẰNG CHỨNG SỔ CÁI TỔNG',
          richLine: `Giữ được {crimson:Sổ Cái Tổng tại B2 12} sẽ mở khóa Kết Thúc Tốt và Kết Thúc Thật.`,
        },
        {
          label: 'TRẬN ĐỈNH ĐIỂM PHÁO TỪ',
          richLine: `Kích hoạt {amber:Trụ Điện} trên {crimson:B2 15} rồi bắn {crimson:Pháo Từ Trần [E]} ở giữa sàn để chiến thắng.`,
        },
      ],
    },
  };
}

export function buildViEndingRelicContinuity(opts: {
  endingId: EndingId;
  isElena: boolean;
  danielLocketRecovered: boolean;
  whistleblowerDriveRecovered: boolean;
}): string {
  const {
    endingId,
    isElena,
    danielLocketRecovered,
    whistleblowerDriveRecovered,
  } = opts;
  const isSurvivorWhistleblower =
    endingId === 'ending_01' ||
    endingId === 'ending_02' ||
    endingId === 'ending_03' ||
    endingId === 'ending_04' ||
    endingId === 'ending_05' ||
    endingId === 'ending_06';

  if (isSurvivorWhistleblower) {
    const locketClause = danielLocketRecovered
      ? 'Với Mặt Dây Chuyền Bằng Đồng khắc chữ thu hồi từ B2 08, Hạ sĩ Daniel Vance được minh oan danh dự quân nhân trọn vẹn khi chiếc dây chuyền cùng trợ cấp tử tuất được trao tận tay Sarah và Lily Vance.'
      : isElena
        ? 'Bên dưới Tầng Hầm B2, người hạ sĩ Khu Bốn bị đóng băng tại B2 08 cùng kỷ vật cá nhân của cậu vẫn nằm lại phía sau khoang nhiệt đã niêm phong.'
        : 'Bị bỏ lại trong khoang đông lạnh B2 08, Mặt Dây Chuyền Bằng Đồng của Daniel Vance không thể được trao về cho Sarah và Lily Vance.';

    const driveClause = whistleblowerDriveRecovered
      ? 'Cùng lúc đó, Ổ Đĩa Tố Cáo Aegis mã hóa của TS. Elena Rostova từ B2 04 đã phơi bày toàn bộ lệnh thử nghiệm lâm sàng giả mạo chữ ký của Giám đốc Sterling trước tòa án, rửa sạch hoàn toàn tên tuổi nghiên cứu của Elena.'
      : 'Vì Ổ Đĩa Tố Cáo Aegis vẫn nằm lại trong Kho Lưu Trữ B2 04, bằng chứng về việc Giám đốc Sterling giả mạo chữ ký của Elena trên hồ sơ thử nghiệm Giai Đoạn Một tiếp tục bị chôn vùi trong hồ sơ mật.';

    return `${locketClause} ${driveClause}`;
  }

  if (danielLocketRecovered && whistleblowerDriveRecovered) {
    return 'Trước khi đợt thiêu hủy nửa đêm cắt đứt toàn bộ đường truyền dưới lòng đất, đợt phát xung cuối cùng trên 94.8 MHz của Overlord Hale đã kịp lưu giữ hồ sơ hộp đen của Hạ sĩ Daniel Vance cùng Ổ Đĩa Tố Cáo Aegis của Elena, gửi bản minh oan về cho Sarah và Lily Vance đồng thời phơi bày chữ ký giả của Sterling.';
  }
  if (danielLocketRecovered) {
    return 'Trước khi đợt thiêu hủy nửa đêm nuốt chửng Sector 09, đợt phát xung cuối cùng trên 94.8 MHz của Overlord Hale đã trích xuất được hộp đen giáp và kỷ vật của Hạ sĩ Daniel Vance để minh oan trước Sarah và Lily Vance, trong khi Ổ Đĩa Tố Cáo Aegis tại B2 04 vẫn chưa được thu hồi.';
  }
  if (whistleblowerDriveRecovered) {
    return 'Trước khi đợt thiêu hủy nửa đêm nuốt chửng Sector 09, đợt phát xung cuối cùng trên 94.8 MHz của Overlord Hale đã tải lên Ổ Đĩa Tố Cáo Aegis để phơi bày lệnh giả mạo của Sterling, dù Mặt Dây Chuyền Bằng Đồng của Daniel Vance tại B2 08 vẫn nằm lại dưới lòng đất.';
  }
  return 'Trước khi đợt thiêu hủy nửa đêm cắt đứt sóng mang 94.8 MHz, trạm tiếp sóng của Overlord Hale chỉ kịp lưu giữ dữ liệu đo xa rời rạc: cả Mặt Dây Chuyền Bằng Đồng tại B2 08 lẫn Ổ Đĩa Tố Cáo Aegis tại B2 04 đều chưa được thu hồi khỏi Sector 09.';
}

export function buildViEndingChronicleAndSteps(opts: {
  endingId: EndingId;
  operativeId: OperativeId;
  partnerState: PartnerState;
}): {
  subtitleTagline: string;
  chronicleParagraphs: string[];
  voicedSteps: {
    speaker:
      | 'VANCE'
      | 'ELENA'
      | 'HALE'
      | 'FACILITY_AI'
      | 'ARIS_THORNE'
      | 'SHIBA_DOG'
      | 'ARCHITECT';
    voiceSpeaker:
      | 'VANCE'
      | 'ELENA'
      | 'HALE'
      | 'FACILITY_AI'
      | 'ARIS_THORNE'
      | 'ARCHITECT';
    banner: string;
    script: string;
  }[];
} {
  const {endingId, operativeId, partnerState} = opts;
  const isElena = operativeId === 'elena';
  const opSpeaker: 'VANCE' | 'ELENA' = isElena ? 'ELENA' : 'VANCE';
  const partnerSpeaker: 'VANCE' | 'ELENA' = isElena ? 'VANCE' : 'ELENA';
  const partnerFullName = isElena ? 'MARCUS VANCE' : 'TS. ELENA ROSTOVA';

  switch (endingId) {
    case 'ending_01':
      return {
        subtitleTagline:
          'XÁC MINH TỌA ĐỘ 78.4° BẮC, 14.2° ĐÔNG // CƠ SỞ CHỊ EM DƯỚI BĂNG: SITE 10',
        chronicleParagraphs: isElena
          ? [
              'Khi sàn thang hàng B2 15 lao ra giữa cơn bão biển ven bờ, TS. Elena Rostova và đặc vụ Marcus Vance kéo nhau lên chiếc trực thăng Aegis vừa chiếm được chỉ vài giây trước khi khối thuốc nổ nhiệt nhôm đánh sập The Cradle xuống lòng biển.',
              'Với toàn bộ 30 hồ sơ mật được liên kết với Sổ Cái Tổng Necrogenesis B2 12, Máy Quét Sinh Học của TS. Rostova bắt được một xung truyền thẳng từ lò phản ứng đang tắt: bốn mươi tám lò phản ứng sinh học đã kích hoạt bên dưới lớp băng cực tại Cơ Sở Ngầm Site 10.',
              'Không ai trong hai người quay đầu về bến an toàn. Nghiêng cánh bay thẳng vào cơn gió bắc với đầy đủ chứng cứ tội ác của Hội Đồng và thẻ quân nhân của Hạ sĩ Daniel Vance, Elena cùng Marcus khóa tọa độ 78.4° Bắc, 14.2° Đông lên máy tính dẫn đường để xóa sổ Site 10 tận gốc.',
            ]
          : [
              'Xông thẳng ra sân đáp trực thăng ven biển giữa cơn bão, Marcus Vance và TS. Elena Rostova chiếm lấy chiếc trực thăng rút quân của Aegis ngay khi các khối bộc phá nhiệt nhôm đánh chìm The Cradle xuống sóng Đại Tây Dương.',
              'Bên trong khoang lái, Elena cắm Sổ Cái Tổng B2 12 vào kho dữ liệu 30 hồ sơ Ác Mộng vừa giải mã và bắt được tín hiệu cuối trên 94.8 MHz của AEGIS CORE gửi tới cơ sở chị em dưới thềm băng phương bắc: Site 10, nơi bốn mươi tám lò sinh học vừa thức giấc.',
              'Kiểm tra lại băng đạn dự phòng bên cạnh thẻ bài đã thu hồi của Daniel, Vance nhìn thẳng vào mắt Rostova rồi bẻ lái hướng bắc xuyên màn bão. Zero Hour chưa kết thúc ở The Cradle, và Site 10 sẽ không kịp trở tay.',
            ],
        voicedSteps: [
          {
            speaker: 'FACILITY_AI',
            voiceSpeaker: 'FACILITY_AI',
            banner: 'CHẶN SÓNG TRỰC TIẾP 94.8 MHz // NGUỒN: B2 ARCHIVE',
            script:
              'Apex Bio Warden đã bị tiêu diệt. [short] Đang tải dữ liệu Mẫu Chiến Đấu Omega qua trạm cực tới Tổ Hợp Chị Em Dưới Băng: {crimson:Site 10, Tọa độ 78.4 Bắc, 14.2 Đông}.',
          },
          {
            speaker: partnerSpeaker,
            voiceSpeaker: partnerSpeaker,
            banner: `CHIẾT XUẤT HỢP TÁC // ${partnerFullName}`,
            script: isElena
              ? 'Chúng ta có {amber:Sổ Cái Tổng} và toàn bộ ba mươi hồ sơ mật rồi, Tiến sĩ, nhìn xung radar kia kìa! [short] Bốn mươi tám lõi phản ứng đang hoạt động dưới sông băng cực tại {cyan:Site 10}!'
              : 'Marcus, {amber:Sổ Cái Tổng} vừa giải mã toàn bộ ba mươi hồ sơ rồi! [short] AEGIS CORE vừa đánh thức bốn mươi tám lò sinh học bên dưới lớp băng cực tại {cyan:Site 10}!',
          },
          {
            speaker: opSpeaker,
            voiceSpeaker: opSpeaker,
            banner: 'KẾT THÚC THẬT HỢP TÁC // KHÓA HƯỚNG: 78.4° BẮC, 14.2° ĐÔNG',
            script: isElena
              ? 'Chỉ Huy Hale cứ nghĩ The Cradle là toàn bộ dự án. [short] Giữ vững hướng bay {cyan:78.4 Bắc} nhé, Marcus, chúng ta sẽ dứt điểm Site 10 cùng nhau.'
              : 'Daniel đã chết khi cố cảnh báo chúng ta về lũ đó, Elena. [short] Khóa tọa độ {cyan:78.4 Bắc}, Aegis Vanguard hết đường trốn rồi.',
          },
        ],
      };

    case 'ending_02':
      return {
        subtitleTagline:
          'HOÀN TẤT HỒ SƠ ÁC MỘNG ĐƠN ĐỘC // TRUY SĂN CĂN CỨ CỰC SITE 10',
        chronicleParagraphs: isElena
          ? [
              partnerState === 'WOUNDED'
                ? 'Bước tập tễnh khỏi sàn thang hàng B2 15 vào cơn mưa lạnh giá trong khi Marcus Vance bị thương rút riêng bằng xuồng cấp cứu trên kênh 94.8 MHz, TS. Elena Rostova ôm chặt Sổ Cái Tổng cùng toàn bộ 30 hồ sơ mật Ác Mộng.'
                : 'Bước ra khỏi thang hàng B2 15 cháy sém vào màn mưa biển xối xả với tư cách người sống sót duy nhất rời khỏi The Cradle, TS. Elena Rostova ôm chặt Sổ Cái Tổng B2 12 cùng 30 tài liệu mật bên trong chiếc áo bảo hộ rách nát.',
              'Khi nhà máy phía sau sụp đổ, Máy Quét Sinh Học giải mã mật thư tử sĩ cuối cùng của TS. Aris Thorne: The Cradle chỉ là nơi thử nghiệm cho Tổ Hợp Dưới Băng Site 10 tại tọa độ 78.4° Bắc, 14.2° Đông.',
              'Sau khi phát tán bản sao mã hóa của Sổ Cái Tổng tới các tòa án quốc tế ngay từ bến tàu ướt mưa, Elena biến mất vào màn sương trước bình minh với đầy đủ công thức để tự tay triệt hạ Site 10.',
            ]
          : [
              partnerState === 'WOUNDED'
                ? 'Bước lên bến tàu gỗ mịt mù mưa gió trong khi TS. Elena Rostova bị thương rút về phía nam qua sóng 94.8 MHz, Marcus Vance mang theo Sổ Cái Tổng B2 12 cùng toàn bộ 30 hồ sơ Ác Mộng rời khỏi biển lửa.'
                : 'Bước ra bến tàu gỗ mịt mù mưa gió một mình khi bộc phá ngầm đánh sập The Cradle phía sau lưng, Marcus Vance là chiến binh duy nhất sống sót mang theo Sổ Cái Tổng B2 12 và trọn bộ 30 hồ sơ Ác Mộng.',
              'Trên máy tính bảng chiến thuật hiện lên tín hiệu chặn được từ AEGIS CORE: bốn mươi tám lò phản ứng sinh học chị em đang thức dậy bên dưới lớp băng tại Site 10 (78.4° Bắc, 14.2° Đông).',
              'Sau khi truyền Sổ Cái Tổng tới các kênh giám sát toàn cầu dưới danh nghĩa Hạ sĩ Daniel Vance, Marcus lên đạn băng mới và biến mất vào cơn bão phương bắc để tự mình săn lùng Site 10.',
            ],
        voicedSteps: [
          {
            speaker: 'ARIS_THORNE',
            voiceSpeaker: 'ARIS_THORNE',
            banner: 'MẬT THƯ TỬ SĨ ĐÃ MỞ // 30 / 30 HỒ SƠ ÁC MỘNG',
            script:
              'Nếu bạn đã thu hồi đủ ba mươi bản ghi và Sổ Cái Tổng, hãy nghe thật kỹ. [beat] The Cradle chỉ là bãi thử nghiệm, bốn mươi tám lò sinh học đang chờ bên dưới lớp băng tại {crimson:Site 10, 78.4 Bắc}!',
          },
          {
            speaker: opSpeaker,
            voiceSpeaker: opSpeaker,
            banner: 'KẾT THÚC THẬT ĐƠN ĐỘC // BÓNG MA CỦA THE CRADLE',
            script: isElena
              ? '{amber:Sổ Cái Tổng} đang được tải lên cho cả thế giới, và {cyan:Site 10} đã hiện trên máy quét của tôi. [short] Aegis Vanguard tạo ra cơn ác mộng này, chính tôi sẽ chấm dứt nó.'
              : '{amber:Sổ Cái Tổng} vừa phát trực tiếp lên mọi đài báo rồi, Hale. [short] Tọa độ {cyan:78.4 Bắc} đã khóa, tôi đang tới Site 10 đây.',
          },
        ],
      };

    case 'ending_03':
      return {
        subtitleTagline:
          'BÌNH MINH TRÊN BẾN TÀU // CẢ HAI ĐẶC VỤ SỐNG SÓT CÙNG SỔ CÁI TỔNG',
        chronicleParagraphs: [
          'Ánh nắng vàng lạnh đầu ngày rọi qua đường chân trời Đại Tây Dương khi Marcus Vance và TS. Elena Rostova cùng bước ra khỏi thang hàng B2 15 lên bến tàu gỗ, để lại phế tích đóng băng của The Cradle bốc khói phía sau.',
          'Với Chủng Mẹ đã bị Chất Trung Hòa Băng phong ấn vĩnh viễn và Sổ Cái Tổng Necrogenesis B2 12 nguyên vẹn trong tay, cả hai truyền thẳng bằng chứng không thể chối cãi về các thí nghiệm phi pháp của Aegis Vanguard qua vệ tinh trước khi trực thăng dọn dẹp kịp xuất kích.',
          'Đến trưa, lệnh khám xét khẩn cấp ập xuống tháp điều hành Aegis Vanguard trong khi Chỉ Huy R. Hale bị bắt giữ, hai nhân chứng đứng cạnh nhau giữa ánh sáng ban ngày cùng một sự thật không thể chối cãi.',
        ],
        voicedSteps: [
          {
            speaker: partnerSpeaker,
            voiceSpeaker: partnerSpeaker,
            banner: `BÌNH MINH HỢP TÁC // ${partnerFullName}`,
            script: isElena
              ? 'Mặt trời lên trên bến tàu rồi, Tiến sĩ, và {amber:Sổ Cái Tổng Necrogenesis} vừa tải lên chín mươi tám... một trăm phần trăm rồi!'
              : 'Bình minh trên mặt biển rồi, Marcus, và {amber:Sổ Cái Tổng Necrogenesis} vừa phát xong tới mọi tòa soạn quốc tế!',
          },
          {
            speaker: opSpeaker,
            voiceSpeaker: opSpeaker,
            banner: 'KẾT THÚC TỐT HỢP TÁC // PHƠI BÀY AEGIS VANGUARD',
            script: isElena
              ? 'Julian Thorne và Daniel Vance sẽ không bị chôn vùi trong màn che giấu. [short] Chúng ta đã thoát ra cùng nhau, Marcus, và thế giới cuối cùng cũng biết sự thật.'
              : 'Không đội dọn dẹp nào tẩy trắng được chuyện này nữa đâu, bác sĩ. [short] Hai người sống sót, một sự thật, chúng ta làm được rồi.',
          },
        ],
      };

    case 'ending_04':
      return {
        subtitleTagline:
          'NHÂN CHỨNG DUY NHẤT LÚC BÌNH MINH // PHÁT TÁN SỔ CÁI TỔNG MỘT MÌNH',
        chronicleParagraphs: isElena
          ? [
              partnerState === 'WOUNDED'
                ? 'Sương sớm bảng lảng qua bến tàu ven biển khi TS. Elena Rostova bước ra khỏi giếng thang B2 15, bắt lại liên lạc trên sóng 94.8 MHz với Marcus Vance đang bị thương rút ra qua đường cống B2 03.'
                : 'Sương sớm bảng lảng qua bến tàu yên tĩnh khi TS. Elena Rostova bước ra khỏi thang hàng B2 15 một mình, người sống sót duy nhất đi bộ thoát khỏi tầng sâu nhất của The Cradle.',
              'Dù kiệt sức và bầm dập, cô vẫn ôm chặt Sổ Cái Tổng B2 12 vào ngực. Đặt máy phát sóng lên cọc neo gỉ sét, cô phát toàn bộ dữ liệu sổ cái chưa chỉnh sửa tới các tòa án đạo đức sinh học quốc tế.',
              'Cổ phiếu Aegis Vanguard sụp đổ chỉ sau vài giờ khi cảnh sát liên bang đột kích trụ sở chính, lời chứng của một nhà khoa học kiên cường đã đánh sập cả một đế chế.',
            ]
          : [
              partnerState === 'WOUNDED'
                ? 'Bình minh xám vàng ló rạng trên bến tàu khi Marcus Vance bước khỏi sàn B2 15, nhận tín hiệu 94.8 MHz nhẹ nhõm từ TS. Elena Rostova bị thương đang hồi phục ở mạn bờ nam.'
                : 'Bình minh xám vàng ló rạng trên bến tàu khi Marcus Vance bước ra khỏi sàn thang B2 15 một mình, mang theo thẻ bài nhuốm máu của em trai Daniel và Sổ Cái Tổng B2 12.',
              'Khi Chủng Mẹ đã đóng băng cứng bên dưới hàng trăm tấn đá, Vance nối bộ đàm chiến thuật vào tần số khẩn cấp ven biển và phát nguyên vẹn toàn bộ sổ cái mật của Aegis Vanguard.',
              'Được cử vào như một kẻ dọn dẹp thí mạng, Marcus Vance bước vào sương mai với tư cách nhân chứng đơn độc thiêu rụi hội đồng quản trị Aegis Vanguard.',
            ],
        voicedSteps: [
          {
            speaker: opSpeaker,
            voiceSpeaker: opSpeaker,
            banner: 'KẾT THÚC TỐT ĐƠN ĐỘC // NHÂN CHỨNG LÚC BÌNH MINH',
            script: isElena
              ? 'Lõi phản ứng đã đóng băng cứng, và {amber:Sổ Cái Tổng} đang phát trên mọi kênh mở. [short] Cái giá phải trả gần như là tất cả, nhưng Aegis Vanguard sẽ phải trả giá cho The Cradle.'
              : 'Chúng cử tôi vào đây dọn dẹp đống rác của chúng... [short] Thay vào đó, {amber:Sổ Cái Tổng} vừa công khai ra toàn thế giới. Yên nghỉ đi, Daniel, xong việc rồi.',
          },
        ],
      };

    case 'ending_05':
      return {
        subtitleTagline:
          'TƯỞNG NHỚ ĐỒNG ĐỘI ĐÃ NGÃ XUỐNG // PHÁT ĐI SỰ THẬT ĐỔI BẰNG MẠNG SỐNG',
        chronicleParagraphs: isElena
          ? [
              'Ánh bình minh đỏ thẫm trải dài trên sóng Đại Tây Dương khi TS. Elena Rostova quỳ một mình bên mép bến tàu, đặt tấm thẻ chiến thuật cháy sém của Marcus Vance cạnh thiết bị phát sóng.',
              'Dưới Tầng Hầm B2, Marcus đã lấy thân mình chặn đứng nỗi kinh hoàng để Elena kịp đóng băng Chủng Mẹ và mang Sổ Cái Tổng B2 12 lên mặt đất.',
              'Khi thanh tải lên chạm 100% và các hãng tin toàn cầu đồng loạt đưa tin về The Cradle, Elena thì thầm lời hứa trước con sóng sớm: cả Marcus lẫn Daniel Vance sẽ không bao giờ bị lãng quên.',
            ]
          : [
              'Ánh bình minh đỏ thẫm nhuộm màu bến tàu khi Marcus Vance đặt tấm thẻ Phòng Lab Virus học nứt vỡ của TS. Elena Rostova cạnh máy phát vô tuyến.',
              'Sâu trong Tầng Hầm B2, Elena đã hy sinh chính cơ hội thoát thân của mình để câu cho Marcus những giây quý giá đóng băng lò phản ứng và mang theo Sổ Cái Tổng B2 12.',
              'Nhìn thanh truyền tải đạt 100% qua vệ tinh báo chí quốc tế, Vance đứng nghiêm chào mỏm đá bốc khói trong im lặng. Mạng sống của cô đã mua lại sự thật, và Aegis Vanguard sụp đổ trước hoàng hôn.',
            ],
        voicedSteps: [
          {
            speaker: opSpeaker,
            voiceSpeaker: opSpeaker,
            banner: `KẾT THÚC HY SINH ANH HÙNG // TƯỞNG NHỚ ${partnerFullName}`,
            script: isElena
              ? 'Anh đã giữ vững phòng tuyến ở Tầng B2 để tôi lên được mặt đất, Marcus. [beat] {amber:Sổ Cái Tổng Necrogenesis} đã công khai khắp thế giới, trọn vẹn lời hứa.'
              : 'Cô đã mua cho tôi cơ hội kết thúc Zero Hour, Elena. [beat] {amber:Sổ Cái Tổng} của cô vừa phơi bày từng cái tên trong hội đồng Aegis Vanguard, trọn vẹn lời hứa.',
          },
        ],
      };

    case 'ending_06':
      return {
        subtitleTagline:
          'SỐNG SÓT NHƯNG THIẾU BẰNG CHỨNG B2 12 // AEGIS VANGUARD CHÔN VÙI SỰ THẬT TRONG TRO',
        chronicleParagraphs: [
          'Marcus Vance và TS. Elena Rostova sống sót rời khỏi xưởng đúc ven biển sau khi đóng băng lõi phản ứng và phá vỡ Apex Bio Warden, nhưng họ lại bước lên với hai bàn tay trắng vì bỏ quên Sổ Cái Tổng tại B2 12.',
          'Trong vòng bốn mươi phút, những chiếc trực thăng đen không số hiệu của Aegis Vanguard bao vây bán đảo, xóa sạch mọi bản sao lưu và tuyên bố thảm họa là một vụ cháy dung môi công nghiệp ngoài khơi.',
          'Sống sót nhưng mất đi bằng chứng mật mã không thể chối cãi, cả hai nhìn lớp tro xám phủ xuống mặt vịnh, hiểu rõ những kẻ chủ mưu Zero Hour đã bắt đầu rót vốn cho cơ sở ngầm tiếp theo.',
        ],
        voicedSteps: [
          {
            speaker: 'HALE',
            voiceSpeaker: 'HALE',
            banner: 'KIỂM SOÁT TRUYỀN THÔNG AEGIS // HỒ SƠ ĐÃ NIÊM PHONG',
            script:
              'Toàn bộ ổ đĩa quang tại B2 12 đã bị đội dọn dẹp thiêu hủy. [short] Thông cáo báo chí giữ nguyên: {amber:tai nạn cháy dung môi công nghiệp, hoàn toàn không có yếu tố sinh học}.',
          },
          {
            speaker: opSpeaker,
            voiceSpeaker: opSpeaker,
            banner: 'SỐNG SÓT NGẬM NGÙI // TRO TÀN KHÔNG BẰNG CHỨNG',
            script: isElena
              ? 'Chúng ta sống sót qua đêm nay và chặn đứng mầm bệnh... [beat] nhưng thiếu {crimson:Sổ Cái Tổng B2 12}, Aegis Vanguard vừa chôn vùi mọi tội ác dưới lớp tro tàn.'
              : 'Chúng ta còn thở bước ra ngoài, bác sĩ... [beat] nhưng thiếu cuốn {crimson:Sổ Cái Tổng} ở B2 12, Hale và lũ hội đồng vừa thoát tội sạch sẽ.',
          },
        ],
      };

    case 'ending_07':
      return {
        subtitleTagline:
          'B2 13 CHƯA ĐƯỢC TRUNG HÒA // MẦM BỆNH TRÀN LÊN MẶT ĐẤT, KÍCH HOẠT KHÔNG KÍCH',
        chronicleParagraphs: [
          'Ép cửa thang hàng B2 15 mở lên mặt đất mà chưa bơm Chất Trung Hòa Băng vào Lõi B2 13, người sống sót vừa bước ra bến tàu thì một cột bào tử Chủng Mẹ màu đỏ lục đã phun trào thẳng lên qua giếng thang!',
          'Không bị kiềm chế bên dưới, Lò Phản Ứng Sinh Học sôi sục thổi bay mái xưởng đúc ven biển, buộc Bộ Chỉ Huy Overlord phải phê chuẩn Chiến Dịch Đốt Cháy ở công suất tối đa.',
          'Những chiếc tiêm kích tầm cao gầm rú lao ra từ tầng mây, biến toàn bộ bến tàu, xưởng đúc và dải bờ biển thành biển lửa bom napalm khi còi báo động gào thét khắp vịnh.',
        ],
        voicedSteps: [
          {
            speaker: 'FACILITY_AI',
            voiceSpeaker: 'FACILITY_AI',
            banner: 'BÁO ĐỘNG MÃ OMEGA // LÕI B2 13 CHƯA TRUNG HÒA!',
            script:
              'Cảnh báo nghiêm trọng: Lõi Phản Ứng B2 13 chưa từng được trung hòa đông lạnh! [short] {crimson:Phát hiện đám mây bào tử Chủng 09 xuyên thủng giếng thang mặt đất}!',
          },
          {
            speaker: 'HALE',
            voiceSpeaker: 'HALE',
            banner: 'CHIẾN DỊCH ĐỐT CHÁY // PHÊ CHUẨN KHÔNG KÍCH BỀ MẶT',
            script:
              'Mầm bệnh đã xuyên qua mái xưởng đúc rồi! [beat] Toàn bộ phi đội không kích, được phép khai hỏa, {crimson:ném bom thiêu rụi toàn bộ bến tàu và cơ sở tới tận nền đá}!',
          },
        ],
      };

    case 'ending_08':
      return {
        subtitleTagline:
          'KHÔNG ĐỒNG ĐỘI, KHÔNG SỔ CÁI TỔNG // PHỤC KÍCH TRÊN BẾN TÀU MÙ SƯƠNG',
        chronicleParagraphs: [
          'Bước tập tễnh khỏi thang hàng B2 15 vào lớp sương mù dày đặc ven biển một mình, không còn đồng đội làm chứng cũng chẳng mang theo Sổ Cái Tổng B2 12 để làm con bài bảo mệnh.',
          'Đi được nửa bến tàu gỗ trơn trượt, sáu tia laser đỏ từ những khẩu tiểu liên gắn giảm thanh xé toạc màn sương khi biệt đội dọn dẹp của Aegis Vanguard bước ra khỏi bóng tối.',
          'Không có nhân chứng đi cùng hay dữ liệu cài sẵn chế độ tự phát, Overlord 01 ra lệnh xóa sổ đầu mối cuối cùng của The Cradle xuống làn nước tối đen.',
        ],
        voicedSteps: [
          {
            speaker: 'HALE',
            voiceSpeaker: 'HALE',
            banner: '94.8 MHz // BIỆT ĐỘI DỌN DẸP TẠI VÀNH ĐAI BẾN TÀU',
            script: isElena
              ? 'Làm tốt lắm khi đóng băng lò phản ứng giúp chúng tôi, Tiến sĩ Rostova. [beat] Tiếc là cô lại bước lên {crimson:một mình và không có Sổ Cái Tổng B2 12}. [short] Đội Alpha, khép lại hồ sơ đi.'
              : 'Cảm ơn vì đã trung hòa cái lõi đó, Vance. [beat] Đáng tiếc cậu lại lên mặt đất {crimson:một mình chẳng có lá bài B2 12 nào}. [short] Đội Dọn Dẹp Alpha, xóa sổ nhân chứng cuối cùng.',
          },
        ],
      };

    case 'ending_09':
      return {
        subtitleTagline:
          'ĐỒNG HỒ ĐIỂM 00:00:00 NỬA ĐÊM // KÍCH HOẠT THANH TẨY NHIỆT TOÀN CƠ SỞ',
        chronicleParagraphs: [
          'Khắp mọi hành lang của The Cradle, đồng hồ kỹ thuật số trên tường đồng loạt nhảy từ 23:59:59 sang con số đỏ rực nhấp nháy 00:00:00 NỬA ĐÊM.',
          'Sâu bên dưới Tầng Hầm B2, AEGIS CORE ngắt toàn bộ khóa an toàn và kích hoạt Lệnh Thanh Tẩy Nhiệt Zero Hour: một bức tường plasma ba nghìn độ quét tan mọi trục thông tầng từ B2 lên tới 1F.',
          'Mắc kẹt trong mê cung khi đồng hồ qua nửa đêm, người đặc vụ cùng toàn bộ mẫu vật và bí mật của Dự Án Necrogenesis bị thủy tinh hóa trong im lặng dưới lớp đá ven biển.',
        ],
        voicedSteps: [
          {
            speaker: 'FACILITY_AI',
            voiceSpeaker: 'FACILITY_AI',
            banner: 'ĐỒNG HỒ 00:00:00 NỬA ĐÊM // THỰC THI ZERO HOUR',
            script:
              'Đồng hồ cơ sở đã điểm {crimson:00:00:00 nửa đêm}. [short] Bắt đầu Thanh Tẩy Nhiệt Tự Động Zero Hour trên toàn bộ bốn mươi khu vực của The Cradle.',
          },
          {
            speaker: 'HALE',
            voiceSpeaker: 'HALE',
            banner: '94.8 MHz // MẤT TÍN HIỆU TRONG SÓNG NHIỆT',
            script:
              'Zero Hour vừa khai hỏa rồi... nhiệt độ lõi vọt qua ba nghìn độ. [beat] Toàn bộ bộ phát tín hiệu dưới hầm đã tắt hẳn. The Cradle không còn nữa.',
          },
        ],
      };

    case 'ending_10':
      return {
        subtitleTagline:
          'MỞ CỬA DẤU CHÂN CHÓ // ĐƠN VỊ CÚN NGOAN 09 ĐÃ CẦM LÁI TỪ ĐẦU!',
        chronicleParagraphs: [
          'Vặn chiếc Chìa Khóa Xương Gỉ vào ô cửa nhỏ in dấu chân chó phía sau tủ máy chủ B2 12, đặc vụ chuẩn bị tinh thần đối mặt kho vũ khí sinh học nhưng lại sững người trước một phòng điều khiển neon ấm cúng!',
          'Ngồi trên ghế xoay với cặp kính râm tí hon và tai nghe DJ chiến thuật là một chú chó Shiba Inu lông xù, đang gạt lia lịa hai cần điều khiển khiến Bio Warden giậm bước ầm ầm chỉ để bảo vệ tô hạt nóng trong lò vi sóng 1F 02!',
          'Sau màn xoa bụng ngoại giao đầy thiện chí, đặc vụ cùng Tổng Giám Đốc Shiba thong thả lên thang máy thoát thân trong khi Chỉ Huy Hale câm nín hủy lệnh không kích.',
        ],
        voicedSteps: [
          {
            speaker: opSpeaker,
            voiceSpeaker: opSpeaker,
            banner: 'KẾT THÚC 10 / 12 // PHÍA SAU BÀN MÁY CHỦ B2 12',
            script: isElena
              ? 'Khoan đã... phía sau cửa sập B2 12... [short] một chú chó Shiba đeo kính râm tí hon đã điều khiển Bio Warden suốt từ đầu tới giờ sao?!'
              : 'Ngừng bắn! Sau dãy máy chủ B2 12... [short] một con Shiba Inu đeo tai nghe chiến thuật đang lái Bio Warden kìa?!',
          },
          {
            speaker: 'SHIBA_DOG',
            voiceSpeaker: 'FACILITY_AI',
            banner: 'HỆ ĐIỀU HÀNH XƯƠNG v9.0 // GIÁM ĐỐC SHIBA [GÂU!]',
            script:
              'Gâu! Gâu gâu! [short] Phiên dịch: {amber:Mọi bước chân phong tỏa đều được căn chỉnh chỉ để bảo vệ bát hạt nóng hổi trong lò vi sóng của ta}! [beat] Chấp nhận xoa bụng!',
          },
          {
            speaker: 'HALE',
            voiceSpeaker: 'HALE',
            banner: '94.8 MHz // OVERLORD HỤT HẪNG HOÀN TOÀN',
            script:
              'Trung tâm, hủy ngay Chiến Dịch Đốt Cháy... [short] {cyan:Tổng Giám Đốc Shiba} cấp bậc cao hơn cả hội đồng quản trị rồi!',
          },
        ],
      };

    case 'ending_11':
      return {
        subtitleTagline:
          'KÍCH HOẠT ĐỦ 3 TỤ ĐIỆN TINH TÚ // ĐĨA BAY SITE 99 CHIẾU TIA HÚT LÊN TRỜI!',
        chronicleParagraphs: [
          'Khi đặt đủ ba Tụ Điện Tinh Tú Phát Sáng bên dưới giếng trời Đại Sảnh Chính 1F 04, một cột ánh sáng màu xanh lơ rực rỡ xuyên thẳng lên tầng mây trên băng tần 99.9 MHz!',
          'Một chiếc đĩa bay mạ crôm phong cách thập niên 90 đáp xuống phía trên mái kính vỡ, phủ ánh sáng không trọng lực lên Đại Sảnh và nhấc bổng Marcus Vance, TS. Elena Rostova cùng một Bio Warden đang ngơ ngác vẫy tay chào.',
          'Tuyên bố đình chiến liên hành tinh ngay lập tức, cả ba cùng lơ lửng bước lên tàu mẹ Site 99 cho chuyến du ngoạn dải ngân hà hạng thương gia.',
        ],
        voicedSteps: [
          {
            speaker: 'FACILITY_AI',
            voiceSpeaker: 'FACILITY_AI',
            banner: 'BĂNG TẦN PHỤ 99.9 MHz // TIA HÚT TÀU MẸ SITE 99',
            script:
              'Xin chào các cư dân Trái Đất tại The Cradle! [short] Đang hút {cyan:Đặc vụ Vance, Tiến sĩ Rostova và một Bio Warden đang vẫy tay} lên Trạm Quỹ Đạo Site 99!',
          },
          {
            speaker: opSpeaker,
            voiceSpeaker: opSpeaker,
            banner: 'KẾT THÚC 11 / 12 // ĐÌNH CHIẾN LIÊN HÀNH TINH',
            script: isElena
              ? 'Trọng lực biến mất rồi, và cả Bio Warden cũng đang vẫy tay chào kìa! [short] Điểm dừng tiếp theo: {violet:Tàu Mẹ Site 99}!'
              : 'Đỡ hơn hẳn việc đi thang hàng B2! [short] Giữ chặt áo măng tô nhé anh bạn to xác, chúng ta bay ra vũ trụ đây!',
          },
        ],
      };

    case 'ending_12':
      return {
        subtitleTagline:
          'PHÁ VỠ BỨC TƯỜNG THỨ TƯ // CÀ PHÊ PHIN ĐÊM MƯA HÀ NỘI',
        chronicleParagraphs: [
          'Nhấn nút Đỏ Ghi Đè Bức Tường Thứ Tư bên trong Khu Vực 00 khiến những bức tường bê tông của The Cradle tan biến, ống kính thu nhỏ dần qua màn hình CRT ấm áp về một chiếc bàn gỗ giữa đêm mưa Hà Nội.',
          'Bên cạnh bàn phím, chiếc phin cà phê inox Việt Nam chậm rãi nhỏ từng giọt nâu đậm xuống lớp sữa đặc trong khi ánh đèn đường vàng ấm hắt qua những hạt mưa trên khung cửa sổ.',
          'Trong phòng nghỉ hậu trường, Bio Warden và lũ Bio Husk treo thẻ nhân viên lên giá rồi cùng nâng ly cà phê với Marcus Vance và TS. Elena Rostova. Cảm ơn bạn đã khám phá trọn vẹn mọi bí mật của Necrogenesis: Zero Hour! (@2026 Phát triển bởi MrLuke1618.)',
        ],
        voicedSteps: [
          {
            speaker: 'ARCHITECT',
            voiceSpeaker: 'ARCHITECT',
            banner: 'KẾT THÚC 12 / 12 // GIỜ CÀ PHÊ CỦA KIẾN TRÚC SƯ',
            script:
              'Đã kích hoạt phá vỡ bức tường thứ tư! [beat] Thu khung hình từ {cyan:The Cradle} về chiếc bàn gỗ giữa đêm mưa {amber:Hà Nội}, với ly cà phê phin Việt Nam nhỏ giọt bên màn hình CRT.',
          },
          {
            speaker: opSpeaker,
            voiceSpeaker: opSpeaker,
            banner: 'PHÒNG NGHỈ DIỄN VIÊN // HẾT CA QUAY',
            script: isElena
              ? 'Nhìn trong hậu trường kìa: ngay cả Bio Warden cũng tan ca uống cà phê khuya rồi! [short] Không còn lấy một bào tử nào.'
              : 'Đến Bio Warden cũng nghỉ giải lao uống cà phê đêm ở Hà Nội rồi! [short] Chắc chúng ta cũng xứng đáng được nghỉ ngơi thôi.',
          },
          {
            speaker: 'ARCHITECT',
            voiceSpeaker: 'ARCHITECT',
            banner: 'CẢM ƠN BẠN ĐÃ CHƠI // @2026 Phát triển bởi MrLuke1618.',
            script:
              'Cảm ơn bạn đã chinh phục mọi hành lang, câu đố và bí mật của Necrogenesis: Zero Hour! [beat] {cyan:@2026 Phát triển bởi MrLuke1618.}',
          },
        ],
      };
  }
}
