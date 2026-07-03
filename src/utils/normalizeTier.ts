const S3_CDN_URL = import.meta.env.VITE_AWS_S3_CDN_URL;
const BASE_S3_URL = `${S3_CDN_URL}/common-images`;

const Bronze1Image = `${BASE_S3_URL}/1.png`;
const Bronze2Image = `${BASE_S3_URL}/2.png`;
const Bronze3Image = `${BASE_S3_URL}/3.png`;

const Silver1Image = `${BASE_S3_URL}/4.png`;
const Silver2Image = `${BASE_S3_URL}/5.png`;
const Silver3Image = `${BASE_S3_URL}/6.png`;

const Gold1Image = `${BASE_S3_URL}/7.png`;
const Gold2Image = `${BASE_S3_URL}/8.png`;
const Gold3Image = `${BASE_S3_URL}/9.png`;

const Platinum1Image = `${BASE_S3_URL}/13.png`;
const Platinum2Image = `${BASE_S3_URL}/14.png`;
const Platinum3Image = `${BASE_S3_URL}/15.png`;

const Diamond1Image = `${BASE_S3_URL}/25.png`;
const Diamond2Image = `${BASE_S3_URL}/26.png`;
const Diamond3Image = `${BASE_S3_URL}/27.png`;

const Master1Image = `${BASE_S3_URL}/31.png`;
const Master2Image = `${BASE_S3_URL}/32.png`;
const Master3Image = `${BASE_S3_URL}/33.png`;

const LegendImage = `${BASE_S3_URL}/36.png`;

// Chuẩn hóa tên cấp bậc sang dạng tiếng Việt có dấu nhất quán
export const normalizeTierName = (tier: string): string => {
  const clean = (tier || "").trim().toLowerCase();

  // Đồng / Dong
  if (clean === "dong i" || clean === "đồng i") return "Đồng I";
  if (clean === "dong ii" || clean === "đồng ii") return "Đồng II";
  if (clean === "dong iii" || clean === "đồng iii") return "Đồng III";

  // Bạc / Bac
  if (clean === "bac i" || clean === "bạc i") return "Bạc I";
  if (clean === "bac ii" || clean === "bạc ii") return "Bạc II";
  if (clean === "bac iii" || clean === "bạc iii") return "Bạc III";

  // Vàng / Vang
  if (clean === "vang i" || clean === "vàng i") return "Vàng I";
  if (clean === "vang ii" || clean === "vàng ii") return "Vàng II";
  if (clean === "vang iii" || clean === "vàng iii") return "Vàng III";

  // Bạch Kim / Bach Kim
  if (clean === "bach kim i" || clean === "bạch kim i") return "Bạch Kim I";
  if (clean === "bach kim ii" || clean === "bạch kim ii") return "Bạch Kim II";
  if (clean === "bach kim iii" || clean === "bạch kim iii")
    return "Bạch Kim III";

  // Kim Cương / Kim Cuong
  if (clean === "kim cuong i" || clean === "kim cương i") return "Kim Cương I";
  if (clean === "kim cuong ii" || clean === "kim cương ii")
    return "Kim Cương II";
  if (clean === "kim cuong iii" || clean === "kim cương iii")
    return "Kim Cương III";

  // Cao Thủ / Cao Thu
  if (clean === "cao thu i" || clean === "cao thủ i") return "Cao Thủ I";
  if (clean === "cao thu ii" || clean === "cao thủ ii") return "Cao Thủ II";
  if (clean === "cao thu iii" || clean === "cao thủ iii") return "Cao Thủ III";

  // Huyền Thoại / Huyen Thoai
  if (clean === "huyen thoai" || clean === "huyền thoại") return "Huyền Thoại";

  // Các trường hợp khớp tiền tố khác
  if (clean.startsWith("đồng") || clean.startsWith("dong")) return "Đồng I";
  if (clean.startsWith("bạc") || clean.startsWith("bac")) return "Bạc I";
  if (clean.startsWith("vàng") || clean.startsWith("vang")) return "Vàng I";
  if (clean.startsWith("bạch kim") || clean.startsWith("bach kim"))
    return "Bạch Kim I";
  if (clean.startsWith("kim cương") || clean.startsWith("kim cuong"))
    return "Kim Cương I";
  if (clean.startsWith("cao thủ") || clean.startsWith("cao thu"))
    return "Cao Thủ I";

  return tier;
};

export const getBadgeImage = (name: string) => {
  // Chuẩn hóa tên bậc xếp hạng trước để tái sử dụng logic
  const normalized = normalizeTierName(name);

  switch (normalized) {
    case "Đồng I":
      return Bronze1Image;
    case "Đồng II":
      return Bronze2Image;
    case "Đồng III":
      return Bronze3Image;
    case "Bạc I":
      return Silver1Image;
    case "Bạc II":
      return Silver2Image;
    case "Bạc III":
      return Silver3Image;
    case "Vàng I":
      return Gold1Image;
    case "Vàng II":
      return Gold2Image;
    case "Vàng III":
      return Gold3Image;
    case "Bạch Kim I":
      return Platinum1Image;
    case "Bạch Kim II":
      return Platinum2Image;
    case "Bạch Kim III":
      return Platinum3Image;
    case "Kim Cương I":
      return Diamond1Image;
    case "Kim Cương II":
      return Diamond2Image;
    case "Kim Cương III":
      return Diamond3Image;
    case "Cao Thủ I":
      return Master1Image;
    case "Cao Thủ II":
      return Master2Image;
    case "Cao Thủ III":
      return Master3Image;
    case "Huyền Thoại":
      return LegendImage;
    default:
      return LegendImage;
  }
};
