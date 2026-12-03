// Az időpontot "3 órája" jellegű magyar szöveggé alakítja.
export default function timeAgo(isoDate) {
  const seconds = Math.max(0, (Date.now() - new Date(isoDate)) / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (minutes < 1) return "most";
  if (hours < 1) return `${minutes} perce`;
  if (days < 1) return `${hours} órája`;
  return `${days} napja`;
}