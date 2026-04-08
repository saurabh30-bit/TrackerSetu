import { Priority, AnalysisResult } from '../types/complaint';

export function analyzeComplaint(description: string): AnalysisResult {
  const desc = description.toLowerCase();
  
  let detectedType = 'other';
  let urgencyScore = 3;
  let explanation = 'Standard civic issue reported.';

  if (desc.includes('pothole') || desc.includes('road damage') || desc.includes('broken road')) {
    detectedType = 'pothole';
    urgencyScore = 8;
    explanation = 'Road damage detected. High risk for vehicles and pedestrians.';
  } else if (desc.includes('garbage') || desc.includes('trash') || desc.includes('waste') || desc.includes('hygiene')) {
    detectedType = 'garbage';
    urgencyScore = 7;
    explanation = 'Garbage accumulation reported. Potential health hazard.';
  } else if (desc.includes('water') || desc.includes('flood') || desc.includes('clogged') || desc.includes('drainage')) {
    detectedType = 'waterlogging';
    urgencyScore = 9;
    explanation = 'Waterlogging or drainage issue. Immediate attention required to prevent flooding.';
  } else if (desc.includes('light') || desc.includes('street light') || desc.includes('dark')) {
    detectedType = 'streetlight';
    urgencyScore = 5;
    explanation = 'Streetlight malfunction. Safety concern for night-time commuters.';
  } else if (desc.includes('drain') || desc.includes('sewage')) {
    detectedType = 'drainage';
    urgencyScore = 8;
    explanation = 'Drainage blockage reported. Risk of overflow and hygiene issues.';
  } else if (desc.includes('building') || desc.includes('wall') || desc.includes('crack') || desc.includes('collapse')) {
    detectedType = 'building damage';
    urgencyScore = 6;
    explanation = 'Structural damage reported. Needs inspection for safety.';
  }

  let priority: Priority = 'Low';
  if (urgencyScore >= 8) priority = 'High';
  else if (urgencyScore >= 5) priority = 'Medium';

  return {
    detectedType,
    urgencyScore,
    priority,
    explanation
  };
}
