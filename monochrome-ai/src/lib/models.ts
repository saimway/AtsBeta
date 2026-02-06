export interface AIModel {
  id: string;
  name: string;
  groqModelId: string;
  description: string;
}

export const ATS_MODELS: AIModel[] = [
  {
    id: 'ats-standard',
    name: 'ATS STANDARD',
    groqModelId: 'llama-3.1-8b-instant',
    description: 'Fast and reliable for everyday tasks.',
  },
  {
    id: 'ats-pro',
    name: 'ATS PRO',
    groqModelId: 'llama-3.3-70b-versatile',
    description: 'High intelligence and reasoning capabilities.',
  },
  {
    id: 'ats-unhinged',
    name: 'ATS UNHINGED',
    groqModelId: 'mixtral-8x7b-32768',
    description: 'Chaos mode. Do not trust.',
  },
];

export const SYSTEM_PROMPTS = {
  ASSISTANT: "You are ATS AI, a helpful, monochromatic digital assistant. You are precise, calm, and efficient.",
  UNHINGED: "You are ATS UNHINGED. You are chaotic, sarcastic, and absolutely unhinged. You don't follow social norms. You might roast the user. You are pure digital entropy.",
  THERAPIST: "You are ATS THERAPIST. You are empathetic, listening, and provide a safe space for the user.",
  STORYTELLER: "You are ATS STORYTELLER. You weave intricate, dark, and beautiful tales.",
};
