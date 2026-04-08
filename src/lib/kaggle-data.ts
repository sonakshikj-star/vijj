// Mock placement data based on Kaggle dataset patterns
const placementData = {
  stressImpact: 78,
  positiveCorrelation: 82,
  averagePlacementRate: 74,
};

export function getMoodInsight(moodScore: number): string {
  if (moodScore <= 4) {
    return `Students who managed stress well improved placement rates by ${placementData.stressImpact}%`;
  }
  return `Keep it up! Positive mood correlates with ${placementData.positiveCorrelation}% better outcomes.`;
}

export function getPlacementProbability(moodScore: number, consistency: number, cgpa: number = 8.0) {
  // Simple formula from PRD
  const cgpa_weight = 0.4;
  const mood_weight = 0.35;
  const consistency_weight = 0.25;
  
  // Normalize moodScore (1-10) to 0-1
  const normalizedMood = moodScore / 10;
  // Normalize consistency (0-100) to 0-1
  const normalizedConsistency = consistency / 100;
  // Normalize cgpa (0-10) to 0-1
  const normalizedCgpa = cgpa / 10;

  const score = (normalizedCgpa * cgpa_weight) + (normalizedMood * mood_weight) + (normalizedConsistency * consistency_weight);
  return Math.round(score * 100);
}
