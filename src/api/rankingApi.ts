import { apiRequest } from "./client";
import { storage } from "@/utils/storage";

export interface TierConfig {
  name: string;
  points: number;
}

export interface LeaderboardItem {
  rank: number;
  displayName: string;
  avatar: string;
  tier: string;
  point: number;
  isCurrentUser?: boolean;
}

export interface MyRankResponse {
  rank: number;
  tier: string;
  point: number;
  nextRankPoint: number;
  pointsNeeded: number;
  percentage: number;
}

export interface PointSimulationResult {
  pointAdded: number;
  totalPoints: number;
  currentTier: string;
  isLevelUp: boolean;
  dailyPoints: number;
  isDailyLimitReached: boolean;
}

export const DEFAULT_AVATAR_URL =
  "https://d1ag5lbwvw0u26.cloudfront.net/common-images/user-default.svg";

// Cấu hình các cấp bậc xếp hạng và điểm số yêu cầu tương ứng
export const TIER_CONFIG: TierConfig[] = [
  { name: "Đồng I", points: 0 },
  { name: "Đồng II", points: 500 },
  { name: "Đồng III", points: 1000 },
  { name: "Bạc I", points: 3000 },
  { name: "Bạc II", points: 6000 },
  { name: "Bạc III", points: 10000 },
  { name: "Vàng I", points: 18000 },
  { name: "Vàng II", points: 24000 },
  { name: "Vàng III", points: 30000 },
  { name: "Bạch Kim I", points: 60000 },
  { name: "Bạch Kim II", points: 80000 },
  { name: "Bạch Kim III", points: 100000 },
  { name: "Kim Cương I", points: 200000 },
  { name: "Kim Cương II", points: 250000 },
  { name: "Kim Cương III", points: 350000 },
  { name: "Cao Thủ I", points: 500000 },
  { name: "Cao Thủ II", points: 600000 },
  { name: "Cao Thủ III", points: 750000 },
  { name: "Huyền Thoại", points: 1000000 },
];

const KEY_LEADERBOARD = "ccmg_mock_leaderboard";
const KEY_USER_POINTS = "ccmg_user_points";
const KEY_DAILY_POINTS = "ccmg_daily_points";
const KEY_DAILY_DATE = "ccmg_daily_date";


// Cờ bật tắt sử dụng dữ liệu giả lập Mock API
const USE_MOCK = true;

// Xác định tên cấp bậc hiện tại của người dùng dựa trên điểm số
export const getTierFromPoints = (points: number): string => {
  let currentTier = TIER_CONFIG[0].name;
  for (let i = 0; i < TIER_CONFIG.length; i++) {
    if (points >= TIER_CONFIG[i].points) {
      currentTier = TIER_CONFIG[i].name;
    } else {
      break;
    }
  }
  return currentTier;
};

// Tính toán các thông tin bậc kế tiếp và tiến trình phần trăm để lên cấp tiếp theo
export const getNextTierInfo = (points: number) => {
  let currentTierIndex = 0;
  for (let i = 0; i < TIER_CONFIG.length; i++) {
    if (points >= TIER_CONFIG[i].points) {
      currentTierIndex = i;
    } else {
      break;
    }
  }

  if (currentTierIndex === TIER_CONFIG.length - 1) {
    return {
      nextTierName: "",
      nextTierPoints: points,
      pointsNeeded: 0,
      percentage: 100,
    };
  }

  const nextTier = TIER_CONFIG[currentTierIndex + 1];
  const currentTierPoints = TIER_CONFIG[currentTierIndex].points;
  const pointsNeeded = nextTier.points - points;
  const range = nextTier.points - currentTierPoints;
  const currentProgress = points - currentTierPoints;
  const percentage = Math.min(
    100,
    Math.max(0, Math.round((currentProgress / range) * 100)),
  );

  return {
    nextTierName: nextTier.name,
    nextTierPoints: nextTier.points,
    pointsNeeded,
    percentage,
  };
};

// Khởi tạo danh sách 100 người dùng giả lập trong bảng xếp hạng
const initMockLeaderboard = (): LeaderboardItem[] => {
  const stored = storage.getItem<LeaderboardItem[]>(KEY_LEADERBOARD);
  const hasLegend = stored && Array.isArray(stored) && stored.some(item => item.tier === "Huyền Thoại");
  if (stored && Array.isArray(stored) && stored.length > 0 && hasLegend) {
    return stored;
  }

  const list: LeaderboardItem[] = [];
  const vietnameseNames = [
    "Nguyễn Văn An",
    "Trần Thị Bình",
    "Lê Văn Cường",
    "Phạm Thị Dung",
    "Hoàng Văn Em",
    "Nguyễn Thị Hương",
    "Phan Văn Giang",
    "Vũ Thị Hoa",
    "Đỗ Văn Hùng",
    "Bùi Thị Khánh",
    "Lý Văn Long",
    "Ngô Thị Mai",
    "Dương Văn Nam",
    "Phùng Thị Phương",
    "Mai Văn Quân",
    "Tạ Thị Quỳnh",
    "Đinh Văn Sang",
    "Trịnh Thị Tú",
    "Hồ Văn Uy",
    "Cao Thị Vy",
    "Đặng Văn Xuân",
    "Trương Thị Yến",
    "Võ Văn Dũng",
    "Nguyễn Văn Tuấn",
    "Trần Minh Đức",
    "Lê Thị Lan",
    "Phạm Đức Minh",
    "Hoàng Quốc Bảo",
    "Nguyễn Kim Ngân",
    "Phan Gia Huy",
    "Vũ Hoàng Long",
    "Đỗ Hải Yến",
    "Bùi Minh Tuấn",
    "Lý Thanh Hải",
    "Ngô Phương Thảo",
    "Dương Thế Vinh",
    "Phùng Mỹ Linh",
    "Mai Quốc Việt",
    "Tạ Hồng Đăng",
    "Đinh Hữu Phước",
    "Trịnh Bảo Châu",
    "Hồ Hữu Nghĩa",
    "Cao Thanh Hằng",
    "Đặng Quang Huy",
    "Trương Gia Bảo",
    "Võ Minh Quân",
    "Nguyễn Thị Hạnh",
    "Trần Văn Việt",
    "Lê Hoàng Tiến",
    "Phạm Văn Thịnh",
  ];

  // Danh sách các dải điểm tương ứng với 19 bậc rank hiện có để phân bổ đều vào Top 100
  const tierRanges = [
    { min: 1200000, max: 1500000 }, // Huyền Thoại (rank 1-3)
    { min: 800000, max: 950000 },   // Cao Thủ III (rank 4-8)
    { min: 650000, max: 740000 },   // Cao Thủ II (rank 9-13)
    { min: 520000, max: 590000 },   // Cao Thủ I (rank 14-18)
    { min: 380000, max: 480000 },   // Kim Cương III (rank 19-23)
    { min: 270000, max: 330000 },   // Kim Cương II (rank 24-28)
    { min: 210000, max: 240000 },   // Kim Cương I (rank 29-33)
    { min: 120000, max: 180000 },   // Bạch Kim III (rank 34-38)
    { min: 85000, max: 98000 },     // Bạch Kim II (rank 39-43)
    { min: 65000, max: 78000 },     // Bạch Kim I (rank 44-48)
    { min: 35000, max: 55000 },     // Vàng III (rank 49-53)
    { min: 25000, max: 29000 },     // Vàng II (rank 54-58)
    { min: 19000, max: 23000 },     // Vàng I (rank 59-63)
    { min: 11000, max: 16000 },     // Bạc III (rank 64-68)
    { min: 7000, max: 9500 },       // Bạc II (rank 69-73)
    { min: 3500, max: 5500 },       // Bạc I (rank 74-78)
    { min: 1200, max: 2800 },       // Đồng III (rank 79-83)
    { min: 600, max: 950 },         // Đồng II (rank 84-88)
    { min: 100, max: 450 },         // Đồng I (rank 89-100)
  ];

  for (let i = 1; i <= 100; i++) {
    // Xác định dải điểm tương ứng với thứ hạng rank
    const rangeIndex = Math.min(
      tierRanges.length - 1,
      i <= 3 ? 0 : Math.floor((i - 4) / 5) + 1
    );
    const range = tierRanges[rangeIndex];
    
    // Đảm bảo điểm số giảm dần theo thứ hạng rank trong nhóm
    let slotsInGroup = 5;
    let indexInGroup = 0;
    if (i <= 3) {
      slotsInGroup = 3;
      indexInGroup = i - 1;
    } else if (rangeIndex === 18) {
      slotsInGroup = 12;
      indexInGroup = i - 89;
    } else {
      indexInGroup = (i - 4) % 5;
    }
    
    const step = (range.max - range.min) / Math.max(1, slotsInGroup - 1);
    const point = Math.round(range.max - indexInGroup * step);

    const nameIndex = (i - 1) % vietnameseNames.length;
    const nameSuffix = Math.floor((i - 1) / vietnameseNames.length);
    const displayName =
      nameSuffix > 0
        ? `${vietnameseNames[nameIndex]} ${nameSuffix + 1}`
        : vietnameseNames[nameIndex];

    list.push({
      rank: i,
      displayName,
      avatar: DEFAULT_AVATAR_URL,
      tier: getTierFromPoints(point),
      point,
    });
  }

  storage.setItem(KEY_LEADERBOARD, list);
  return list;
};

// Lấy tổng số điểm hiện tại của người dùng đang đăng nhập
export const getUserPoints = (): number => {
  const points = storage.getItem<number | string>(KEY_USER_POINTS);
  const parsed = points
    ? typeof points === "number"
      ? points
      : parseInt(points, 10)
    : 5250;
  return isNaN(parsed) ? 5250 : parsed;
};

// Thiết lập điểm số mới cho người dùng
export const setUserPoints = (points: number) => {
  storage.setItem(KEY_USER_POINTS, points);
};

// Lấy số điểm mà người dùng đã tích lũy được trong ngày hôm nay
export const getDailyPoints = (): number => {
  const todayStr = new Date().toDateString();
  const savedDate = storage.getItem<string>(KEY_DAILY_DATE);
  if (savedDate !== todayStr) {
    storage.setItem(KEY_DAILY_DATE, todayStr);
    storage.setItem(KEY_DAILY_POINTS, 0);
    return 0;
  }
  const points = storage.getItem<number | string>(KEY_DAILY_POINTS);
  const parsed = points
    ? typeof points === "number"
      ? points
      : parseInt(points, 10)
    : 2950;
  return isNaN(parsed) ? 2950 : parsed;
};

// Cộng thêm điểm cho người dùng hiện tại và cập nhật lại bảng xếp hạng giả lập
export const addPointsSimulate = (
  pointsToAdd: number,
): PointSimulationResult => {
  const currentPoints = getUserPoints();
  const currentDailyPoints = getDailyPoints();
  const limit = 3000;

  let actualAdded = pointsToAdd;
  let isDailyLimitReached = false;

  if (currentDailyPoints >= limit) {
    actualAdded = 0;
    isDailyLimitReached = true;
  } else if (currentDailyPoints + pointsToAdd > limit) {
    actualAdded = limit - currentDailyPoints;
    isDailyLimitReached = true;
  }

  const newPoints = currentPoints + actualAdded;
  const newDailyPoints = currentDailyPoints + actualAdded;

  const oldTier = getTierFromPoints(currentPoints);
  const newTier = getTierFromPoints(newPoints);
  const isLevelUp = oldTier !== newTier && newPoints > currentPoints;

  setUserPoints(newPoints);
  storage.setItem(KEY_DAILY_POINTS, newDailyPoints);

  const list = initMockLeaderboard();
  const cleanList = list.filter(
    (item) => item.displayName !== "Bạn" && !item.isCurrentUser,
  );

  cleanList.push({
    displayName: "Bạn",
    avatar: DEFAULT_AVATAR_URL,
    tier: newTier,
    point: newPoints,
    isCurrentUser: true,
    rank: 0,
  });

  cleanList.sort((a, b) => {
    const tierIdxA = TIER_CONFIG.findIndex((t) => t.name === a.tier);
    const tierIdxB = TIER_CONFIG.findIndex((t) => t.name === b.tier);
    if (tierIdxA !== tierIdxB) {
      return tierIdxB - tierIdxA;
    }
    return b.point - a.point;
  });

  const updatedLeaderboard = cleanList.slice(0, 100).map((item, index) => ({
    ...item,
    rank: index + 1,
  }));

  storage.setItem(KEY_LEADERBOARD, updatedLeaderboard);

  return {
    pointAdded: actualAdded,
    totalPoints: newPoints,
    currentTier: newTier,
    isLevelUp,
    dailyPoints: newDailyPoints,
    isDailyLimitReached,
  };
};

// Lấy thứ hạng hiện tại của chính người dùng
const getMockMyRank = (): MyRankResponse => {
  const points = getUserPoints();
  const tier = getTierFromPoints(points);
  const list = initMockLeaderboard();

  const userInLeaderboard = list.find(
    (item) => item.isCurrentUser || item.displayName === "Bạn",
  );
  let rank = 356;
  let nextRankPoint = 0;

  if (userInLeaderboard) {
    rank = userInLeaderboard.rank;
    if (rank > 1) {
      const playerAbove = list.find((item) => item.rank === rank - 1);
      if (playerAbove) {
        nextRankPoint = playerAbove.point + 5 - points;
      }
    }
  } else {
    // Nếu nằm ngoài Top 100, khoảng cách để vượt người xếp hạng ngay trên mình (#355) là nhỏ (ví dụ 15 điểm)
    nextRankPoint = 15;
  }

  const { pointsNeeded, percentage } = getNextTierInfo(points);

  return {
    rank,
    tier,
    point: points,
    nextRankPoint: Math.max(5, nextRankPoint),
    pointsNeeded,
    percentage,
  };
};

// Gọi API lấy danh sách Top 100 bảng xếp hạng học viên
export const rankingApi = {
  getLeaderboard: async (): Promise<LeaderboardItem[]> => {
    if (USE_MOCK) {
      const list = initMockLeaderboard();
      const points = getUserPoints();
      const hasMe = list.some(
        (item) => item.isCurrentUser || item.displayName === "Bạn",
      );

      if (!hasMe) {
        const tier = getTierFromPoints(points);
        const myRankInfo = getMockMyRank();
        if (myRankInfo.rank <= 100) {
          const listWithMe = list.filter((item) => item.rank !== 100);
          listWithMe.push({
            rank: myRankInfo.rank,
            displayName: "Bạn",
            avatar: DEFAULT_AVATAR_URL,
            tier,
            point: points,
            isCurrentUser: true,
          });
          listWithMe.sort((a, b) => a.rank - b.rank);
          return Promise.resolve(listWithMe);
        }
      }
      return Promise.resolve(list);
    }
    return apiRequest<LeaderboardItem[]>({
      url: "/leaderboard",
      method: "GET",
    });
  },

  // Gọi API lấy thông tin xếp hạng và tiến trình học tập của người dùng hiện tại
  getMyRank: async (): Promise<MyRankResponse> => {
    if (USE_MOCK) {
      return Promise.resolve(getMockMyRank());
    }
    return apiRequest<MyRankResponse>({
      url: "/leaderboard/me",
      method: "GET",
    });
  },
};
