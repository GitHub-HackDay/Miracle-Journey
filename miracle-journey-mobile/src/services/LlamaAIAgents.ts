type ComprehensiveResponse = {
  astrology?: { message: string };
  numerology?: { message: string; numerology: { lifePathNumber: number } };
  tarot?: { message: string };
  spiritual?: { message: string };
};

// Lightweight mock that can later call a real API.
const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

const LlamaAIAgents = {
  astrology: {
    async getAstrologyReading(question: string) {
      await delay(150);
      return { message: `Vedic insight for: ${question}` };
    },
  },
  numerology: {
    async getNumerologyReading(
      fullName: string,
      birthDate: string,
      question: string
    ) {
      await delay(150);
      const lifePathNumber =
        fullName.length % 9 === 0 ? 9 : fullName.length % 9; // playful calc
      return {
        message: `Numbers suggest clarity around '${question}'.`,
        lifePathNumber,
      } as any;
    },
  },
  tarot: {
    async getTarotReading(question: string, spread: string) {
      await delay(150);
      return { message: `The ${spread} spread reflects: ${question}` };
    },
  },
  spiritualCoach: {
    async getSpiritualGuidance(question: string, topic: string) {
      await delay(150);
      return { message: `Breathe. Regarding ${topic}: ${question}` };
    },
  },
  async getComprehensiveReading(
    question: string,
    _opts?: { fullName?: string; birthDate?: string }
  ): Promise<ComprehensiveResponse> {
    const [a, n, t, s] = await Promise.all([
      LlamaAIAgents.astrology.getAstrologyReading(question),
      LlamaAIAgents.numerology.getNumerologyReading(
        _opts?.fullName || "",
        _opts?.birthDate || "",
        question
      ),
      LlamaAIAgents.tarot.getTarotReading(question, "Three Card"),
      LlamaAIAgents.spiritualCoach.getSpiritualGuidance(question, "General"),
    ]);

    return {
      astrology: a,
      numerology: {
        message: (n as any).message,
        numerology: { lifePathNumber: (n as any).lifePathNumber || 1 },
      },
      tarot: t,
      spiritual: s,
    } as any;
  },
};

export default LlamaAIAgents;
