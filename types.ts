export interface Fault {
  fault: string;
  solution: string;
  arabicFault: string;
  arabicSolution: string;
}

export interface DevicePart {
  partName: string;
  arabicPartName: string;
  faults: Fault[];
}

export interface MedicalDevice {
  id: number;
  name: string;
  arabicName: string;
  category: string;
  arabicCategory: string;
  imageUrl: string;
  description: string;
  arabicDescription: string;
  howItWorks: string;
  arabicHowItWorks: string;
  deviceParts: DevicePart[];
}

export interface ChatMessage {
  role: 'user' | 'model';
  parts: string;
}