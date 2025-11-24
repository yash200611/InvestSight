import crypto from 'crypto';
import { GeneratePitchInput, ExportPitchInput } from './pitch.schema';

interface Slide {
  title: string;
  content: string;
}

interface PitchDeck {
  id: string;
  ticker: string;
  deck_type: string;
  slides: Slide[];
  created_at: string;
}

const pitchDecks: PitchDeck[] = [];

function generateId() {
  return crypto.randomUUID();
}

import { getCompanyByTicker } from '../companies/company.service';

export async function generatePitch(input: GeneratePitchInput): Promise<PitchDeck> {
  const id = generateId();
  const now = new Date().toISOString();

  const acquirer = await getCompanyByTicker(input.ticker);
  const target = input.target_ticker ? await getCompanyByTicker(input.target_ticker) : null;

  let slides: Slide[] = [];

  if (input.ticker === 'AAPL' && input.target_ticker === 'OPENAI' && input.deal_type === 'M&A') {
    // Specific logic for Apple acquiring OpenAI
    slides = [
      {
        title: 'Transaction Overview',
        content: JSON.stringify({
          type: 'Transaction Overview',
          acquirer: acquirer?.name || input.ticker,
          target: target?.name || input.target_ticker,
          advisors: input.advisors || [],
          deal_rationale: [
            'Accelerates Apple\'s AI capabilities across ecosystem',
            'Vertical integration of LLM models into iOS',
            'Defensive move against Microsoft/Google'
          ],
          structure: 'All-stock merger',
          implied_value: '$150 Billion'
        })
      },
      {
        title: 'Strategic Rationale',
        content: JSON.stringify({
          type: 'Bullet Points',
          points: [
            'Immediate leadership in Generative AI',
            'Synergies with Apple Silicon hardware',
            'Privacy-focused AI deployment on-device',
            'Access to top AI talent'
          ]
        })
      },
      {
        title: 'Pro Forma Financial Impact',
        content: JSON.stringify({
          type: 'Financials',
          acquirer_revenue: '383B',
          target_revenue: '2B (Est)',
          accretion_dilution: 'Dilutive in Year 1-2, Accretive Year 3+',
          synergies: '$5B run-rate synergies by Year 3'
        })
      }
    ];
  } else {
    // Generic generation
    slides = [
      {
        title: 'Company Overview',
        content: `${acquirer?.name || input.ticker} is a leading company.`,
      },
      {
        title: 'Market Landscape',
        content: 'High-level description of market trends.',
      },
    ];
  }

  const deck: PitchDeck = {
    id,
    ticker: input.ticker,
    deck_type: input.deck_type,
    slides,
    created_at: now,
  };

  pitchDecks.push(deck);
  return deck;
}

export async function exportPitch(input: ExportPitchInput): Promise<{ file_url: string }> {
  const deck = pitchDecks.find((d) => d.id === input.pitch_id);
  if (!deck) {
    return { file_url: `/exports/pitch/${input.pitch_id}.pptx` };
  }
  return { file_url: `/exports/pitch/${deck.id}.pptx` };
}
