
export const formatWateringSchedule = (timesPerWeek: number): string => {
    if (timesPerWeek <= 0) {
      return "N/A";
    }
    if (timesPerWeek >= 7) {
      return "Daily";
    }
    
    const daysBetween = 7 / timesPerWeek;

    if (daysBetween === 1) {
      return "Every day";
    }
    
    const roundedDays = Math.round(daysBetween);

    // If the number is very close to a whole number, just use that.
    if (Math.abs(daysBetween - roundedDays) < 0.25) {
         return `Every ${roundedDays} days`;
    } 
    
    // Otherwise, create a range.
    const lower = Math.floor(daysBetween);
    const upper = Math.ceil(daysBetween);
    
    if (lower === upper) {
        return `Every ${lower} days`;
    }
    
    return `Every ${lower}-${upper} days`;
};
