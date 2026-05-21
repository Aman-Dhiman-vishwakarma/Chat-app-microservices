export const getColor = (name: string): { bg: string; text: string } => {
  const colors = [
    { bg: "bg-red-950", text: "text-red-300" },
    { bg: "bg-green-950", text: "text-green-500" },
    { bg: "bg-yellow-950", text: "text-yellow-500" },
    { bg: "bg-purple-950", text: "text-purple-500" },
  ];
  if (!name) return colors[0];
  const index = name.charCodeAt(0) % colors.length;
  return colors[index];
};
