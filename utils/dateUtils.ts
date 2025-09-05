export const calculateNextWateringDate = (lastWatered: string, timesPerWeek: number): string => {
    const lastWateredDate = new Date(lastWatered);
    if (timesPerWeek <= 0) return lastWateredDate.toISOString();

    const daysBetween = 7 / timesPerWeek;
    const millisecondsBetween = daysBetween * 24 * 60 * 60 * 1000;
    
    const nextWateringTime = lastWateredDate.getTime() + millisecondsBetween;
    
    return new Date(nextWateringTime).toISOString();
};

export const formatTimeLeft = (nextWateringDate: string): string => {
    const now = new Date().getTime();
    const target = new Date(nextWateringDate).getTime();
    const difference = target - now;

    if (difference <= 0) {
        return "Time's up!";
    }

    const days = Math.floor(difference / (1000 * 60 * 60 * 24));
    const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((difference % (1000 * 60)) / 1000);

    if (days > 0) {
        return `${days}d ${hours}h ${minutes}m`;
    }
    if (hours > 0) {
        return `${hours}h ${minutes}m ${seconds}s`;
    }
    if (minutes > 0) {
        return `${minutes}m ${seconds}s`;
    }
    return `${seconds}s`;
};

/**
 * Extracts the highest number of hours from a light requirement string
 * and converts it to milliseconds for countdown calculations
 * @param lightRequirement - String like "6-8 hours", "4 hours", "8+ hours"
 * @returns Number of milliseconds for the countdown
 */
export const getLightHoursToMilliseconds = (lightRequirement: string): number => {
  if (!lightRequirement) return 4 * 60 * 60 * 1000; // Default 4 hours
  
  // Extract numbers from the string
  const numbers = lightRequirement.match(/\d+/g);
  if (!numbers || numbers.length === 0) return 4 * 60 * 60 * 1000; // Default 4 hours
  
  // Convert all numbers to integers and find the highest
  const hours = numbers.map(num => parseInt(num, 10));
  const maxHours = Math.max(...hours);
  
  // Convert hours to milliseconds
  return maxHours * 60 * 60 * 1000;
};