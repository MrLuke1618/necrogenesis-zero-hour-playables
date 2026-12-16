import {sanitizeDialogueAndHudText} from '../../constants';
import {AmbientTriggerId} from '../ambientDialogueDirector';
import {
  LocaleNarrativePack,
  LocalizedBreadcrumbSet,
  LocalizedCutsceneTextSet,
} from './narrativeTypes';
import {
  DeathCauseType,
  DialogueSpeaker,
  ElenaRadioId,
  EndingId,
  OperativeId,
  OverlordRadioIntelId,
  PartnerState,
  VanceRadioId,
} from '../types';
import {VoiceChannel, VoiceProsody, VoiceSpeaker} from '../voiceDirector';

export const VI_SPEAKER_BADGES: Record<DialogueSpeaker, string> = {
  HALE: 'OVERLORD 01 // HALE',
  OVERLORD_HALE: 'OVERLORD 01 // HALE',
  ELENA: 'TS. ROSTOVA',
  ELENA_ROSTOVA: 'TS. ROSTOVA',
  VANCE: 'MARCUS VANCE',
  MARCUS_VANCE: 'MARCUS VANCE',
  FACILITY_AI: 'AI THE CRADLE',
  SYSTEM_TERMINAL: 'AI THE CRADLE',
  ARIS_THORNE: 'TS. THORNE',
  CHIEF_KOWALSKI: 'KỸ SƯ KOWALSKI',
  GUARD_MERCER: 'AN NINH SINH HỌC',
  SUIT_BLACK_BOX: 'HỘP ĐEN GIÁP',
  VAULT_TERMINAL: 'MÁY TRẠM KÉT',
  SHIBA_DOG: 'GIÁM ĐỐC SHIBA',
  ARCHITECT: 'KIẾN TRÚC SƯ',
  SYSTEM: 'THE CRADLE',
};

export const VI_VANCE_RADIO_SCRIPTS: Record<
  VanceRadioId,
  {
    txCode: string;
    actLabel: string;
    title: string;
    zone: string;
    script: string;
  }
> = {
  VANCE_RADIO_01: {
    txCode: 'TX 01 // HỒI I',
    actLabel: 'HỒI I // TẦNG 1F',
    title: 'Xâm Nhập Cổng Nam Và Đếm Ngược Sáu Giờ',
    zone: '1F 01 Cổng Nam',
    script: sanitizeDialogueAndHudText(
      'Overlord Một trên tần số chín bốn chấm tám, Vance. Sóng bão vừa kích hoạt khóa sập các cổng đê biển sau lưng cậu rồi. Cậu chỉ còn tới nửa đêm trước khi cơ chế nhiệt hạch thiêu rụi toàn bộ hòn đảo thành thủy tinh. Cứ tiến sâu vào trong và tránh xa mấy hành lang lộ thiên ra.',
    ),
  },
  VANCE_RADIO_02: {
    txCode: 'TX 02 // HỒI I',
    actLabel: 'HỒI I // TẦNG 1F',
    title: 'Nhiễu Sóng Từ Máy Phát Khu Bốn',
    zone: '1F 05 Nhà Kính Phía Tây',
    script: sanitizeDialogueAndHudText(
      'Cơn giông đang đánh rát vào rặng đá ngoài khơi, Vance, tín hiệu từ bộ đồ của cậu chập chờn lắm. Tôi bắt được vài xung phát đáp đã tắt ngóm của Khu Bốn từ cánh nhà kính. Cứ rà soát tầng trên và tránh xa mấy ụ súng tự động.',
    ),
  },
  VANCE_RADIO_03: {
    txCode: 'TX 03 // HỒI I',
    actLabel: 'HỒI I // TẦNG 1F',
    title: 'Đối Chiếu Mã Quyền Hạn Rostova',
    zone: '1F 07 Kho Dược Đông Lạnh',
    script: sanitizeDialogueAndHudText(
      'Khoan đã, Vance. Tôi vừa tra dấu quyền hạn đó trên danh sách tàu ngoài khơi. Tiến sĩ Rostova là trưởng nhóm hóa sinh đông lạnh của cơ sở mật này, và khóa của cô ta vẫn hoạt động nhiều giờ sau lệnh phong tỏa ban trưa. Hoặc cô ta còn thở bên trong, hoặc Sterling đã dùng danh nghĩa cô ta.',
    ),
  },
  VANCE_RADIO_04: {
    txCode: 'TX 04 // HỒI I',
    actLabel: 'HỒI I // TẦNG 1F',
    title: 'Tín Hiệu Sinh Học Tăng Vọt Tại An Ninh',
    zone: '1F 10 Trung Tâm An Ninh',
    script: sanitizeDialogueAndHudText(
      'Sóng vừa giật mạnh khi cửa sập rơi xuống, Vance. Radar nhiệt của tôi bắt được nhịp tim thứ hai bên kia phòng An Ninh. Nếu sau lớp kính là Rostova, hãy giữ cảnh giác tới khi biết cô ta đứng về phía nào, rồi tiến về giếng thang Sảnh Chính.',
    ),
  },
  VANCE_RADIO_05: {
    txCode: 'TX 05 // HỒI II',
    actLabel: 'HỒI II // TẦNG HẦM B1',
    title: 'Thang Máy Trung Tâm Xuống Tầng Hầm B1',
    zone: '1F 04 Thang Máy Sảnh Chính',
    script: sanitizeDialogueAndHudText(
      'Thang hàng trung tâm đang hạ cậu xuống khu cách ly ngập nước, Vance. Bê tông cốt thép và nước biển đang xé nát sóng chín bốn chấm tám ngoài tàu tôi. Dưới tầng chính mọi camera đều chết hết rồi, giữ mắt quan sát trong bóng tối đi.',
    ),
  },
  VANCE_RADIO_06: {
    txCode: 'TX 06 // HỒI II',
    actLabel: 'HỒI II // TẦNG HẦM B1',
    title: 'Xung Nhiệt Lớn Và Vòng Cổ Gây Choáng',
    zone: 'Hành Lang Cách Ly B1',
    script: sanitizeDialogueAndHudText(
      'Vance, một xung nhiệt khổng lồ vừa bùng lên ngay hành lang của cậu! Dù thứ gì đang rình rập dưới đó, nó đeo vòng cổ thần kinh phóng điện liên tục và chẳng hề hấn gì trước đạn thường. Đừng đứng đấu súng trong hành lang hẹp, cắt tầm nhìn và di chuyển ngay.',
    ),
  },
  VANCE_RADIO_07: {
    txCode: 'TX 07 // HỒI II',
    actLabel: 'HỒI II // TẦNG HẦM B1',
    title: 'Tín Hiệu Cầu Cứu Khoang Khử Khuẩn',
    zone: 'Cửa Khoang Khử Khuẩn B1',
    script: sanitizeDialogueAndHudText(
      'Có nhịp phát đáp yếu ớt từ bên trong khoang khử khuẩn phía trước, Vance. Đúng tần số phòng lab của Rostova, và gioăng áp suất sắp sập tới nơi. Tùy cậu quyết định, nhà thầu: kéo cô ta ra khỏi khoang khóa hoặc bỏ lại vách ngăn để xuống tầng dưới.',
    ),
  },
  VANCE_RADIO_08: {
    txCode: 'TX 08 // HỒI II',
    actLabel: 'HỒI II // TẦNG HẦM B1',
    title: 'Tàu Tiếp Âm Ngoài Khơi Bị Định Vị',
    zone: 'Hành Lang Thoát B1 08 / B1 10',
    script: sanitizeDialogueAndHudText(
      'Nghe rõ đây, Vance. Cơn giông vừa tan đủ để radar bờ biển của Aegis định vị được tàu tiếp âm của tôi. Tôi chỉ giữ sóng chín bốn chấm tám mở được tới nửa đêm, không thêm một giây nào trước khi nhiễu phá cắt đứt chúng ta. Đừng để bị kẹt ở B1.',
    ),
  },
  VANCE_RADIO_09: {
    txCode: 'TX 09 // HỒI III',
    actLabel: 'HỒI III // TẦNG HẦM B2',
    title: 'Xâm Nhập Khu Đông Lạnh Tầng Hầm B2',
    zone: 'B2 01 Lối Vào Tầng Hầm B2',
    script: sanitizeDialogueAndHudText(
      'Tầng đá sâu đang băm nát sóng tàu biển của tôi thành tạp âm rồi, Vance. Đường ống âm độ phủ kín toàn bộ Tầng Hầm B2, và cụm máy chủ lưu trữ của Sterling chắc chắn vẫn chạy đâu đó dưới đó. Coi chừng sương giá và giữ súng khô ráo.',
    ),
  },
  VANCE_RADIO_10: {
    txCode: 'TX 10 // HỒI III',
    actLabel: 'HỒI III // TẦNG HẦM B2',
    title: 'Chuyển Động Quanh Mương Axit Và Khu Phụ',
    zone: 'Khu Vực B2 07 / B2 08',
    script: sanitizeDialogueAndHudText(
      'Sóng biển đang đập mạnh vào mạn tàu và quỹ thời gian tới nửa đêm cạn nhanh lắm rồi, Vance. Cảm biến thấy mật độ sinh học dày đặc quanh Mương Axit và Khu Phụ An Ninh đóng băng. Giữ nhịp thở đều trong cái lạnh và cảnh giác từng khung cửa.',
    ),
  },
  VANCE_RADIO_11: {
    txCode: 'TX 11 // HỒI III',
    actLabel: 'HỒI III // TẦNG HẦM B2',
    title: 'Bắt Tay Sổ Cái Và Thanh Tẩy Lò Phản Ứng',
    zone: 'Khu Lò Phản Ứng B2 12 / B2 13',
    script: sanitizeDialogueAndHudText(
      'Đĩa thu trên tàu đã nhận tín hiệu mã hóa từ sổ cái của Sterling rồi, Vance! Dữ liệu đang xếp hàng đẩy qua tần số chín bốn chấm tám, ráng giữ boong lò phản ứng cho tới khi luồng lạnh khóa chặt lõi. Nếu chất trung hòa thất bại, ngọn lửa thiêu đảo cũng không ngăn được mầm bệnh tràn ra biển.',
    ),
  },
  VANCE_RADIO_12: {
    txCode: 'TX 12 // HỒI III',
    actLabel: 'HỒI III // TẦNG HẦM B2',
    title: 'Gói Tin Mã Hóa Overlord Ngắt Liên Lạc',
    zone: 'B2 15 Thang Máy Hàng Đi Lên',
    script: sanitizeDialogueAndHudText(
      'Lồng thang hàng đang đi lên rồi, Vance! Sóng gây nhiễu định hướng đang xé nát cột ăng ten trên tàu tôi, nhưng gói tin mã hóa đang phóng thẳng qua đường chân trời ngay lúc này. Sống sót qua giếng thang đó và ra cầu tàu trước khi đồng hồ điểm không. Overlord hết.',
    ),
  },
};

export const VI_ELENA_RADIO_SCRIPTS: Record<
  ElenaRadioId,
  {
    txCode: string;
    actLabel: string;
    title: string;
    zone: string;
    script: string;
  }
> = {
  ELENA_RADIO_01: {
    txCode: 'TX 01 // HỒI I',
    actLabel: 'HỒI I // TẦNG 1F',
    title: 'Bắt Sóng Cầu Cứu Nhà Kính Phía Tây',
    zone: '1F 05 Nhà Kính Phía Tây',
    script: sanitizeDialogueAndHudText(
      'Khoan đã, tôi đang bắt được sóng cầu cứu sống trên tần số chín bốn chấm tám từ Nhà Kính Phía Tây. Khai báo danh tính ngay. Tiến sĩ Rostova? Nghe kỹ, tôi là Overlord Một trên tàu tiếp âm ngoài khơi. Đê biển đã khóa mười lăm phút trước, và cơ chế nhiệt hạch nửa đêm sẽ thiêu rụi hòn đảo thành thủy tinh lúc không giờ. Tránh xa mấy ống băng vỡ và tiếp tục tiến vào trong.',
    ),
  },
  ELENA_RADIO_02: {
    txCode: 'TX 02 // HỒI I',
    actLabel: 'HỒI I // TẦNG 1F',
    title: 'Nhật Ký Quyền Hạn Đông Lạnh Bị Nhân Bản',
    zone: '1F 07 Khu Phân Loại Y Tế',
    script: sanitizeDialogueAndHudText(
      'Tôi vừa đối chiếu đúng dấu xác nhận đó trên máy tàu ngoài khơi, Tiến sĩ Rostova. Giám đốc Sterling đã nhân bản khóa đông lạnh của cô vài giờ sau sự cố ban trưa. Nếu muốn bằng chứng sạch sẽ chứng minh cô không ký duyệt thử nghiệm trên người, nhật ký máy chủ gốc nằm dưới Tầng Hầm B2.',
    ),
  },
  ELENA_RADIO_03: {
    txCode: 'TX 03 // HỒI I',
    actLabel: 'HỒI I // TẦNG 1F',
    title: 'Chạm Mặt Nhà Thầu Tại Trung Tâm An Ninh',
    zone: '1F 10 Trung Tâm An Ninh',
    script: sanitizeDialogueAndHudText(
      'Sóng xuyên qua nhiễu bão vừa nhảy vọt khi cửa sập rơi xuống, Tiến sĩ. Radar nhiệt của tôi bắt được một nhà thầu bên ngoài ở phía bên kia lớp kính. Anh ta không thuộc đội dọn dẹp của Sterling, nên cứ giữ bình tĩnh và tiến về Sảnh Chính.',
    ),
  },
  ELENA_RADIO_04: {
    txCode: 'TX 04 // HỒI I',
    actLabel: 'HỒI I // TẦNG 1F',
    title: 'Khóa Liên Động Gọi Lại Thang Máy Sảnh Chính',
    zone: '1F 04 Sảnh Tiếp Đón Chính',
    script: sanitizeDialogueAndHudText(
      'Thông số tời kéo cho thấy lồng thang giếng trung tâm đã hạ sẵn xuống Tầng Hầm B1 rồi, Tiến sĩ Rostova. Khóa ba huy hiệu trên bệ sảnh chính đang giữ phanh hãm. Hãy tìm các huy hiệu còn thiếu ở cánh trên để kéo thang máy trở lại.',
    ),
  },
  ELENA_RADIO_05: {
    txCode: 'TX 05 // HỒI II',
    actLabel: 'HỒI II // TẦNG HẦM B1',
    title: 'Gọi Thang Máy Xuống Tầng Hầm B1',
    zone: '1F 04 Thang Máy Sảnh Chính',
    script: sanitizeDialogueAndHudText(
      'Lệnh gọi thang đã kéo được lồng thang xuống Tầng Hầm B1 rồi, Tiến sĩ. Bê tông ngập nước và nhiễu biển đang xé nát sóng chín bốn chấm tám ngoài tàu tôi. Giữ bước chân thật khẽ trong lớp nước đọng, âm thanh dưới đó vang xa lắm.',
    ),
  },
  ELENA_RADIO_06: {
    txCode: 'TX 06 // HỒI II',
    actLabel: 'HỒI II // TẦNG HẦM B1',
    title: 'Cảnh Báo Vòng Cổ Sinh Trắc Học Julian Thorne',
    zone: 'Hành Lang Cách Ly B1',
    script: sanitizeDialogueAndHudText(
      'Tiến sĩ Rostova, một khối nhiệt khổng lồ vừa bước vào hành lang của cô! Khoan đã, mã sinh trắc học trên vòng cổ thần kinh thuộc về Julian Thorne. Dù ông ta đã tự tiêm thứ gì vào người, người đồng nghiệp cô từng quen không còn nữa rồi. Cắt tầm nhìn ngay và đừng tìm cách tiếp cận.',
    ),
  },
  ELENA_RADIO_07: {
    txCode: 'TX 07 // HỒI II',
    actLabel: 'HỒI II // TẦNG HẦM B1',
    title: 'Tín Hiệu Mắc Kẹt Trong Khoang Khử Khuẩn',
    zone: 'Cửa Khoang Khử Khuẩn B1',
    script: sanitizeDialogueAndHudText(
      'Có nhịp phát đáp kẹt bên trong khoang khử khuẩn phía trước, Rostova. Là Vance, gã nhà thầu ở tầng trên, và gioăng cửa trong sắp sập rồi. Tùy cô quyết định, Tiến sĩ: vượt khóa kéo anh ta ra ngoài hoặc bỏ lại vách ngăn để xuống phòng thí nghiệm dưới.',
    ),
  },
  ELENA_RADIO_08: {
    txCode: 'TX 08 // HỒI II',
    actLabel: 'HỒI II // TẦNG HẦM B1',
    title: 'Tàu Tiếp Âm Ngoài Khơi Bị Định Vị',
    zone: 'Hành Lang Thoát B1 08 / B1 10',
    script: sanitizeDialogueAndHudText(
      'Tin xấu đây, Rostova. Cơn giông vừa hở đủ để radar bờ biển của Aegis định vị được tàu tiếp âm của tôi. Tôi chỉ giữ được chín bốn chấm tám mở tới nửa đêm trước khi nhiễu định hướng cắt đứt liên lạc. Cứ tiếp tục tiến về giếng thang hàng tầng dưới.',
    ),
  },
  ELENA_RADIO_09: {
    txCode: 'TX 09 // HỒI III',
    actLabel: 'HỒI III // TẦNG HẦM B2',
    title: 'Kho Đông Lạnh B2 Và Lõi Máy Chủ',
    zone: 'B2 01 Lối Vào Tầng Hầm B2',
    script: sanitizeDialogueAndHudText(
      'Tầng đá sâu đang bóp nghẹt sóng tàu biển của tôi chỉ còn như tiếng thì thầm, Tiến sĩ. Áp suất đường ống âm độ vẫn giữ vững trên Tầng Hầm B2. Kho lưu trữ đông lạnh cũ của cô và cụm máy chủ điều hành của Sterling đều nằm ở tầng này, di chuyển cẩn thận trong sương giá.',
    ),
  },
  ELENA_RADIO_10: {
    txCode: 'TX 10 // HỒI III',
    actLabel: 'HỒI III // TẦNG HẦM B2',
    title: 'Quét Mương Axit Và Khu An Ninh Phụ',
    zone: 'Khu Vực B2 07 / B2 08',
    script: sanitizeDialogueAndHudText(
      'Thời hạn nửa đêm đang cạn rất nhanh và sóng biển ngoài khơi đang dập mạnh, Rostova. Máy quét nhiệt cho thấy chuyển động dày đặc quanh Mương Axit và Khu Phụ An Ninh đóng băng. Giữ bình tĩnh theo đúng quy trình, coi chừng làn sương mù và từng ô cửa.',
    ),
  },
  ELENA_RADIO_11: {
    txCode: 'TX 11 // HỒI III',
    actLabel: 'HỒI III // TẦNG HẦM B2',
    title: 'Ổ Dữ Liệu Tố Giác Và Thanh Tẩy Lò Phản Ứng',
    zone: 'Khu Lò Phản Ứng B2 04 / B2 13',
    script: sanitizeDialogueAndHudText(
      'Đĩa thu trên tàu đã khóa được ổ dữ liệu tố giác mã hóa của cô rồi, Tiến sĩ! Giữ vững boong lò phản ứng trong lúc chất trung hòa lạnh tràn ngập Lõi Lò Phản Ứng Sinh Học. Khi các cửa xả cách ly đóng chặt, tiến thẳng ra sảnh thang hàng.',
    ),
  },
  ELENA_RADIO_12: {
    txCode: 'TX 12 // HỒI III',
    actLabel: 'HỒI III // TẦNG HẦM B2',
    title: 'Thang Hàng Đi Lên Overlord Ngắt Liên Lạc',
    zone: 'B2 15 Thang Máy Hàng Đi Lên',
    script: sanitizeDialogueAndHudText(
      'Lồng thang hàng đang đi lên rồi, Elena! Nhiễu sóng của Aegis đang dập thẳng vào thân tàu tôi, nhưng ổ dữ liệu tố giác của cô và sổ cái của Sterling đang phóng qua đường chân trời ngay lúc này. Sống sót qua giếng thang đó và thoát ra cầu tàu trước không giờ. Overlord hết.',
    ),
  },
};

export function getViIntroCutsceneScripts(opts: {
  operativeId: OperativeId;
  vanceStartClock: string;
  elenaStartClock: string;
  windowHrs: number;
}): {
  introPrompt: string;
  breachFollowup: string;
  extractionFollowup: string;
} {
  const {operativeId, vanceStartClock, elenaStartClock, windowHrs} = opts;
  const elenaWindowHoursMinus1 = Math.max(1, windowHrs - 1);
  const elenaWindowText =
    elenaWindowHoursMinus1 === 1
      ? '1 giờ 45 phút'
      : `${elenaWindowHoursMinus1} giờ 45 phút`;

  if (operativeId === 'elena') {
    return {
      introPrompt: sanitizeDialogueAndHudText(
        `Tín hiệu lạ trên tần số 94.8 megahertz, khai báo danh tính! [short] Các cổng đê biển ngoài đã sập khóa lúc {cyan:${vanceStartClock}} khi Recon 01 vượt tường nam. [beat] Đồng hồ hiện tại là {cyan:${elenaStartClock}}, còn {amber:${elenaWindowText}} tới {crimson:00:00:00 Giờ G}. [short] Máy định vị bắt được tai nghe bảo vệ đó bên trong {cyan:1F 05 Nhà Kính Phía Tây}: ai đang truyền tin vậy?`,
      ),
      breachFollowup: sanitizeDialogueAndHudText(
        `Nghe rõ, Tiến sĩ Rostova, tôi là Overlord Một trên tàu ngoài khơi. [short] Một người tiên phong đã xâm nhập trước cô mười lăm phút, cứ giữ cảnh giác trong giá lạnh. [beat] Tiến về phía {crimson:Sảnh Chính} và tìm giếng thang xuống các tầng dưới trước nửa đêm.`,
      ),
      extractionFollowup: sanitizeDialogueAndHudText(
        `Cổng đê biển tự động đã khóa chặt, Tiến sĩ Rostova. Lối thoát duy nhất còn mở là {crimson:Giếng Thang Hàng} ở tầng đáy {cyan:The Cradle}. [short] Một nhà thầu bên ngoài đã phá cổng nam vào trước cô mười lăm phút, nên hãy chú ý từng góc khuất. Tiến qua Tầng 1F về phía {crimson:Sảnh Chính} trước {crimson:00:00:00 Giờ G}!`,
      ),
    };
  }

  return {
    introPrompt: sanitizeDialogueAndHudText(
      `Recon 01 Vance, đây là {cyan:Overlord Một Chỉ Huy Hale} trên tần số 94.8 MHz từ tàu tiếp âm ngoài khơi. [short] Sóng bão vừa khóa sập các cổng đê biển lúc {cyan:${vanceStartClock}}, còn {amber:${windowHrs} giờ thực tế} tới {crimson:00:00:00 Giờ G}. [beat] Tôi bắt được tín hiệu của cậu tại {crimson:1F 01 Cổng Nam}: xác nhận tình trạng ngay!`,
    ),
    breachFollowup: sanitizeDialogueAndHudText(
      `Nghe rõ, Vance. [short] Cứ tiến sâu vào trong, rà soát cánh tiếp đón và tránh xa mấy hành lang lộ thiên. [beat] Dưới tầng 1F mọi camera cơ sở đều chết hết rồi, nên hãy giữ cảnh giác và hạn chế tiếng động trong bóng tối.`,
    ),
    extractionFollowup: sanitizeDialogueAndHudText(
      `Các cổng đê biển tự động đã khóa chặt, Vance, lối thoát duy nhất khỏi hòn đảo này là {crimson:Giếng Thang Hàng} dưới đáy cơ sở trước {crimson:00:00:00 Giờ G}. [short] Tiến sâu qua Tầng 1F và tìm đường xuống Tầng Hầm B1!`,
    ),
  };
}

export function getViOverlordRadioIntelMap(opts: {
  operativeId: OperativeId;
  isNightmare: boolean;
  diffLabel: string;
  callsign: string;
  collarStunTxt: string;
  siegeSecTxt: string;
  activeStartClock: string;
  activeWindowTxt: string;
  airlockWaveSec: number;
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
  const {
    operativeId,
    isNightmare,
    diffLabel,
    callsign,
    collarStunTxt,
    siegeSecTxt,
    activeStartClock,
    activeWindowTxt,
    airlockWaveSec,
  } = opts;
  const isElena = operativeId === 'elena';

  return {
    intel_01_deployment: {
      code: isElena ? 'TX 01 // 1F 05 NHÀ KÍNH' : 'TX 01 // 1F 01 CỔNG NAM',
      title: `TX 01 Liên Lạc Phong Tỏa Đê Biển [${diffLabel}]`,
      frequencyLabel: '94.8 MHz // TRẠM TÀU NGOÀI KHƠI OVERLORD MỘT',
      voiceScript: sanitizeDialogueAndHudText(
        isElena
          ? `Bắt được sóng cầu cứu sống trên chín bốn chấm tám từ Nhà Kính Phía Tây, ${callsign}. [short] Đồng hồ điểm {cyan:${activeStartClock}}, mười lăm phút sau lệnh khóa đê biển, cho cô {amber:${activeWindowTxt}} trước khi cơ chế nhiệt hạch thiêu rụi {crimson:The Cradle} thành thủy tinh lúc {crimson:00:00:00 nửa đêm}. [beat] Tránh xa mấy ống băng vỡ, tiến sâu vào trong và hướng tới {crimson:Thang Máy Hàng B2 15}.`
          : `Overlord Một trên tần số chín bốn chấm tám, Vance. [short] Sóng bão vừa kích hoạt khóa sập các cổng đê biển sau lưng cậu lúc {cyan:${activeStartClock}}. [beat] Cậu có {amber:${activeWindowTxt}} tới {crimson:00:00:00 nửa đêm} trước khi cơ chế nhiệt hạch thiêu rụi toàn bộ hòn đảo thành thủy tinh. Cứ tiến sâu vào trong và tránh xa mấy hành lang lộ thiên ra.`,
      ),
      bannerSummary: sanitizeDialogueAndHudText(
        isElena
          ? `Chỉ Huy Hale (TX 01): Đê biển khóa sau {cyan:${activeStartClock}}! Tránh băng vỡ {cyan:1F 05} và tới {crimson:B2 15} trước {crimson:00:00:00}.`
          : `Chỉ Huy Hale (TX 01): Cổng đê biển đã sập! Tới {crimson:Giếng Thang Hàng B2 15} trước cơ chế nhiệt {crimson:00:00:00}.`,
      ),
      bullets: [
        {
          label: 'CƠ CHẾ NHIỆT HẠCH NỬA ĐÊM',
          richLine: sanitizeDialogueAndHudText(
            'Cơ chế nhiệt hạch khai hỏa lúc {crimson:00:00:00 nửa đêm}, hãy tới {crimson:Thang Máy Hàng B2 15} trước khi đảo hóa thủy tinh.',
          ),
        },
        {
          label: 'PHONG TỎA BÃO BIỂN',
          richLine: sanitizeDialogueAndHudText(
            'Các cổng đê biển tự động đã khóa kín; hãy tiến sâu vào trong và tránh {amber:hành lang lộ thiên}.',
          ),
        },
      ],
    },
    intel_02_atrium: {
      code: 'TX 02 // 1F 04 SẢNH CHÍNH',
      title: `TX 02 Thang Máy Ba Huy Hiệu Sảnh Chính [${diffLabel}]`,
      frequencyLabel: '94.8 MHz // TRẠM TÀU NGOÀI KHƠI OVERLORD MỘT',
      voiceScript: sanitizeDialogueAndHudText(
        isElena
          ? `Thiết bị định vị báo cô vừa vào {cyan:1F 04 Sảnh Chính}, ${callsign}. [short] Thông số tời kéo cho thấy lồng {crimson:Thang Máy B1} đã nằm sẵn dưới tầng B1 và bị khóa bởi {cyan:Bệ Ba Huy Hiệu}. [beat] Thu hồi {crimson:Huy Hiệu Mặt Trời, Mặt Trăng và Ngôi Sao} từ {crimson:1F 03, 1F 07 và 1F 09} để vượt khóa gọi thang lên lại.`
          : `Thiết bị định vị báo cậu vừa vào {cyan:1F 04 Sảnh Chính}, ${callsign}. [short] Bản vẽ cho thấy {crimson:Thang Máy B1} phía bắc bị kẹp chặt bởi {cyan:Bệ Ba Huy Hiệu}. [beat] Thu hồi {crimson:Huy Hiệu Mặt Trời, Mặt Trăng và Ngôi Sao} từ {crimson:1F 03, 1F 07 và 1F 09} để nhả kẹp tời kéo.`,
      ),
      bannerSummary: sanitizeDialogueAndHudText(
        isElena
          ? 'Chỉ Huy Hale (TX 02): Lắp {crimson:Mặt Trời, Mặt Trăng, Ngôi Sao} vào {cyan:Bệ 1F 04} để gọi {crimson:Thang Máy B1} lên 1F.'
          : 'Chỉ Huy Hale (TX 02): Lắp {crimson:Mặt Trời, Mặt Trăng, Ngôi Sao} từ {cyan:1F 03, 1F 07, 1F 09} vào {cyan:Bệ 1F 04}.',
      ),
      bullets: [
        {
          label: 'BỆ KHÓA LIÊN ĐỘNG SẢNH CHÍNH',
          richLine: sanitizeDialogueAndHudText(
            isElena
              ? 'Đặt đủ ba {crimson:Huy Hiệu} vào {cyan:Bệ 1F 04} để gọi {crimson:Thang Máy B1} từ tầng dưới lên.'
              : 'Đặt từng {crimson:Huy Hiệu} vào {cyan:Bệ 1F 04} để mở chốt kẹp giếng thang phía bắc.',
          ),
        },
        {
          label: 'BA KHU VỰC CÁNH TRÊN',
          richLine: sanitizeDialogueAndHudText(
            'Rà soát {crimson:Kho Dụng Cụ 1F 03, Kho Dược 1F 07 và Phòng Giám Đốc 1F 09} để mở {crimson:Thang Máy B1}.',
          ),
        },
      ],
    },
    intel_07_quarantine_armory: {
      code: 'TX 03 // HÀNH LANG CÁCH LY 1F',
      title: `TX 03 Mật Mã Y Tế Và Kho Vũ Khí [${diffLabel}]`,
      frequencyLabel: '94.8 MHz // TRẠM TÀU NGOÀI KHƠI OVERLORD MỘT',
      voiceScript: sanitizeDialogueAndHudText(
        `Đang bắt sóng của cô ở {cyan:Cánh Cách Ly Tầng 1F}, ${callsign}. [short] {cyan:Tủ Đồ Y Tế 1F 06} phía đông bắc giữ trang bị dự phòng và mật mã mở {crimson:Kho Vũ Khí 1F 11}. [beat] Theo dõi hình ảnh trong {cyan:Phòng An Ninh 1F 10}, và đừng phí đạn vào tấm khiên trước ngực đám {amber:Riot Husk Giáp Nặng}.`,
      ),
      bannerSummary: sanitizeDialogueAndHudText(
        'Chỉ Huy Hale (TX 03): Lấy mật mã ở {cyan:1F 06} mở {crimson:Kho Vũ Khí 1F 11}, và tránh bắn thẳng vào {amber:khiên Riot Husk}.',
      ),
      bullets: [
        {
          label: 'TIẾP CẬN KHO VŨ KHÍ',
          richLine: sanitizeDialogueAndHudText(
            'Giải mã {cyan:Tủ Y Tế 1F 06} để mở {crimson:Kho Vũ Khí 1F 11} cùng hành lang quay về.',
          ),
        },
        {
          label: 'ĐỐI TƯỢNG MANG KHIÊN THÉP',
          richLine: sanitizeDialogueAndHudText(
            '{amber:Riot Husk Giáp Nặng} làm bật đạn bắn trực diện khỏi tấm khiên thép; hãy đánh sườn chúng.',
          ),
        },
      ],
    },
    intel_03_b1_containment: {
      code: 'TX 04 // B1 01 TRẠM MÙ',
      title: `TX 04 Cảnh Báo Khoang Khử Khuẩn B1 [${diffLabel}]`,
      frequencyLabel: '94.8 MHz // TÍN HIỆU TÀU BIỂN SUY YẾU',
      voiceScript: sanitizeDialogueAndHudText(
        `Đã xuống tới {cyan:Tầng Hầm B1}, ${callsign}, nơi {amber:mọi camera cơ sở đều đã chết}. [short] Cảm biến địa chấn vừa báo một người sống sót bị kẹt trong {crimson:Khoang Khử Khuẩn B1 01} khi lượng oxy tụt dần! [beat] Chuyển nguồn từ {crimson:Cầu Chì 400A ở Máy Phát B1 07} hoặc {cyan:Pin Lithium trong Ống Kỹ Thuật B1 02} ngay kế bên.`,
      ),
      bannerSummary: sanitizeDialogueAndHudText(
        'Chỉ Huy Hale (TX 04): Mở {crimson:Khoang B1 01} bằng {crimson:Cầu Chì 400A B1 07} hoặc {cyan:Pin Lithium B1 02}.',
      ),
      bullets: [
        {
          label: 'MỞ KHÓA KHOANG KHỬ KHUẨN',
          richLine: sanitizeDialogueAndHudText(
            `Mở {crimson:Khoang B1 01} bằng {crimson:Cầu Chì 400A B1 07} hoặc {cyan:Pin B1 02} (giữ ${airlockWaveSec} giây).`,
          ),
        },
        {
          label: 'PHÒNG RỬA ẢNH KÍN ĐÁO',
          richLine: sanitizeDialogueAndHudText(
            '{crimson:Phòng Tối B1 03} phía bắc B1 01 vẫn kín cửa trước mối đe dọa sinh học.',
          ),
        },
      ],
    },
    intel_08_b1_power_morgue: {
      code: 'TX 05 // B1 04 KHÓA THANG HÀNG',
      title: `TX 05 Điện Máy Phát Và Thẻ Đông Lạnh [${diffLabel}]`,
      frequencyLabel: '94.8 MHz // TÍN HIỆU TÀU BIỂN SUY YẾU',
      voiceScript: sanitizeDialogueAndHudText(
        isNightmare
          ? `Bản vẽ cho thấy {crimson:Thang Hàng B1 04 xuống B2} phải mở hai khóa, ${callsign}. [short] Khôi phục {cyan:Điện 480V ở Sảnh Máy Phát B1 07}, rồi tráng {crimson:Cuộn Phim Nhà Xác B1 06} trong {cyan:Phòng Tối B1 03} để lấy {crimson:Thẻ Đông Lạnh ở Hầm B1 10}. [beat] Coi chừng mấy {amber:Van Hơi Đỏ ở B1 07} nếu Goliath dồn góc.`
          : `Bản vẽ cho thấy {crimson:Thang Hàng B1 04 xuống B2} phải mở hai khóa, ${callsign}. [short] Khôi phục {cyan:Điện 480V ở Sảnh Máy Phát B1 07}, và thu hồi {crimson:Thẻ Đông Lạnh ở Phòng Khám Nghiệm B1 05}. [beat] Xả {amber:Van Hơi Đỏ ở B1 07} quanh Goliath, và kiểm tra phim {cyan:B1 03} tìm mã két {crimson:.44 Magnum}.`,
      ),
      bannerSummary: sanitizeDialogueAndHudText(
        isNightmare
          ? 'Chỉ Huy Hale (TX 05): {crimson:Thang B2} cần {cyan:Điện B1 07} và {crimson:Thẻ B1 10} qua {cyan:Bồn Rửa Ảnh B1 03}.'
          : 'Chỉ Huy Hale (TX 05): {crimson:Thang B2} cần {cyan:Điện B1 07} và {crimson:Thẻ B1 05}. Dùng {amber:Van Hơi} chặn Goliath.',
      ),
      bullets: [
        {
          label: 'KHÓA KÉP THANG HÀNG B2',
          richLine: sanitizeDialogueAndHudText(
            isNightmare
              ? 'Mở {crimson:Thang B2 tại B1 04} bằng {cyan:Điện 480V B1 07} và {crimson:Thẻ Đông Lạnh ở B1 10}.'
              : 'Mở {crimson:Thang B2 tại B1 04} bằng {cyan:Điện 480V B1 07} và {crimson:Thẻ Đông Lạnh B1 05}.',
          ),
        },
        {
          label: 'VAN HƠI PHÒNG TUABIN',
          richLine: sanitizeDialogueAndHudText(
            'Xả {amber:Van Hơi Đỏ} trong {cyan:B1 07} để làm choáng Thực Thể 04 Goliath.',
          ),
        },
      ],
    },
    intel_04_bio_warden: {
      code: 'TX 06 // CẢNH BÁO KẺ SĂN ĐỊA CHẤN',
      title: 'TX 06 Cảnh Báo Vòng Cổ Bio Warden',
      frequencyLabel: '94.8 MHz // XUNG ĐỊA CHẤN KHẨN CẤP',
      voiceScript: sanitizeDialogueAndHudText(
        `Xung địa chấn ưu tiên trên chín bốn chấm tám, ${callsign}: {amber:tiếng bước ủng nặng nề} đang càn quét Tầng Hầm B1! [short] {amber:Đừng phí đạn bắn vào thân}, con {amber:Bio Warden} đó bịt kín vết đạn thường ngay khi trúng! [beat] Làm quá tải {cyan:vòng cổ sốc thần kinh} của nó để giữ khựng {cyan:${collarStunTxt} giây}, hoặc tắt đèn sau vật cản để cắt tầm nhìn.`,
      ),
      bannerSummary: sanitizeDialogueAndHudText(
        `Chỉ Huy Hale (TX 06): {amber:Bio Warden tự liền vết đạn}! Quá tải {cyan:Vòng Cổ (${collarStunTxt}s)} hoặc rút vào {crimson:Phòng Tối B1 03}.`,
      ),
      bullets: [
        {
          label: 'NHỊP QUÁ TẢI VÒNG CỔ',
          richLine: sanitizeDialogueAndHudText(
            `Đánh điện hoặc bắn trúng {amber:vòng cổ Bio Warden} để khựng nó trong {cyan:${collarStunTxt} giây}.`,
          ),
        },
        {
          label: 'CẮT ÁNH SÁNG VÀ CHE CHẮN',
          richLine: sanitizeDialogueAndHudText(
            'Tắt nguồn sáng sau vật cản để cắt dấu vết, hoặc rút vào {crimson:Phòng Tối B1 03}.',
          ),
        },
      ],
    },
    intel_09_b1_theater: {
      code: 'TX 07 // CÁNH PHẪU THUẬT ĐÔNG B1',
      title: `TX 07 Hành Lang Ngập Và Phòng Phẫu Thuật [${diffLabel}]`,
      frequencyLabel: '94.8 MHz // CẢNH BÁO ÂM THANH TẦNG HẦM',
      voiceScript: sanitizeDialogueAndHudText(
        `Chú ý bước chân ở cánh phẫu thuật phía đông, ${callsign}. [short] Nước đọng trong {amber:Hành Lang B1 11} vang như sấm trừ khi xoay {cyan:Bánh Xe Van Thoát Nước ở Khoang Bơm B1 08}. [beat] Mang {cyan:đồ gây choáng} từ {cyan:Phòng Chuẩn Bị B1 13} trước khi phá cửa {crimson:Phòng Phẫu Thuật B1 12} nếu muốn kéo đồng đội thoát khỏi {amber:Bio Warden}.`,
      ),
      bannerSummary: sanitizeDialogueAndHudText(
        'Chỉ Huy Hale (TX 07): Xả {amber:nước B1 11} tại {cyan:B1 08}, và lấy đồ gây choáng ở {cyan:B1 13} trước {crimson:B1 12}.',
      ),
      bullets: [
        {
          label: 'VAN XẢ NƯỚC KHOANG BƠM',
          richLine: sanitizeDialogueAndHudText(
            'Xoay {cyan:Bánh Xe Thoát Nước B1 08} để triệt tiêu tiếng vỗ nước ở {amber:Hành Lang B1 11}.',
          ),
        },
        {
          label: 'CAN THIỆP PHÒNG PHẪU THUẬT',
          richLine: sanitizeDialogueAndHudText(
            'Dùng {cyan:lựu choáng hoặc lõi điện B1 13} trong 10 giây tại {crimson:B1 12} để giữ đồng đội an toàn.',
          ),
        },
      ],
    },
    intel_05_b2_cryo: {
      code: 'TX 08 // B2 01 TẦNG ĐÁ SÂU',
      title: `TX 08 Báo Cáo Xuống Tầng Hầm B2 [${diffLabel}]`,
      frequencyLabel: '94.8 MHz // TẠP ÂM TẦNG ĐÁ SÂU',
      voiceScript: sanitizeDialogueAndHudText(
        `Nghe rất yếu qua tầng đá sâu tại {cyan:Sảnh Đáp B2 01}, ${callsign}. [short] Nạp lại pin ở trạm phía đông, mở chốt {cyan:Giếng Thang B2 02} nối ngược về B1 04, và lấy lại nhịp thở ở {crimson:Hầm Bảo Trì B2 03}. [beat] Mang theo {amber:Thảo Dược Lam và Gel Giải Độc} từ {cyan:B2 03 và B2 04} trước khi vượt mương axit.`,
      ),
      bannerSummary: sanitizeDialogueAndHudText(
        'Chỉ Huy Hale (TX 08): Mở chốt {cyan:Thang B2 02}, kiểm tra {crimson:B2 03} và trữ {amber:Thảo Dược Lam} từ {cyan:B2 04}.',
      ),
      bullets: [
        {
          label: 'GIẾNG THANG VÀ TRẠM NẠP',
          richLine: sanitizeDialogueAndHudText(
            'Nạp pin ở {cyan:B2 01}, mở {cyan:Thang B2 02} về B1 04 và trú tại {crimson:Hầm B2 03}.',
          ),
        },
        {
          label: 'CHUẨN BỊ QUA MƯƠNG AXIT',
          richLine: sanitizeDialogueAndHudText(
            'Trữ {amber:Thảo Dược Lam và Gel Giải Độc} ở {cyan:B2 03 và B2 04} trước khi quay tời B2 07.',
          ),
        },
      ],
    },
    intel_10_b2_aqueduct: {
      code: 'TX 09 // ĐÔNG LẠNH & MƯƠNG AXIT B2',
      title: `TX 09 Chất Trung Hòa Và Cầu Kéo [${diffLabel}]`,
      frequencyLabel: '94.8 MHz // TẠP ÂM TẦNG ĐÁ SÂU',
      voiceScript: sanitizeDialogueAndHudText(
        isNightmare
          ? `Cảm biến nhiệt vừa nhảy vọt trong {cyan:Phòng Đông Lạnh B2 05}, ${callsign}! [short] Xả {amber:bốn Van Làm Mát} để đóng băng Hydra, rồi chạy {crimson:Dung Môi B2 08} và {crimson:Chiết Xuất B2 09} qua máy ly tâm. [beat] Giữ sẵn {amber:Thảo Dược Lam} bên mình khi quay {cyan:Cầu Kéo B2 07} qua dòng axit.`
          : `Cảm biến nhiệt vừa nhảy vọt trong {cyan:Phòng Đông Lạnh B2 05}, ${callsign}! [short] Xả {amber:bốn Van Làm Mát} để đóng băng Hydra, rồi pha {crimson:Dung Môi B2 04} với {crimson:Chiết Xuất Thực Vật} thành {crimson:Chất Trung Hòa Lạnh}. [beat] Giữ sẵn {amber:Thảo Dược Lam} khi hạ {cyan:Cầu Kéo Axit B2 07} sang đông.`,
      ),
      bannerSummary: sanitizeDialogueAndHudText(
        'Chỉ Huy Hale (TX 09): Đóng băng Hydra tại {amber:Van Lạnh}, tổng hợp {crimson:Chất Trung Hòa} ở {cyan:B2 05} và hạ {cyan:B2 07}.',
      ),
      bullets: [
        {
          label: 'TỔNG HỢP CHẤT TRUNG HÒA',
          richLine: sanitizeDialogueAndHudText(
            isNightmare
              ? 'Kết hợp {crimson:Dung Môi B2 08 và Chiết Xuất B2 09} trong {cyan:Máy Ly Tâm B2 05} để làm tan {crimson:dây leo B2 07}.'
              : 'Kết hợp {crimson:Dung Môi B2 04 và Chiết Xuất B2 05} trong {cyan:Máy Ly Tâm B2 05} để làm tan {crimson:dây leo B2 07}.',
          ),
        },
        {
          label: 'DÒNG AXIT DƯỚI CẦU KÉO',
          richLine: sanitizeDialogueAndHudText(
            'Giữ sẵn {amber:Thảo Dược Lam hoặc Gel Giải Độc} bên {cyan:Tay Quay B2 07} đề phòng bỏng axit.',
          ),
        },
      ],
    },
    intel_06_aegis_core: {
      code: 'TX 10 // LÕI PHẢN ỨNG B2 13',
      title: `TX 10 Bao Vây Lõi Lò Phản Ứng Sinh Học [${diffLabel}]`,
      frequencyLabel: '94.8 MHz // ĐO ĐẠC NHIỆT KHẨN CẤP',
      voiceScript: sanitizeDialogueAndHudText(
        `Nhiệt lượng lõi đang chạm vạch đỏ, ${callsign}: mở khóa cửa chống nổ tại {cyan:Cầu Điều Khiển B2 10} và tiến vào {crimson:Lõi Lò Phản Ứng B2 13}! [short] Bơm {crimson:Chất Trung Hòa Lạnh} vào {cyan:Cổng Lõi} và giữ boong trong {cyan:${siegeSecTxt} giây}. [beat] Nhắm vào {amber:các u nang đỏ phát sáng} để cắt đứt xúc tu và gỡ trói ngay.`,
      ),
      bannerSummary: sanitizeDialogueAndHudText(
        `Chỉ Huy Hale (TX 10): Bơm {crimson:Chất Trung Hòa} tại {cyan:B2 13} (${siegeSecTxt}s: cắt {amber:U Nang Đỏ Phát Sáng}).`,
      ),
      bullets: [
        {
          label: 'ĐÓNG BĂNG MOTHER STRAIN',
          richLine: sanitizeDialogueAndHudText(
            'Bơm {crimson:Chất Trung Hòa Lạnh} tại {cyan:B2 13} làm vỡ giáp Apex Warden ở {crimson:B2 15}.',
          ),
        },
        {
          label: 'ĐIỂM YẾU U NANG XÚC TU',
          richLine: sanitizeDialogueAndHudText(
            'Đánh trúng {amber:các u nang đỏ phát sáng} để chặt đứt xúc tu gọn ghẽ.',
          ),
        },
      ],
    },
    intel_11_final_30m: {
      code: 'TX 11 // 23:30:00 CÒN 30 PHÚT CUỐI',
      title: `TX 11 Cảnh Báo Ba Mươi Phút Cuối [${diffLabel}]`,
      frequencyLabel: '94.8 MHz // ĐIỆN KHẨN TÀU BIỂN',
      voiceScript: sanitizeDialogueAndHudText(
        `Điện khẩn trên chín bốn chấm tám, ${callsign}! [short] Đồng hồ trên đảo vừa điểm {crimson:23:30:00}, chỉ còn {crimson:ba mươi phút tới 00:00:00 Giờ G}! [beat] Đường ống plasma bên dưới {amber:Tầng Hầm B2} đã vượt ngưỡng hai nghìn độ. [short] Thanh tẩy {cyan:Lõi B2 13}, thu hồi {crimson:Sổ Cái Tổng B2 12}, và tiến tới {crimson:Thang Máy B2 15} ngay!`,
      ),
      bannerSummary: sanitizeDialogueAndHudText(
        'Chỉ Huy Hale (TX 11): Đồng hồ {crimson:23:30:00} ({crimson:còn 30p})! Thanh tẩy {cyan:B2 13}, lấy {crimson:Sổ Cái B2 12}, tới {crimson:B2 15}!',
      ),
      bullets: [
        {
          label: 'BA MƯƠI PHÚT TỚI NỬA ĐÊM',
          richLine: sanitizeDialogueAndHudText(
            'Đúng {crimson:00:00:00}, luồng plasma Giờ G sẽ thủy tinh hóa mọi tầng của {crimson:The Cradle}.',
          ),
        },
        {
          label: 'DANH MỤC TRIỆT THOÁT CUỐI',
          richLine: sanitizeDialogueAndHudText(
            'Hoàn tất {cyan:Thanh Tẩy B2 13}, giữ {crimson:Sổ Cái Tổng B2 12} và lên {crimson:Thang Máy B2 15}.',
          ),
        },
      ],
    },
    intel_12_freight_climax: {
      code: 'TX 12 // GIẾNG THANG HÀNG B2 15',
      title: `TX 12 Sổ Cái Tổng Và Chặng Đi Lên Cuối [${diffLabel}]`,
      frequencyLabel: '94.8 MHz // KÊNH TRIỆT THOÁT NGOÀI KHƠI',
      voiceScript: sanitizeDialogueAndHudText(
        `Chặng cuối rồi, ${callsign}! [short] Đừng rời đi tay không thiếu {crimson:Sổ Cái Tổng Necrogenesis} trong {cyan:Kho Dữ Liệu B2 12} kẻo không ai lật tẩy được đêm nay, và gom thêm đạn ở {crimson:B2 14}. [beat] Trên {crimson:Thang Máy Hàng B2 15}, kích hoạt {amber:Trụ Sốc Điện góc boong} để ghìm Apex Warden tới khi {crimson:Súng Điện Từ Trần} rơi xuống!`,
      ),
      bannerSummary: sanitizeDialogueAndHudText(
        'Chỉ Huy Hale (TX 12): Lấy {crimson:Sổ Cái B2 12}, rồi dùng {amber:Trụ Sốc Điện} và {crimson:Súng Điện Từ Trần} trên {crimson:B2 15}!',
      ),
      bullets: [
        {
          label: 'BẰNG CHỨNG SỔ CÁI TỔNG',
          richLine: sanitizeDialogueAndHudText(
            'Mang theo {crimson:Sổ Cái Tổng từ B2 12} bảo đảm Aegis không thể bưng bít dịch bệnh.',
          ),
        },
        {
          label: 'CHẶNG ĐỈNH GIẾNG THANG HÀNG',
          richLine: sanitizeDialogueAndHudText(
            'Kích hoạt {amber:Trụ Sốc Điện} trên {crimson:B2 15} và khai hỏa {crimson:Súng Điện Từ Trần} để dọn sạch giếng thang.',
          ),
        },
      ],
    },
  };
}

export const VI_CUTSCENE_TEXT = {
  scene_01_vance: {
    subtitle: sanitizeDialogueAndHudText(
      'Cửa sập bị hàn kín từ bên ngoài rồi. Được thôi, {crimson:Daniel}, em đang ở đâu?',
    ),
    voiceScript: sanitizeDialogueAndHudText(
      'Cửa sập bị hàn kín từ bên ngoài rồi. [short] Được thôi, Daniel, em đang ở đâu?',
    ),
    titleBadge: 'CẢNH 01 // 1F 01 CỔNG NAM',
  },
  scene_01_elena: {
    subtitle: sanitizeDialogueAndHudText(
      'Cú rơi qua ống thông gió ổn cả, và {cyan:bộ đàm 94.8 MHz} của bảo vệ đã bắt được Hale. Khoan đã... một chiếc {cyan:kính chống bạo động vỡ} bên bồn cây, có khắc tên {amber:Hạ sĩ D. Vance} trên dây đeo.',
    ),
    voiceScript: sanitizeDialogueAndHudText(
      'Cú rơi qua ống thông gió ổn cả, và bộ đàm 94.8 megahertz của bảo vệ đã bắt được Hale. [short] Khoan đã... một chiếc kính chống bạo động vỡ bên bồn cây, có khắc tên Hạ sĩ D. Vance trên dây đeo.',
    ),
    titleBadge: 'CẢNH 01 // 1F 05 NHÀ KÍNH PHÍA TÂY',
  },
  scene_02: {
    subtitleVance: sanitizeDialogueAndHudText(
      '{amber:Giáp trước ngực} chặn đứng cả ụ súng tự động. Phải đánh vòng ra sau lưng nó.',
    ),
    voiceVance: sanitizeDialogueAndHudText(
      'Giáp trước ngực chặn đứng cả ụ súng tự động. [short] Phải đánh vòng ra sau lưng nó.',
    ),
    subtitleElena: sanitizeDialogueAndHudText(
      '{amber:Tấm giáp dày} che kín trước ngực. Bắn thẳng mặt sẽ chẳng ăn thua gì.',
    ),
    voiceElena: sanitizeDialogueAndHudText(
      'Tấm giáp dày che kín trước ngực. [short] Bắn thẳng mặt sẽ chẳng ăn thua gì.',
    ),
    titleBadge: 'CẢNH 02 // 1F 08 HÀNH LANG PHÍA BẮC',
  },
  scene_03_vance: [
    'Giơ tay lên! Cho tôi thấy hai bàn tay, ngay lập tức!',
    'Đừng bắn! Làm ơn, tôi không có vũ khí! Áo blouse đây, nhìn đi, tôi làm việc ở đây!',
    'Rostova... khu đông lạnh. Tôi là Vance, nhà thầu giải cứu. Tránh xa cầu thang chính ra, tôi đang xuống tầng B1.',
  ],
  scene_03_elena: [
    'Khoan, khoan, đừng bắn! Tiến sĩ Elena Rostova, khu đông lạnh!',
    'Bình tĩnh đi, Rostova. Tôi là Vance. Khóa cửa sau lưng cô lại và cúi thấp đầu xuống.',
  ],
  scene_03_badge: 'CẢNH 03 // 1F 10 TRUNG TÂM AN NINH',
  scene_04: {
    subtitleVance: sanitizeDialogueAndHudText(
      'Camera tòa nhà dưới này chết sạch rồi, Hale. Tôi bật truyền trực tiếp {cyan:camera thân người} ngay đây.',
    ),
    voiceVance: sanitizeDialogueAndHudText(
      'Camera tòa nhà dưới này chết sạch rồi, Hale. [short] Tôi bật truyền trực tiếp camera thân người ngay đây.',
    ),
    subtitleElena: sanitizeDialogueAndHudText(
      'Tín hiệu camera cơ sở bị cắt hoàn toàn rồi. Tôi chuyển {cyan:camera ve áo} sang phát trực tiếp ngay bây giờ.',
    ),
    voiceElena: sanitizeDialogueAndHudText(
      'Tín hiệu camera cơ sở bị cắt hoàn toàn rồi. [short] Tôi chuyển camera ve áo sang phát trực tiếp ngay bây giờ.',
    ),
    titleBadge: 'CẢNH 04 // B1 01 THANG MÁY DỊCH VỤ',
  },
  scene_05: {
    subtitleVance: sanitizeDialogueAndHudText(
      'Đạn bật hết khỏi người hắn! Nhìn cái {cyan:vòng cổ phát sáng} trên cổ hắn kìa.',
    ),
    voiceVance: sanitizeDialogueAndHudText(
      'Đạn bật hết khỏi người hắn! [short] Nhìn cái vòng cổ phát sáng trên cổ hắn kìa.',
    ),
    subtitleElena: sanitizeDialogueAndHudText(
      'Julian... lạy Chúa. Cái {cyan:vòng cổ sốc điện} đó là thứ duy nhất đang kìm hãm ông ấy.',
    ),
    voiceElena: sanitizeDialogueAndHudText(
      'Julian... lạy Chúa. [short] Cái vòng cổ sốc điện đó là thứ duy nhất đang kìm hãm ông ấy.',
    ),
    titleBadge: 'CẢNH 05 // B1 01 KÍNH QUAN SÁT',
  },
  scene_06: {
    subtitle: (name: string) =>
      sanitizeDialogueAndHudText(
        `${name}! Lùi lại! Đánh vào {cyan:vòng cổ} của hắn hoặc kéo sự chú ý sang phía khác!`,
      ),
    voice: (name: string) =>
      sanitizeDialogueAndHudText(
        `${name}! Lùi lại! [short] Đánh vào vòng cổ của hắn hoặc kéo sự chú ý sang phía khác!`,
      ),
    titleBadge: 'CẢNH 06 // B1 12 PHÒNG PHẪU THUẬT',
  },
  scene_07: {
    subtitleVance: (call: string) =>
      sanitizeDialogueAndHudText(
        `Anh tới rồi, ${call}! Giữ cảnh giác nhé, tôi sẽ báo {amber:điểm yếu} và hỗ trợ hồi máu cho anh.`,
      ),
    voiceVance: (call: string) =>
      sanitizeDialogueAndHudText(
        `Anh tới rồi, ${call}! [short] Giữ cảnh giác nhé, tôi sẽ báo điểm yếu và hỗ trợ hồi máu cho anh.`,
      ),
    subtitleElena: (call: string) =>
      sanitizeDialogueAndHudText(
        `Cô xuống lâu thật đấy, ${call}. Bám sát vào, tôi bọc hậu cho.`,
      ),
    voiceElena: (call: string) =>
      sanitizeDialogueAndHudText(
        `Cô xuống lâu thật đấy, ${call}. [short] Bám sát vào, tôi bọc hậu cho.`,
      ),
    titleBadge: 'CẢNH 07 // B2 01 SẢNH HÀNG HÓA',
  },
  scene_08: {
    subtitlePartner: sanitizeDialogueAndHudText(
      'Chân tôi bị kẹt rồi! Phá vỡ {crimson:u nang đỏ} đang phát sáng trên xúc tu kia đi!',
    ),
    voicePartner: sanitizeDialogueAndHudText(
      'Chân tôi bị kẹt rồi! [short] Phá vỡ u nang đỏ đang phát sáng trên xúc tu kia đi!',
    ),
    subtitleSolo: sanitizeDialogueAndHudText(
      '{cyan:Chất trung hòa} đã khóa! Quá trình thanh tẩy lõi bắt đầu, giữ vững sàn này!',
    ),
    voiceSolo: sanitizeDialogueAndHudText(
      'Chất trung hòa đã khóa! [short] Quá trình thanh tẩy lõi bắt đầu, giữ vững sàn này!',
    ),
    coreLockHud:
      'CHẤT TRUNG HÒA ĐÃ KHÓA // SÓNG BĂNG ÂM ĐỘ ĐANG LAN KHẮP SÀN!',
    titleBadge: 'CẢNH 08 // B2 13 LÕI LÒ PHẢN ỨNG SINH HỌC',
  },
  scene_09: {
    subtitleShatteredElena: sanitizeDialogueAndHudText(
      'Lớp vỏ của ông ấy cuối cùng cũng nứt vỡ rồi! Kết thúc chuyện này trước {crimson:nửa đêm} thôi!',
    ),
    voiceShatteredElena: sanitizeDialogueAndHudText(
      'Lớp vỏ của ông ấy cuối cùng cũng nứt vỡ rồi! [short] Kết thúc chuyện này trước nửa đêm thôi!',
    ),
    subtitleShatteredVance: sanitizeDialogueAndHudText(
      '{cyan:Khí băng} đã làm vỡ giáp của hắn rồi! Tới điểm cuối rồi đấy, gã khổng lồ!',
    ),
    voiceShatteredVance: sanitizeDialogueAndHudText(
      'Khí băng đã làm vỡ giáp của hắn rồi! [short] Tới điểm cuối rồi đấy, gã khổng lồ!',
    ),
    subtitleIntactElena: sanitizeDialogueAndHudText(
      'Lớp vỏ của ông ấy chưa đóng băng! Giữ vững sàn thang máy cho tới khi lên mặt đất!',
    ),
    voiceIntactElena: sanitizeDialogueAndHudText(
      'Lớp vỏ của ông ấy chưa đóng băng! [short] Giữ vững sàn thang máy cho tới khi lên mặt đất!',
    ),
    subtitleIntactVance: sanitizeDialogueAndHudText(
      'Giáp của hắn vẫn đang {amber:tái tạo}! Trụ vững qua chặng đi lên tới mặt đất!',
    ),
    voiceIntactVance: sanitizeDialogueAndHudText(
      'Giáp của hắn vẫn đang tái tạo! [short] Trụ vững qua chặng đi lên tới mặt đất!',
    ),
    hudBanner:
      'THANG HÀNG ĐANG ĐI LÊN // CHỦNG APEX ĐANG LAO XUỐNG TỪ TRÊN!',
    titleBadge: 'CẢNH 09 // B2 15 THANG MÁY HÀNG',
  },
  b1AirlockBulkhead: {
    elenaRoute:
      'Cửa kẹt cứng rồi, bác sĩ! Đi tiếp đi, xuống thẳng tầng B2!',
    vanceRoute:
      'Vance, cửa sập đang rơi! Đừng dừng lại vì tôi, xuống B2 và ngăn Sterling lại!',
    titleBadge: 'KHOANG KHỬ KHUẨN B1 // VÁCH NGĂN ĐÓNG KÍN',
  },
  b1AirlockTrust: {
    vanceRoute: [
      'Anh không nhất thiết phải mở cánh cửa đó... hầu hết những kẻ mặc quân phục như anh đều đã bỏ mặc tôi.',
      'Em trai tôi Daniel đi cùng Đội Bốn khi còi báo động vang lên. Tôi chán cảnh bỏ người ở lại rồi, Elena. Bám sát vào.',
    ],
    elenaRoute: [
      'Cứ tưởng xong đời trong đó rồi chứ. Cô gan dạ hơn cái áo blouse trắng đấy, bác sĩ.',
      'Tôi là Elena. Và thứ đang săn đuổi chúng ta dưới này từng là thầy hướng dẫn của tôi, Julian Thorne... tôi sẽ không bỏ chạy cho tới khi sửa xong thứ chúng tôi đã khơi mào.',
    ],
    titleBadge: 'KHOANG B1 05 // NIỀM TIN ĐƯỢC XÂY DỰNG',
  },
  b112Sterilizer: {
    elenaRoute: (callName: string) =>
      `Chạy tới thang hàng B2 đi, ${callName}! Hắn không thấy đường qua làn hơi nước đâu, đi mau!`,
    vanceRoute: (callName: string) =>
      `Chạy tới thang hàng B2 đi, ${callName}! Tôi phá vỡ ống hơi nước rồi, đi ngay lúc hắn đang mù!`,
    titleBadge: 'CẢNH B1 12 // ĐÁNH LẠC HƯỚNG BẰNG HƠI NƯỚC',
  },
  b207Sacrifice: {
    elenaRoute: (call: string) =>
      `Bánh răng kẹt chặt rồi, ${call}! Qua cầu ngay đi, đừng ngoảnh lại!`,
    vanceRoute: (call: string) =>
      `Cầu khóa rồi... tôi không nhảy qua nổi đâu, ${call}. Hoàn tất chất trung hòa đi!`,
    titleBadge: 'CẢNH B2 07 // KHÓA BÁNH RĂNG CẦU KÉO',
  },
  b213ValveSacrifice: {
    elenaRoute: (call: string) =>
      `Hạ gục con quái vật trên thang máy đi, ${call}! Di chuyển ngay!`,
    vanceRoute: (call: string) =>
      `Ra thang máy hàng ngay đi, ${call}! Tôi đang đóng kín cửa lõi từ bên trong!`,
    titleBadge: 'CẢNH B2 13 // ĐÓNG VAN CÁCH LY LÕI',
  },
  b214Pact: {
    elenaRoute:
      'Đồng hồ sắp chạm số không rồi, Elena. Dù thứ gì đang đợi trong giếng thang máy kia, cứ bám sát sau lưng tôi. Chúng ta sẽ cùng bước ra khỏi đây.',
    vanceRoute:
      'Lõi đã thanh tẩy xong và chúng ta có mọi thứ Sterling định che giấu, Marcus. Chặng đi lên cuối cùng đấy. Đừng có liều lĩnh lúc này.',
    titleBadge: 'B2 14 SẢNH LÀM MÁT // GIAO ƯỚC TRƯỚC THANG MÁY',
  },
  b208FrozenCorporal: {
    blackBox:
      'Khóa vượt quyền vách ngăn đã đóng! Giữ kín các cửa đông lạnh, đừng để chúng tới được thang máy!',
    elenaLine:
      'Gửi Daniel, Mãi Mãi, Sarah và Lily... Anh ấy tự khóa khu phụ từ bên trong để chúng không tới được thang máy. Yên nghỉ nhé, Hạ sĩ. Tôi sẽ đảm bảo gia đình anh biết sự thật.',
    vanceLine:
      'Thậm chí còn không kịp nói lời từ biệt... chỉ giữ chặt cánh cửa cho tới khi cái lạnh cướp mất em. Anh giữ mặt dây chuyền đây rồi, Danny. Sarah và Lily sẽ biết em đã làm gì.',
    partnerAfterElena:
      'Cảm ơn cô, Elena... Kết thúc chuyện này vì thằng bé thôi.',
    partnerAfterVance:
      'Anh ấy tự khóa khu phụ từ bên trong để chúng không tới được thang máy, Marcus. Tôi thề chúng ta sẽ đưa sự thật tới tận tay Sarah và Lily.',
    titleBadge: 'B2 08 KHU PHỤ ÂM ĐỘ // HẠ SĨ DANIEL VANCE',
  },
  b204StageOnePurge: {
    terminal:
      'Các bình mầm bệnh Giai đoạn Một đã được thanh tẩy. Chất xúc tác Trung Hòa Đông Lạnh tinh khiết đã tổng hợp xong.',
    elenaLine:
      'Tên tôi từng nằm trên công thức khơi mào tất cả chuyện này... giờ nó sẽ tự tay chấm dứt chuyện này.',
    vanceLine:
      'Kho riêng của Rostova... cô ấy tự đốt sạch mẫu bệnh của mình và để sẵn chất trung hòa. Cô ấy đã tìm cách ngăn chuyện này ngay từ ngày đầu.',
    partnerAfterElena:
      'Cô ở lại dọn dẹp đống hỗn độn của Sterling thay vì bỏ chạy, Elena. Mang chất xúc tác đó tới lõi thôi.',
    partnerAfterVance:
      'Cảm ơn vì đã tin tôi, Marcus. Bơm vào lõi và kết thúc những gì Julian đã bắt đầu thôi.',
    titleBadge: 'B2 04 KHO ĐÔNG LẠNH // THANH TẨY GIAI ĐOẠN MỘT',
  },
  defeat2c: {
    titleBadge: 'B2 // ĐỒNG ĐỘI GỤC NGÃ',
    elenaCoverBurst:
      'Tôi găm chân chúng lại rồi, đi tiếp đi! Tôi sẽ tự lết về hướng cầu thang thoát hiểm!',
    vanceCoverBurst:
      'Đừng đứng khựng lại, chạy tiếp đi! Tôi đã chặn đường rút của chúng rồi!',
    vanceReaction:
      'Elena… tôi giữ được tuyến này rồi. Hẹn gặp lại ở cửa thang máy.',
    elenaReaction:
      'Marcus… giữ vững nhịp thở nhé. Tôi sẽ kết thúc chuyện này và quay lại đón anh.',
  },
  partnerCallNames: {
    elenaTrust: 'Elena',
    elenaGuarded: 'Rostova',
    elenaDoc: 'bác sĩ',
    vanceTrust: 'Marcus',
    vanceGuarded: 'Vance',
  },
  introChoices: {
    vanceBreach:
      'Vành đai cổng trước đã thất thủ, Hale, nhân viên đã biến dị thành Bio Husk hết rồi! [short] Tôi đang tiến vào {crimson:The Cradle} để tìm Daniel và mở đường triệt thoát.',
    elenaBreach:
      'Tiến sĩ Elena Rostova, khu đông lạnh đây! Tôi nhặt được bộ đàm 94.8 MHz của lính gác Khu Bốn bên bồn cây, nơi Hạ sĩ Daniel Vance đã giữ cửa cho chúng tôi. [short] Đang tiến về Sảnh Chính với {cyan:Thẻ Phòng Lab} và Máy Quét Sinh Học.',
    vanceExtraction:
      'Cổng sập phía nam bị hàn chết bằng hồ quang rồi, Hale! [short] Cho tôi bản vẽ đường rút lui trước 00:00 Giờ G ngay.',
    elenaExtraction:
      'Tiến sĩ Elena Rostova, khu đông lạnh đây! Tôi tìm thấy bộ đàm 94.8 MHz của bảo vệ sau khi rơi từ ống thông gió nhà kính. [short] Cửa sập cách ly đã khóa kín phòng lab, hãy chỉ cho tôi lối thoát khỏi {crimson:The Cradle} trước Giờ G.',
  },
} satisfies LocalizedCutsceneTextSet;

export const VI_BREADCRUMBS: LocalizedBreadcrumbSet = {
  f105BadgeVance: {
    bannerTitle: 'ĐÃ THU HỒI: THẺ ID BỊ NỨT',
    bannerDetail: 'Hạ sĩ D. Vance // An Ninh Khu Bốn',
    voice: 'Khu Bốn... nứt ngay giữa bảng tên. Nó không đời nào vô tình làm rơi thứ này.',
  },
  f105VisorElena: {
    bannerTitle: 'ĐÃ THU HỒI: KÍNH CHỐNG BẠO ĐỘNG VỠ',
    bannerDetail: 'Bộ Đàm Chiến Thuật Khu 4 // Hạ sĩ D. Vance trên dây đeo',
    voice: 'Hạ sĩ Daniel Vance... lạy Chúa, tấm kính vỡ nát rồi. Sao các đội an ninh lại nổ súng ngay trong nhà kính chứ?',
  },
  f107TrialVance:
    'Tiến sĩ Elena Rostova... dấu xác nhận của cô ta nằm trên từng hồ sơ vũ khí sinh học ở đây. Hoặc cô ta nhúng chàm, hoặc Sterling đã đổ hết lên đầu cô ta.',
  f107TrialElena:
    'Không, khoan đã... đó là mã lô của tôi. Chữ ký của tôi. Họ đã lấy công trình tái tạo mô của tôi để thử nghiệm trên người mà không hề báo cho tôi...',
  b108BarricadeVance:
    'Ba băng đạn rỗng xếp thành vòng cung gọn gàng... và bức ảnh sinh nhật bé Lily. Ráng lên nhé, Danny. Anh đã hứa với Sarah là sẽ đưa em về nhà.',
  b108BarricadeElena:
    'Anh ấy một mình giữ hành lang này để đội tôi kịp đóng cửa tầng dưới... tôi chỉ là một nhà hóa học, tôi chưa từng muốn ai phải chết vì nghiên cứu của mình.',
  b110DiagnosticVance:
    'Thorne tự biến mình thành thứ quái vật đó chỉ để khóa chặt tầng B1... ông già đã cố nhốt chặt dịch bệnh ở dưới này.',
  b110DiagnosticElena:
    'Julian... nhịp tim của thầy tăng vọt ngay trước khi vỡ tuyến. Thầy tự tiêm vào người chỉ để chặn đội tấn công của Sterling khỏi kho của em.',
};

export function getViAmbientLines(
  triggerId: AmbientTriggerId,
  operativeId: OperativeId,
  hasMasterLedger: boolean,
): {
  speaker: VoiceSpeaker;
  text: string;
  prosody: VoiceProsody;
  channel: VoiceChannel;
}[] {
  const isElena = operativeId === 'elena';
  switch (triggerId) {
    case 'ambient_low_ammo':
      return isElena
        ? [
            {
              speaker: 'ELENA',
              text: 'Sắp cạn đạn rồi. Vững tay nào, Elena... bắn thật chắt chiu những viên cuối.',
              prosody: 'CLINICAL',
              channel: 'LOCAL',
            },
          ]
        : [
            {
              speaker: 'VANCE',
              text: 'Còn ba viên... ổ khóa tập đoàn rẻ tiền mà đạn đồng chẳng bao giờ đủ.',
              prosody: 'DRY',
              channel: 'LOCAL',
            },
          ];
    case 'ambient_warden_escape':
      return isElena
        ? [
            {
              speaker: 'ELENA',
              text: 'Hệ thần kinh của Julian đang áp chế hoàn toàn bộ giới hạn... đừng đối đầu trực diện với ông ấy.',
              prosody: 'GUARDED',
              channel: 'LOCAL',
            },
          ]
        : [
            {
              speaker: 'VANCE',
              text: 'Cái vòng cổ thần kinh đó phóng điện vài giây một lần... tránh xa tầm mắt của hắn ra.',
              prosody: 'SHAKEN',
              channel: 'LOCAL',
            },
          ];
    case 'ambient_zone3_cold':
      return isElena
        ? [
            {
              speaker: 'ELENA',
              text: 'Nhiệt độ sụt giảm không phải do mất điện... có người đã chỉnh đường ống đông lạnh bằng tay.',
              prosody: 'CLINICAL',
              channel: 'LOCAL',
            },
          ]
        : [
            {
              speaker: 'VANCE',
              text: 'Vách ngăn bị cong vênh từ bên trong. Có thứ gì đó rất nặng muốn thoát ra... hơi thở đã làm mờ hết thước ngắm rồi.',
              prosody: 'DRY',
              channel: 'LOCAL',
            },
          ];
    case 'ambient_critical_heal':
      return isElena
        ? [
            {
              speaker: 'ELENA',
              text: 'Mạch đang ổn định lại. Cứ tiếp tục di chuyển thôi.',
              prosody: 'RESOLUTE',
              channel: 'LOCAL',
            },
          ]
        : [
            {
              speaker: 'VANCE',
              text: 'Già quá rồi để tăng ca kiểu này... đi tiếp thôi.',
              prosody: 'GUARDED',
              channel: 'LOCAL',
            },
          ];
    case 'ambient_b2_core_friction':
      if (hasMasterLedger) {
        return [
          {
            speaker: 'VANCE',
            text: 'Chúng ta đã có sổ cái của Sterling rồi, Elena. Mỗi phút dưới này đều cắt bớt đường lên thang máy.',
            prosody: 'DRY',
            channel: 'LOCAL',
          },
          {
            speaker: 'ELENA',
            text: 'Nếu tôi bỏ mặc lò phản ứng đó chưa khóa, Marcus, mầm bệnh sẽ tràn ra đại dương lúc nửa đêm. Đi tiếp đi.',
            prosody: 'RESOLUTE',
            channel: 'LOCAL',
          },
        ];
      }
      return [
        {
          speaker: 'VANCE',
          text: 'Chúng ta đang đốt thời gian dưới này đấy, Elena. Đồng hồ thanh tẩy chẳng đợi phòng thí nghiệm của cô đâu.',
          prosody: 'DRY',
          channel: 'LOCAL',
        },
        {
          speaker: 'ELENA',
          text: 'Nếu tôi không trung hòa lõi đó trước, Marcus, chẳng thứ gì rời khỏi hòn đảo này còn sống đâu. Đi tiếp đi.',
          prosody: 'RESOLUTE',
          channel: 'LOCAL',
        },
      ];
    case 'ambient_b2_ambush_clear':
      return [
        {
          speaker: 'VANCE',
          text: 'Không tệ với một người mặc áo blouse trắng. Cô không hề bị cóng.',
          prosody: 'DRY',
          channel: 'LOCAL',
        },
        {
          speaker: 'ELENA',
          text: 'Tôi là nhà di truyền học đông lạnh, Marcus. Bị cóng là điều duy nhất tôi không bao giờ làm.',
          prosody: 'CLINICAL',
          channel: 'LOCAL',
        },
      ];
    case 'ambient_b2_post_locket':
      return isElena
        ? [
            {
              speaker: 'VANCE',
              text: 'Cảm ơn cô đã giữ mặt dây chuyền đó, Elena. Sarah xứng đáng được biết.',
              prosody: 'SOMBER',
              channel: 'LOCAL',
            },
          ]
        : [
            {
              speaker: 'ELENA',
              text: 'Anh ấy đã câu đủ thời gian cho đội của tôi đóng tầng B1, Marcus. Chúng ta sẽ không để sự hy sinh đó uổng phí.',
              prosody: 'RESOLUTE',
              channel: 'LOCAL',
            },
          ];
  }
}

export const VI_DEFEAT_LINES = {
  elenaBeat1: 'Mẫu vật... không thể để Aegis... chôn vùi nó...',
  vanceBeat1: 'Không... không thể thế này... Hale, lấy dữ liệu đi...',
  elenaBeat2:
    'Elena, trả lời đi! Tiến sĩ Rostova, cô nghe rõ không? Tín hiệu mất hẳn rồi!',
  vanceBeat2: 'Vance? Vance, trả lời đi! Nghe rõ không! Mất tín hiệu của cậu ta rồi!',
  zeroHourAi:
    'Đồng hồ chạm Giờ G: 00:00:00 nửa đêm. [beat] Tiến hành thanh trùng nhiệt hạch toàn cơ sở The Cradle. [short] Mọi dấu hiệu sinh học đã bị xóa sạch.',
  wardenAi:
    'Chỉ thị Bio Warden hoàn tất. [beat] Mất tín hiệu... Sinh hiệu kẻ xâm nhập đã tắt.',
  apexAi:
    'Mẫu vật Apex đang hoạt động. [beat] Mất tín hiệu... Sinh hiệu vật chủ đã ngừng đập.',
  deepAi:
    'Mối đe dọa sinh học đã bị vô hiệu hóa. [beat] Mất tín hiệu... Cách ly The Cradle được duy trì.',
  causeLabels: {
    bio_husk: 'BIO HUSK (XÁC SỐNG ĐỘT BIẾN)',
    blind_crawler: 'KẺ BÒ MÙ (PHỤC KÍCH ÂM THANH)',
    acid_spitter: 'KẺ PHUN AXIT (NHIỄM ĐỘC ĂN MÒN)',
    armored_riot_husk: 'RIOT HUSK GIÁP NẶNG (ĐẬP KHIÊN)',
    bio_warden: 'BIO WARDEN (KẺ TRUY ĐUỔI)',
    boss: 'THỰC THỂ 04: GOLIATH',
    hydra: 'MÃNG XÀ THỰC VẬT (TRÙM AXIT)',
    apex: 'APEX BIO WARDEN (THỂ TỐI THƯỢNG)',
    zero_hour: 'KẾT THÚC XẤU C // 00:00:00 THANH TRÙNG GIỜ G',
  } satisfies Record<string, string> & Record<DeathCauseType, string>,
};

export interface ViEndingBuild {
  subtitleTagline: string;
  chronicleParagraphs: string[];
  voicedSteps: {
    speaker: DialogueSpeaker;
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
}

export function buildViRelicContinuityParagraph(opts: {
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
  const isSurvivor =
    endingId === 'ending_01' ||
    endingId === 'ending_02' ||
    endingId === 'ending_03' ||
    endingId === 'ending_04' ||
    endingId === 'ending_05' ||
    endingId === 'ending_06';

  if (isSurvivor) {
    const locketClause = danielLocketRecovered
      ? 'Với chiếc Mặt Dây Chuyền Đồng khắc dòng chữ Gửi Daniel, Mãi Mãi, Sarah và Lily thu hồi từ B2 08, Hạ sĩ Daniel Vance được minh oan hoàn toàn khi kỷ vật cùng trợ cấp tử tuất được trao tận tay Sarah và bé Lily Vance.'
      : isElena
        ? 'Bên dưới Tầng Hầm B2, người hạ sĩ Khu Bốn đông cứng tại B2 08 cùng kỷ vật gia đình vẫn nằm lại phía sau vách ngăn nhiệt đã niêm phong.'
        : 'Bị bỏ lại trong Khu Phụ B2 08 lạnh giá, Mặt Dây Chuyền Đồng của Daniel Vance không thể trở về tay Sarah và bé Lily Vance.';

    const driveClause = whistleblowerDriveRecovered
      ? 'Đồng thời, Ổ Dữ Liệu Tố Giác Aegis mã hóa của Tiến sĩ Elena Rostova từ B2 04 đã phơi bày chữ ký giả mạo của Giám đốc Sterling trong các thử nghiệm lâm sàng trước tòa án công khai, rửa sạch hoàn toàn tên tuổi khoa học của Elena.'
      : 'Vì Ổ Dữ Liệu Tố Giác Aegis vẫn nằm lại trong Kho Đông Lạnh B2 04, bằng chứng chữ ký giả mạo của Giám đốc Sterling trên hồ sơ Giai đoạn Một tiếp tục bị chôn vùi trong kiện tụng mật.';

    return `${locketClause} ${driveClause}`;
  }

  if (danielLocketRecovered && whistleblowerDriveRecovered) {
    return 'Trước khi đợt thanh trùng nhiệt hạch nửa đêm cắt đứt liên lạc tầng hầm, gói tin phát cuối cùng trên tần số 94.8 MHz của Overlord Hale đã kịp ghi nhận hồ sơ Hộp Đen của Hạ sĩ Daniel Vance cùng Ổ Dữ Liệu Tố Giác Aegis của Elena, gửi lời minh oan tới Sarah và Lily Vance đồng thời phơi bày lệnh thử nghiệm giả mạo của Sterling.';
  }
  if (danielLocketRecovered) {
    return 'Trước khi đợt thanh trùng nửa đêm nuốt chửng Khu Vực 09, gói tin cuối trên tần số 94.8 MHz của Overlord Hale đã trích xuất hồ sơ Hộp Đen và kỷ vật của Hạ sĩ Daniel Vance để minh oan cho anh trước Sarah và Lily Vance, trong khi Ổ Dữ Liệu Tố Giác Aegis của Elena vẫn nằm lại trong B2 04.';
  }
  if (whistleblowerDriveRecovered) {
    return 'Trước khi đợt thanh trùng nửa đêm thiêu rụi Khu Vực 09, gói tin 94.8 MHz cuối cùng của Overlord Hale đã tải lên Ổ Dữ Liệu Tố Giác Aegis khỏi The Cradle để phơi bày chữ ký giả mạo của Sterling, dù Mặt Dây Chuyền Đồng của Daniel Vance vẫn chưa kịp thu hồi từ B2 08.';
  }
  return 'Trước khi đợt thanh trùng nửa đêm cắt đứt sóng mang 94.8 MHz, gói tin cuối cùng của Overlord Hale chỉ kịp lưu trữ dữ liệu đo đạc một phần: cả Mặt Dây Chuyền Đồng của Daniel Vance tại B2 08 lẫn Ổ Dữ Liệu Tố Giác Aegis của Elena tại B2 04 đều nằm lại trong Khu Vực 09.';
}

export function getViEndingContent(opts: {
  endingId: EndingId;
  operativeId: OperativeId;
  partnerState: PartnerState;
}): ViEndingBuild {
  const {endingId, operativeId, partnerState} = opts;
  const isElena = operativeId === 'elena';
  const opSpeaker: 'VANCE' | 'ELENA' = isElena ? 'ELENA' : 'VANCE';
  const partnerSpeaker: 'VANCE' | 'ELENA' = isElena ? 'VANCE' : 'ELENA';
  const partnerFullName = isElena ? 'MARCUS VANCE' : 'TS. ELENA ROSTOVA';

  switch (endingId) {
    case 'ending_01':
      return {
        subtitleTagline:
          'XÁC MINH TỌA ĐỘ 78.4°B, 14.2°Đ // CƠ SỞ ĐỒNG ĐẲNG DƯỚI BĂNG: SITE 10',
        chronicleParagraphs: isElena
          ? [
              'Khi sàn thang máy hàng B2 15 lao ra giữa cơn bão biển, Tiến sĩ Elena Rostova và Đặc vụ Marcus Vance kéo nhau lên một chiếc trực thăng Aegis vừa chiếm được chỉ vài giây trước khi khối thuốc nhiệt hạch đánh sập The Cradle xuống đại dương.',
              'Với đủ 30 hồ sơ mật liên kết chéo cùng Sổ Cái Tổng Necrogenesis B2 12, Máy Quét Sinh Học của Tiến sĩ Rostova bắt được gói tin tự động phát đi từ lò phản ứng sắp tắt: bốn mươi tám lò phản ứng sinh học đang khởi động bên dưới lớp băng vùng cực tại Cơ Sở Ngầm Site 10.',
              'Cả hai không quay về bến đỗ an toàn. Lái chiếc trực thăng lao thẳng vào cơn gió bắc cùng đầy đủ chứng cứ tội ác của Hội Đồng và thẻ quân nhân của Hạ sĩ Daniel Vance, Elena và Marcus khóa tọa độ 78.4°B, 14.2°Đ vào máy tính dẫn đường để thiêu rụi Site 10 tận gốc.',
            ]
          : [
              'Lao ra sân đáp ven biển giữa cơn bão, Marcus Vance và Tiến sĩ Elena Rostova chiếm quyền điều khiển chiếc trực thăng triệt thoát của Aegis ngay khi thuốc nổ ngầm kéo sập The Cradle xuống sóng Đại Tây Dương.',
              'Trong khoang lái, Elena cắm Sổ Cái Tổng Necrogenesis B2 12 vào kho lưu trữ Ác Mộng 30 tệp đã giải mã, bắt được tín hiệu cuối cùng trên tần số 94.8 MHz từ AEGIS CORE gửi tới cơ sở chị em dưới thềm băng phương bắc: Site 10 dưới băng, nơi bốn mươi tám lò phản ứng sinh học vừa thức giấc.',
              'Kiểm tra lại băng đạn dự phòng bên cạnh thẻ tên của em trai Daniel, Vance nhìn thẳng vào mắt Rostova rồi bẻ lái hướng bắc xuyên màn bão. Giờ G chưa kết thúc ở The Cradle, và Site 10 sẽ không kịp trở tay.',
            ],
        voicedSteps: [
          {
            speaker: 'FACILITY_AI',
            voiceSpeaker: 'FACILITY_AI',
            banner: 'CHẶN SÓNG ĐỊNH HƯỚNG 94.8 MHz // NGUỒN: B2 ARCHIVE',
            script:
              'Apex Bio Warden đã bị tiêu diệt. [short] Đang tải dữ liệu đo đạc Mẫu Chiến Đấu Omega qua trạm tiếp âm vùng cực tới Tổ Hợp Dưới Băng: {crimson:Site 10, tọa độ 78.4 Bắc, 14.2 Đông}.',
          },
          {
            speaker: partnerSpeaker,
            voiceSpeaker: partnerSpeaker,
            banner: `TRIỆT THOÁT ĐỒNG ĐỘI // ${partnerFullName}`,
            script: isElena
              ? 'Chúng ta giữ {amber:Sổ Cái Tổng} và đủ ba mươi hồ sơ mật rồi, Tiến sĩ, nhìn xung radar kia kìa! [short] Bốn mươi tám lõi hoạt động dưới sông băng vùng cực tại {cyan:Site 10}!'
              : 'Marcus, {amber:Sổ Cái Tổng} đã giải mã đủ ba mươi hồ sơ rồi! [short] AEGIS CORE vừa gửi tín hiệu tới bốn mươi tám lò phản ứng sinh học dưới lớp băng tại {cyan:Site 10}!',
          },
          {
            speaker: opSpeaker,
            voiceSpeaker: opSpeaker,
            banner: 'KẾT THÚC ĐÍCH THỰC ĐỒNG ĐỘI // HƯỚNG BAY: 78.4°B, 14.2°Đ',
            script: isElena
              ? 'Chỉ Huy Hale tưởng The Cradle là toàn bộ dự án. [short] Giữ hướng bay {cyan:78.4 Bắc} nhé, Marcus, chúng ta sẽ cùng kết thúc Site 10.'
              : 'Daniel đã chết khi cố cảnh báo chúng ta về bọn chúng, Elena. [short] Khóa tọa độ {cyan:78.4 Bắc}, Aegis Vanguard hết chỗ trốn rồi.',
          },
        ],
      };

    case 'ending_02':
      return {
        subtitleTagline:
          'HOÀN TẤT HỒ SƠ ÁC MỘNG ĐƠN ĐỘC // ĐẶC VỤ TRUY LÙNG SITE 10',
        chronicleParagraphs: isElena
          ? [
              partnerState === 'WOUNDED'
                ? 'Bước tập tễnh khỏi sàn thang hàng B2 15 vào cơn mưa lạnh ven biển trong khi Marcus Vance bị thương rút riêng bằng xuồng cứu hộ qua sóng 94.8 MHz, Tiến sĩ Elena Rostova siết chặt Sổ Cái Tổng và đủ 30 hồ sơ tình báo Ác Mộng.'
                : 'Bước khỏi sàn thang máy B2 15 cháy xém vào cơn mưa biển xối xả với tư cách người sống sót chiến đấu duy nhất của The Cradle, Tiến sĩ Elena Rostova ôm chặt Sổ Cái Tổng B2 12 và đủ 30 hồ sơ mật vào chiếc áo khoác bảo hộ rách nát.',
              'Khi khu xưởng sụp đổ phía sau, Máy Quét Sinh Học của cô giải mã mật thư cuối cùng của Tiến sĩ Aris Thorne: The Cradle chỉ là lò thử nghiệm hiệu chuẩn cho Site 10 dưới băng ở tọa độ 78.4°B, 14.2°Đ.',
              'Phát tán bản sao mã hóa của Sổ Cái Tổng tới các tòa án quốc tế từ cầu tàu ướt mưa, Elena biến mất vào màn sương trước bình minh như một bóng ma nắm giữ mọi công thức để tự tay xóa sổ Site 10.',
            ]
          : [
              partnerState === 'WOUNDED'
                ? 'Bước ra cầu tàu mù mưa trong khi Tiến sĩ Elena Rostova bị thương rút về phía nam qua sóng liên lạc 94.8 MHz, Marcus Vance mang theo Sổ Cái Tổng B2 12 và đủ 30 hồ sơ mật ra khỏi biển lửa.'
                : 'Bước ra cầu tàu ven biển giữa mưa bão một mình khi thuốc nổ đánh sập The Cradle phía sau, Marcus Vance trở thành người sống sót duy nhất mang theo Sổ Cái Tổng B2 12 và đủ 30 hồ sơ Ác Mộng.',
              'Trên máy tính bảng chiến thuật nhấp nháy tín hiệu cực địa chặn được từ AEGIS CORE: bốn mươi tám lò phản ứng sinh học đang thức dậy bên dưới lớp băng tại Site 10 (78.4°B, 14.2°Đ).',
              'Sau khi truyền Sổ Cái Tổng ra các kênh giám sát toàn cầu dưới danh nghĩa Hạ sĩ Daniel Vance, Marcus lên đạn băng mới và biến mất vào cơn bão phương bắc để tự tay truy lùng Site 10.',
            ],
        voicedSteps: [
          {
            speaker: 'ARIS_THORNE',
            voiceSpeaker: 'ARIS_THORNE',
            banner: 'MẬT THƯ TỬ SĨ ĐÃ MỞ // 30 / 30 HỒ SƠ ÁC MỘNG',
            script:
              'Nếu bạn đã thu hồi đủ ba mươi bản ghi và Sổ Cái Tổng, hãy nghe kỹ đây. [beat] The Cradle chỉ là bãi thử nghiệm, bốn mươi tám lò phản ứng sinh học đang chờ bên dưới lớp băng tại {crimson:Site 10, 78.4 Bắc}!',
          },
          {
            speaker: opSpeaker,
            voiceSpeaker: opSpeaker,
            banner: 'KẾT THÚC ĐÍCH THỰC ĐỘC HÀNH // BÓNG MA THE CRADLE',
            script: isElena
              ? '{amber:Sổ Cái Tổng} đang được tải lên cho cả thế giới thấy, và {cyan:Site 10} đã hiện trên máy quét của tôi. [short] Aegis Vanguard tạo ra cơn ác mộng này, chính tôi sẽ chấm dứt nó.'
              : '{amber:Sổ Cái Tổng} vừa phát trực tiếp lên mọi kênh tin tức rồi, Hale. [short] Tọa độ {cyan:78.4 Bắc} đã khóa, tôi đang tới tìm Site 10 đây.',
          },
        ],
      };

    case 'ending_03':
      return {
        subtitleTagline:
          'BÌNH MINH TRÊN CẦU TÀU // CẢ HAI ĐẶC VỤ THOÁT HIỂM CÙNG SỔ CÁI TỔNG',
        chronicleParagraphs: isElena
          ? [
              'Ánh bình minh vàng lạnh ló rạng trên chân trời Đại Tây Dương khi Tiến sĩ Elena Rostova và Đặc vụ Marcus Vance bước khỏi thang hàng B2 15 lên cầu tàu gỗ, bỏ lại tàn tích đóng băng của The Cradle âm ỉ phía sau.',
              'Nhờ Chất Trung Hòa Hoại Tử Lạnh dập tắt vĩnh viễn chủng Mother Strain và Sổ Cái Tổng Necrogenesis nguyên vẹn trong tay, cả hai phát tán bằng chứng không thể chối cãi về các thí nghiệm biến đổi người trái phép trước khi trực thăng dọn dẹp kịp xuất kích.',
              'Đến trưa, lệnh truy nã khẩn cấp quét qua tòa tháp điều hành Aegis Vanguard trong lúc Chỉ huy R. Hale bị bắt giữ: hai nhân chứng đứng cạnh nhau giữa ánh nắng ban ngày với một sự thật không thể phủ nhận.',
            ]
          : [
              'Những tia nắng đầu tiên xuyên qua sương biển khi Marcus Vance và Tiến sĩ Elena Rostova sải bước từ thang máy B2 15 ra cầu tàu gỗ, nơi Chất Trung Hòa Lạnh đã vùi sâu lõi The Cradle trong băng vĩnh cửu.',
              'Cùng nhau, họ truyền Sổ Cái Tổng Necrogenesis B2 12 qua vệ tinh hàng hải và báo chí công khai, phơi bày từng chữ ký ngân sách đen, sự hy sinh của Hạ sĩ Daniel Vance và bi kịch của Tiến sĩ Julian Thorne.',
              'Khi tàu tuần duyên rẽ sóng sương sớm tiến vào cầu tàu, màn kịch che đậy của Aegis Vanguard sụp đổ trên toàn cầu ngay trước bữa sáng.',
            ],
        voicedSteps: [
          {
            speaker: partnerSpeaker,
            voiceSpeaker: partnerSpeaker,
            banner: `TRIỆT THOÁT BÌNH MINH ĐỒNG ĐỘI // ${partnerFullName}`,
            script: isElena
              ? 'Mặt trời lên trên cầu tàu rồi, Tiến sĩ, và {amber:Sổ Cái Tổng Necrogenesis} vừa chạm mốc chín mươi tám... một trăm phần trăm đã tải xong!'
              : 'Bình minh trên mặt biển rồi, Marcus, và {amber:Sổ Cái Tổng Necrogenesis} vừa phát xong tới mọi tòa soạn quốc tế!',
          },
          {
            speaker: opSpeaker,
            voiceSpeaker: opSpeaker,
            banner: 'KẾT THÚC TỐT ĐỒNG ĐỘI // AEGIS VANGUARD BỊ PHƠI BÀY',
            script: isElena
              ? 'Julian Thorne và Daniel Vance sẽ không bị chôn vùi trong một vụ bưng bít. [short] Chúng ta thoát ra cùng nhau rồi, Marcus, và thế giới cuối cùng cũng biết sự thật.'
              : 'Chẳng đội dọn dẹp nào xóa sạch được chuyện này nữa đâu, bác sĩ. [short] Hai người sống sót, một sự thật, chúng ta làm được thật rồi.',
          },
        ],
      };

    case 'ending_04':
      return {
        subtitleTagline:
          'NGƯỜI TRIỆT THOÁT DUY NHẤT LÚC RẠNG ĐÔNG // CÔNG BỐ SỔ CÁI TỔNG MỘT MÌNH',
        chronicleParagraphs: isElena
          ? [
              partnerState === 'WOUNDED'
                ? 'Sương sớm nhạt trôi qua cầu tàu ven biển khi Tiến sĩ Elena Rostova bước ra từ giếng thang B2 15, nối sóng 94.8 MHz với Marcus Vance bị thương đã tự lết thoát theo cống phụ B2 03.'
                : 'Sương sớm nhạt trôi qua cầu tàu vắng lặng khi Tiến sĩ Elena Rostova bước khỏi thang máy hàng B2 15 một mình, người sống sót duy nhất đi ra từ tầng sâu nhất của The Cradle.',
              'Dù bầm dập và kiệt sức, cô ôm chặt Sổ Cái Tổng Necrogenesis B2 12 trước ngực. Đặt máy phát di động lên trụ neo rỉ sét, cô truyền toàn bộ mục sổ cái đã giải mã tới các tòa án đạo đức sinh học quốc tế.',
              'Cổ phiếu Aegis Vanguard sụp đổ chỉ sau vài giờ khi cảnh sát liên bang đột kích trụ sở chính: lời chứng của một nhà khoa học kiên cường đã đánh gục cả một đế chế.',
            ]
          : [
              partnerState === 'WOUNDED'
                ? 'Bình minh xám vàng rọi xuống cầu tàu khi Marcus Vance bước khỏi sàn B2 15, bắt được tín hiệu 94.8 MHz nhẹ nhõm từ Tiến sĩ Elena Rostova bị thương đang hồi phục dọc bờ biển.'
                : 'Bình minh xám vàng rọi xuống cầu tàu khi Marcus Vance bước khỏi thang hàng B2 15 một mình, mang theo thẻ tên vấy máu của em trai Daniel và Sổ Cái Tổng Necrogenesis B2 12.',
              'Khi chủng Mother Strain đã bị đóng băng vĩnh viễn dưới hàng trăm tấn đá, Vance đấu bộ đàm chiến thuật vào kênh khẩn cấp ven biển và phát nguyên bản toàn bộ sổ cái Aegis Vanguard.',
              'Bị đưa vào đây như một kẻ dọn dẹp thí mạng, Marcus Vance bước vào màn sương sớm như nhân chứng đơn độc thiêu rụi phòng họp hội đồng Aegis Vanguard.',
            ],
        voicedSteps: [
          {
            speaker: opSpeaker,
            voiceSpeaker: opSpeaker,
            banner: 'KẾT THÚC TỐT ĐỘC HÀNH // NHÂN CHỨNG ĐƠN ĐỘC LÚC BÌNH MINH',
            script: isElena
              ? 'Lõi phản ứng đã đóng băng cứng rồi, và {amber:Sổ Cái Tổng} đang phát trên mọi kênh công khai. [short] Cái giá phải trả gần như là tất cả, nhưng Aegis Vanguard sẽ phải trả giá cho The Cradle.'
              : 'Đưa tôi vào đây để dọn sạch rác rưởi của chúng... [short] Thay vào đó, {amber:Sổ Cái Tổng} vừa công khai trên toàn thế giới rồi. Yên nghỉ nhé, Daniel, xong hết rồi.',
          },
        ],
      };

    case 'ending_05':
      return {
        subtitleTagline:
          'TƯỞNG NHỚ ĐỒNG ĐỘI ĐÃ NGÃ XUỐNG // TRUYỀN ĐI SỰ THẬT ĐỔI BẰNG MẠNG SỐNG',
        chronicleParagraphs: isElena
          ? [
              'Bình minh đỏ thẫm lan khắp mặt sóng Đại Tây Dương khi Tiến sĩ Elena Rostova quỳ xuống một mình bên rìa cầu tàu, đặt tấm thẻ chiến thuật cháy xém của Marcus Vance cạnh thiết bị phát tín hiệu.',
              'Dưới Tầng Hầm B2, Marcus đã lấy thân mình chặn đứng cơn ác mộng để Elena kịp đóng băng Mother Strain và mang Sổ Cái Tổng B2 12 lên mặt đất.',
              'Khi thanh tải đạt 100 phần trăm và báo chí toàn cầu đồng loạt đưa tin về The Cradle, Elena thì thầm lời thề bên con nước sáng: cả Marcus lẫn Daniel Vance sẽ không bao giờ bị lãng quên, lời hứa đã giữ.',
            ]
          : [
              'Bình minh đỏ thẫm trải dài trên cầu tàu gỗ khi Marcus Vance đặt tấm Thẻ Phòng Lab vỡ nứt của Tiến sĩ Elena Rostova bên cạnh máy phát radio chiến thuật.',
              'Sâu trong Tầng Hầm B2, Elena đã hy sinh chính cơ hội thoát thân của mình để mua cho Marcus những giây quý giá đóng băng lò phản ứng và mang theo Sổ Cái Tổng B2 12.',
              'Nhìn tiến độ tải sổ cái chạm 100 phần trăm qua vệ tinh báo chí quốc tế, Vance đứng nghiêm chào mũi đất đang bốc khói trong im lặng. Mạng sống của cô đã mua lại sự thật, và Aegis Vanguard sụp đổ trước khi mặt trời lặn.',
            ],
        voicedSteps: [
          {
            speaker: opSpeaker,
            voiceSpeaker: opSpeaker,
            banner: `KẾT THÚC HY SINH // TƯỞNG NHỚ ${partnerFullName}`,
            script: isElena
              ? 'Anh đã giữ vững phòng tuyến ở Tầng Hầm B2 để tôi lên được mặt đất, Marcus. [beat] {amber:Sổ Cái Tổng Necrogenesis} đã phát khắp thế giới rồi, lời hứa đã giữ.'
              : 'Cô đã mở đường cho tôi kết thúc Giờ G, Elena. [beat] {amber:Sổ Cái Tổng} của cô vừa phơi bày từng cái tên trong hội đồng Aegis Vanguard, lời hứa đã giữ.',
          },
        ],
      };

    case 'ending_06':
      return {
        subtitleTagline:
          'SỐNG SÓT NHƯNG THIẾU BẰNG CHỨNG B2 12 // AEGIS VANGUARD VÙI THE CRADLE TRONG TRO TÀN',
        chronicleParagraphs: isElena
          ? [
              'Tiến sĩ Elena Rostova và Marcus Vance thoát khỏi khu xưởng ven biển còn sống, chủng Mother Strain đã đóng băng và Apex Bio Warden đã vỡ nát, nhưng cả hai bước lên tay trắng vì thiếu Sổ Cái Tổng B2 12.',
              'Trong vòng bốn mươi phút, trực thăng đen không số hiệu của Aegis Vanguard bao vây mũi đất, xóa sạch mọi bản sao máy chủ và tuyên bố thảm họa chỉ là một vụ cháy rò rỉ hóa chất ngoài khơi.',
              'Còn sống nhưng không có bằng chứng mật mã trong tay, Elena và Marcus đứng bên kia vịnh nhìn tro xám phủ xuống mặt nước, hiểu rằng ban lãnh đạo Aegis Vanguard vẫn bình an vô sự.',
            ]
          : [
              'Marcus Vance và Tiến sĩ Elena Rostova sống sót trèo khỏi B2 15 sau khi đóng băng lõi phản ứng và phá tan Apex Bio Warden, chạy dọc bờ đá thoát thân trước bình minh.',
              'Nhưng vì thiếu Sổ Cái Tổng Necrogenesis bị bỏ lại trong Kho Dữ Liệu B2 12, mọi lời tố cáo đều bị bác bỏ như tin đồn vô căn cứ trong khi Aegis Vanguard san phẳng đống đổ nát dưới lệnh cách ly.',
              'Họ giữ được mạng sống và chặn được đại dịch, nhưng những kẻ đứng sau Giờ G đã bắt đầu rót vốn cho cơ sở bí mật tiếp theo.',
            ],
        voicedSteps: [
          {
            speaker: 'HALE',
            voiceSpeaker: 'HALE',
            banner: 'KIỂM SOÁT TRUYỀN THÔNG AEGIS VANGUARD // HỒ SƠ ĐÃ ĐÓNG',
            script:
              'Toàn bộ ổ quang B2 12 đã bị đội phong tỏa thiêu hủy. [short] Thông cáo báo chí chính thức giữ nguyên: {amber:hỏa hoạn dung môi công nghiệp ngoài ý muốn, không liên quan yếu tố sinh học}.',
          },
          {
            speaker: opSpeaker,
            voiceSpeaker: opSpeaker,
            banner: 'SINH TỒN ĐẮNG CAY // TRO TÀN KHÔNG BẰNG CHỨNG',
            script: isElena
              ? 'Chúng ta sống sót qua đêm nay và chặn được mầm bệnh... [beat] nhưng thiếu {crimson:Sổ Cái Tổng B2 12}, Aegis Vanguard vừa vùi mọi tội ác xuống lớp tro tàn.'
              : 'Chúng ta bước ra còn thở đấy, bác sĩ... [beat] nhưng thiếu {crimson:Sổ Cái Tổng} từ B2 12, Hale và ban lãnh đạo lại thoát tội sạch sẽ rồi.',
          },
        ],
      };

    case 'ending_07':
      return {
        subtitleTagline:
          'B2 13 CHƯA ĐƯỢC TRUNG HÒA // MẦM BỆNH PHÁT TÁN LÊN MẶT ĐẤT, KÍCH HOẠT KHÔNG KÍCH',
        chronicleParagraphs: isElena
          ? [
              'Phá tung cửa thang máy B2 15 lên mặt đất mà chưa bơm Chất Trung Hòa Hoại Tử Lạnh vào B2 13, Tiến sĩ Elena Rostova vừa lảo đảo bước ra cầu tàu thì một cột bào tử Mother Strain đỏ lục phun trào thẳng lên qua giếng thang!',
              'Không bị kiềm chế bên dưới cơ sở, Lò Phản Ứng Sinh Học sôi sục thổi tung mái xưởng ven biển, buộc Bộ Chỉ Huy Overlord kích hoạt Chiến Dịch Thiêu Đốt ở công suất tối đa.',
              'Biên đội phản lực tầm cao gào thét lao từ trong mây xuống, biến toàn bộ cầu tàu, nhà xưởng và bờ biển thành biển lửa napalm giữa tiếng còi báo động rền vang khắp vịnh.',
            ]
          : [
              'Ép thang máy hàng B2 15 chạy lên mặt đất khi chưa trung hòa Lõi Lò Phản Ứng B2 13, Marcus Vance vừa thoát khỏi cửa chống nổ thì nghe tiếng tổ kén ngầm gầm rống dội ngược lên giếng thang phía sau!',
              'Những đám mây bào tử Strain 09 chưa trung hòa cuồn cuộn bay vào gió biển trong lúc lớp giáp Apex tái tạo giữa làn khói, kích hoạt cảm biến cách ly quỹ đạo ngay lập tức.',
              'Trước khi Vance chạy tới cuối cầu tàu, các máy bay cường kích siêu thanh xé gió lao qua đầu, trút cơn mưa bom nhiệt áp san phẳng toàn bộ bán đảo.',
            ],
        voicedSteps: [
          {
            speaker: 'FACILITY_AI',
            voiceSpeaker: 'FACILITY_AI',
            banner: 'VỠ TUYẾN MÃ OMEGA // LÕI B2 13 CHƯA ĐƯỢC TRUNG HÒA!',
            script:
              'Cảnh báo khẩn cấp: Lò Phản Ứng Sinh Học B2 13 chưa từng được trung hòa lạnh! [short] {crimson:Phát hiện luồng bào tử Strain 09 thoát ra ngoài qua giếng thông lên mặt đất}!',
          },
          {
            speaker: 'HALE',
            voiceSpeaker: 'HALE',
            banner: 'CHIẾN DỊCH THIÊU ĐỐT // PHÊ DUYỆT KHÔNG KÍCH MẶT ĐẤT',
            script:
              'Mầm bệnh đã xuyên thủng mái xưởng rồi! [beat] Toàn bộ phi đội tấn công, tự do khai hỏa: {crimson:rải bom thiêu rụi toàn bộ cầu tàu và khu xưởng xuống tận nền đá}!',
          },
        ],
      };

    case 'ending_08':
      return {
        subtitleTagline:
          'KHÔNG ĐỒNG ĐỘI, KHÔNG SỔ CÁI TỔNG // BỊ BỊT ĐẦU MỐI TRÊN CẦU TÀU MÙ SƯƠNG',
        chronicleParagraphs: isElena
          ? [
              'Tiến sĩ Elena Rostova bước loạng choạng khỏi thang máy hàng B2 15 vào lớp sương biển đặc quánh, cô độc không người tiếp ứng và không có Sổ Cái Tổng B2 12 để làm lá bài mặc cả.',
              'Giữa cầu tàu gỗ trơn trượt, sáu tia laser đỏ từ nòng tiểu liên giảm thanh xuyên qua màn sương khi biệt đội dọn dẹp của Aegis Vanguard bước ra từ bóng tối.',
              'Không có đồng đội sống sót làm chứng và không có kho dữ liệu hẹn giờ phát tán, Overlord 01 ra lệnh xóa sổ đầu mối cuối cùng của The Cradle xuống dòng nước tối.',
            ]
          : [
              'Marcus Vance khập khiễng bước một mình ra cầu tàu mù sương sau khi đóng băng lò phản ứng, đồng đội đã bỏ mạng dưới tầng sâu còn Sổ Cái Tổng B2 12 vẫn nằm lại trong bóng tối.',
              'Từ làn sương biển bước ra bốn đặc nhiệm dọn dẹp đeo kính đêm của Aegis Vanguard, họng súng giảm thanh vẽ những chấm đỏ hội tụ lên tấm giáp kevlar trước ngực Vance.',
              'Không nhân chứng và không bằng chứng tử sĩ để kiềm chân Chỉ huy Hale, kẻ dọn dẹp được cử vào The Cradle trở thành dòng cuối cùng bị gạch xóa khỏi sổ cái.',
            ],
        voicedSteps: [
          {
            speaker: 'HALE',
            voiceSpeaker: 'HALE',
            banner: '94.8 MHz // BIỆT ĐỘI DỌN DẸP TẠI VÀNH ĐAI CẦU TÀU',
            script: isElena
              ? 'Làm tốt lắm khi đã đóng băng lò phản ứng giúp chúng tôi, Tiến sĩ Rostova. [beat] Tiếc là cô lại đi lên {crimson:một mình và không có Sổ Cái Tổng B2 12}. [short] Đội Thanh Tẩy Alpha, khép hồ sơ lại.'
              : 'Cảm ơn đã trung hòa giúp cái lõi, Vance. [beat] Đáng tiếc cậu lại lên mặt đất {crimson:một mình chẳng có lá bài B2 12 nào trong tay}. [short] Đội Dọn Dẹp Alpha, xóa nhân chứng cuối cùng.',
          },
        ],
      };

    case 'ending_09':
      return {
        subtitleTagline:
          'ĐỒNG HỒ CHẠM 00:00:00 NỬA ĐÊM // THANH TRÙNG NHIỆT HẠCH TOÀN CƠ SỞ',
        chronicleParagraphs: isElena
          ? [
              'Khắp mọi hành lang của The Cradle, đồng hồ điện tử trên tường đồng loạt nhảy từ 23:59:59 sang mốc đỏ rực 00:00:00 NỬA ĐÊM.',
              'Sâu bên dưới Tầng Hầm B2, AEGIS CORE ngắt mọi khóa an toàn và kích hoạt Đợt Thanh Trừng Nhiệt Hạch Giờ G toàn cơ sở: một bức tường plasma ba nghìn độ gầm rú quét qua từng giếng thang từ B2 lên 1F.',
              'Bị mắc kẹt trong mê cung quá nửa đêm, Tiến sĩ Elena Rostova cùng mọi mẫu vật và bí mật của Dự Án Necrogenesis bị thủy tinh hóa trong im lặng dưới lòng đá ven biển.',
            ]
          : [
              'Đồng hồ cơ sở điểm đúng 00:00:00 NỬA ĐÊM trước khi quá trình lên mặt đất kịp hoàn tất, khóa chặt mọi vách ngăn chống nổ trên các tầng 1F, B1 và B2.',
              'Không một giây do dự, AEGIS CORE kích hoạt giao thức Thanh Trừng Nhiệt Hạch Giờ G tự động, phóng ra bức tường plasma nhiệt hạch trắng lóa quét sạch từng hành lang The Cradle.',
              'Bị thiêu rụi trong đợt thanh trùng nửa đêm cùng lũ dị biến mà anh đã chiến đấu vượt qua, tín hiệu của Marcus Vance tắt ngấm thành tiếng nhiễu trên tần số 94.8 MHz.',
            ],
        voicedSteps: [
          {
            speaker: 'FACILITY_AI',
            voiceSpeaker: 'FACILITY_AI',
            banner: 'ĐỒNG HỒ 00:00:00 NỬA ĐÊM // THỰC THI THANH TRÙNG GIỜ G',
            script:
              'Đồng hồ cơ sở đã chạm mốc {crimson:00:00:00 nửa đêm}. [short] Thực thi Thanh Trừng Nhiệt Hạch Giờ G tự động trên toàn bộ bốn mươi khu vực của The Cradle.',
          },
          {
            speaker: 'HALE',
            voiceSpeaker: 'HALE',
            banner: '94.8 MHz // MẤT TÍN HIỆU TRONG SÓNG NHIỆT',
            script:
              'Giờ G vừa khai hỏa rồi... nhiệt độ lõi tăng vọt vượt ba nghìn độ. [beat] Toàn bộ máy phát tầng hầm đã ngừng đập. The Cradle biến mất rồi.',
          },
        ],
      };

    case 'ending_10':
      return {
        subtitleTagline:
          'CỬA SẬP DẤU CHÂN CHÓ ĐÃ MỞ // ĐƠN VỊ CÚN NGOAN 09 ĐIỀU KHIỂN TẤT CẢ TỪ ĐẦU!',
        chronicleParagraphs: isElena
          ? [
              'Xoay chiếc Chìa Khóa Xương ấm nóng vào cửa sập có dấu chân chó phía sau máy chủ Kho Dữ Liệu B2 12, Tiến sĩ Elena Rostova chuẩn bị tinh thần đối mặt phòng vũ khí sinh học nhưng lại thấy một buồng điều khiển đèn neon ấm cúng!',
              'Ngồi trên ghế xoay với kính râm pixel tí hon và tai nghe DJ chiến thuật là một chú chó Shiba lông xù, đang hăng say giật cặp cần gạt điều khiển từng bước chân Bio Warden chỉ để canh giữ bát hạt ấm trong lò vi sóng 1F 02!',
              'Sau màn gãi bụng ngoại giao thành công, Elena và Giám Đốc Shiba cùng đi thang máy VIP lên tự do trong khi Chỉ huy Hale hủy bỏ Chiến Dịch Thiêu Đốt trong câm lặng ngỡ ngàng.',
            ]
          : [
              'Tra Chìa Khóa Xương xỉn màu vào cửa bảo trì in dấu chân chó phía sau giá máy chủ B2 12, Marcus Vance đạp tung cửa sẵn sàng nổ súng rồi đứng hình.',
              'Phía sau ba màn hình khổng lồ chạy hệ điều hành BONE OS v9.0 là một chú chó Shiba đeo kính râm tí hon và tai nghe chiến thuật, đang kéo cần gạt làm Bio Warden nhảy múa trên CCTV!',
              'Nhận ra toàn bộ lệnh phong tỏa The Cradle được lập trình chỉ để bảo vệ một bát hạt thượng hạng, Vance giơ tay chào Giám Đốc Shiba và rút lui cùng trùm cuối thực sự của Khu Vực 09.',
            ],
        voicedSteps: [
          {
            speaker: opSpeaker,
            voiceSpeaker: opSpeaker,
            banner: 'KẾT THÚC 10 / 12 // PHÍA SAU BẢNG ĐIỀU KHIỂN B2 12',
            script: isElena
              ? 'Khoan đã... sau cửa sập Kho Dữ Liệu B2 12... [short] một chú chó Shiba đeo kính râm tí hon đã kéo cần điều khiển Bio Warden suốt từ đầu sao?!'
              : 'Ngừng bắn! Sau tủ máy chủ Kho Lưu Trữ B2 12... [short] một chú chó Shiba đeo tai nghe chiến thuật đang lái Bio Warden?!',
          },
          {
            speaker: 'SHIBA_DOG',
            voiceSpeaker: 'FACILITY_AI',
            banner: 'BONE OS v9.0 // GIÁM ĐỐC SHIBA [GÂU!]',
            script:
              'Gâu! Gâu gâu! [short] Tạm dịch: {amber:Mọi bước chân phong tỏa đều được hiệu chỉnh nghiêm ngặt chỉ để bảo vệ bát hạt hâm nóng của ta}! [beat] Chấp nhận xoa bụng!',
          },
          {
            speaker: 'HALE',
            voiceSpeaker: 'HALE',
            banner: '94.8 MHz // OVERLORD CHÍNH THỨC CẠN LỜI',
            script:
              'Trung tâm, hủy ngay Chiến Dịch Thiêu Đốt... [short] {cyan:Giám Đốc Shiba} có cấp bậc cao hơn toàn bộ hội đồng quản trị!',
          },
        ],
      };

    case 'ending_11':
      return {
        subtitleTagline:
          'ĐỦ 3 TỤ ĐIỆN TINH TÚ ĐỒNG BỘ // ĐƯỢC HÚT LÊN TÀU MẸ SITE 99!',
        chronicleParagraphs: isElena
          ? [
              'Khi Tiến sĩ Elena Rostova đồng bộ cả ba Tụ Điện Tinh Tú phát sáng từ cây dương xỉ 1F 05, ngăn kéo nhà xác B1 06 số 09 và khe thông gió đóng băng B2 08 bên dưới giếng trời Sảnh Chính 1F 04, một cột sáng xanh lơ harmonic xuyên thủng mây trời trên băng tần 99.9 MHz!',
              'Một chiếc đĩa bay mạ crôm phong cách thập niên 90 hạ thấp trên mái kính vỡ, tắm cả Sảnh Chính trong ánh sáng lục không trọng lực và nhấc bổng Elena, Marcus Vance cùng một gã Bio Warden đang ngơ ngác lên khỏi mặt sàn.',
              'Tuyên bố đình chiến liên ngân hà ngay lập tức, Bio Warden lịch sự vẫy tay chào khi cả ba lơ lửng bay vào Tàu Mẹ Site 99 cho chuyến du ngoạn vũ trụ VIP.',
            ]
          : [
              'Lắp chiếc Tụ Điện Tinh Tú thứ ba ngay dưới giếng trời Sảnh Chính 1F 04, Marcus Vance chứng kiến một cột sóng không gian 99.9 MHz rực sáng bắn thẳng lên quỹ đạo!',
              'Vài giây sau, một đĩa bay cổ điển mạ crôm lơ lửng trên mái nhà và bật chùm tia kéo xanh lơ, hút bổng Vance, Tiến sĩ Rostova và một Bio Warden đang bối rối vẫy tay lên trời.',
              'Quyết định bị người ngoài hành tinh bắt cóc vẫn sướng hơn đánh xuống tận B2 15, Vance tra khẩu 9mm vào bao khi chiếc đĩa bay Site 99 nhảy bước vào các vì sao.',
            ],
        voicedSteps: [
          {
            speaker: 'FACILITY_AI',
            voiceSpeaker: 'FACILITY_AI',
            banner: 'BĂNG TẦN PHỤ 99.9 MHz // TIA KÉO ĐĨA BAY SITE 99',
            script:
              'Xin chào những cư dân Trái Đất tại The Cradle! [short] Đang hút {cyan:Đặc Vụ Vance, Tiến Sĩ Rostova và một Bio Warden đang vẫy tay} lên Trạm Quỹ Đạo Site 99!',
          },
          {
            speaker: opSpeaker,
            voiceSpeaker: opSpeaker,
            banner: 'KẾT THÚC 11 / 12 // TUYÊN BỐ ĐÌNH CHIẾN LIÊN HÀNH TINH',
            script: isElena
              ? 'Trọng lực vừa tắt rồi, và Bio Warden đang vẫy tay chào kìa! [short] Điểm dừng tiếp theo: {violet:Tàu Mẹ Site 99}!'
              : 'Còn sướng hơn đi thang máy hàng B2 nhiều! [short] Giữ chặt áo khoác nhé anh bạn to con, chúng ta ra ngoài vũ trụ đây!',
          },
        ],
      };

    case 'ending_12':
      return {
        subtitleTagline:
          'VƯỢT BỨC TƯỜNG THỨ TƯ // CÀ PHÊ PHIN NỬA ĐÊM TRONG ĐÊM MƯA HÀ NỘI',
        chronicleParagraphs: [
          'Nhấn Nút Đỏ Vượt Quyền phát sáng bên trong Khu Vực 00 làm những bức tường bê tông của The Cradle tan biến, đưa ống kính lùi mượt mà qua màn hình CRT ấm áp về một chiếc bàn gỗ giữa đêm mưa Hà Nội.',
          'Bên cạnh bàn phím, chiếc phin inox Việt Nam chậm rãi nhỏ từng giọt cà phê rang đậm xuống lớp sữa đặc trong lúc ánh đèn đường vàng ấm lung linh qua làn mưa trên ô cửa kính.',
          'Trong Phòng Nghỉ Hậu Trường, Bio Warden và đám Bio Husk tháo thẻ tên ra và cụng ly cà phê với Marcus Vance cùng Tiến sĩ Elena Rostova. Cảm ơn bạn đã khám phá mọi bí mật của Necrogenesis: Giờ G! (@2026 Phát triển bởi MrLuke1618.)',
        ],
        voicedSteps: [
          {
            speaker: 'ARCHITECT',
            voiceSpeaker: 'ARCHITECT',
            banner: 'KẾT THÚC 12 / 12 // GIỜ CÀ PHÊ CỦA KIẾN TRÚC SƯ',
            script:
              'Đã kích hoạt vượt bức tường thứ tư! [beat] Thu ống kính khỏi {cyan:The Cradle} về bàn làm việc đêm mưa tại {amber:Hà Nội}, cùng ly cà phê phin Việt Nam nhỏ giọt bên màn hình CRT.',
          },
          {
            speaker: opSpeaker,
            voiceSpeaker: opSpeaker,
            banner: 'PHÒNG NGHỈ HẬU TRƯỜNG // GIỜ GIẢI LAO',
            script: isElena
              ? 'Nhìn hậu trường kìa: ngay cả Bio Warden cũng tan ca làm một ly cà phê nóng nửa đêm! [short] Không còn một hạt bào tử nào luôn.'
              : 'Ngay cả Bio Warden cũng nghỉ giải lao uống cà phê nửa đêm ở Hà Nội đấy! [short] Chắc chúng ta cũng xứng đáng được xả hơi rồi.',
          },
          {
            speaker: 'ARCHITECT',
            voiceSpeaker: 'ARCHITECT',
            banner: 'CẢM ƠN BẠN ĐÃ CHƠI // @2026 Phát triển bởi MrLuke1618.',
            script:
              'Cảm ơn bạn đã chinh phục mọi hành lang, câu đố và bí mật của Necrogenesis: Giờ G! [beat] {cyan:@2026 Phát triển bởi MrLuke1618.}',
          },
        ],
      };
  }
}

export const VI_NARRATIVE_PACK: LocaleNarrativePack = {
  speakerBadges: VI_SPEAKER_BADGES,
  vanceRadio: VI_VANCE_RADIO_SCRIPTS,
  elenaRadio: VI_ELENA_RADIO_SCRIPTS,
  getIntroCutsceneScripts: getViIntroCutsceneScripts,
  getOverlordRadioIntelMap: (opts) =>
    getViOverlordRadioIntelMap({
      ...opts,
      callsign: opts.operativeId === 'elena' ? 'Tiến sĩ Rostova' : 'Vance',
    }),
  cutscenes: VI_CUTSCENE_TEXT,
  breadcrumbs: VI_BREADCRUMBS,
  getAmbientLines: getViAmbientLines,
  defeat: VI_DEFEAT_LINES,
  buildRelicContinuityParagraph: buildViRelicContinuityParagraph,
  getEndingContent: getViEndingContent,
};
