export const isRealName = (name?: string): boolean => {
  if (!name) return false;

  const placeholderNames = [
    "Người dùng",
    "Người dùng Zalo",
    "Zalo User",
    "Bạn",
    "Người dùng...",
  ];

  return !placeholderNames.includes(name.trim());
};
