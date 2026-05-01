import { NextRequest, NextResponse } from 'next/server'
import '@/lib/loadEnv'
import OpenAI from 'openai'

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

export async function POST(req: NextRequest) {
  try {
    const { interests = [], budget = 'Luxury', duration = '5 days', travelers = '2 adults', notes = '' } = await req.json()

    if (!interests.length) {
      return NextResponse.json({ success: false, message: 'Please select at least one interest' }, { status: 400 })
    }

    const prompt = `
You are an expert Dubai travel concierge. Create a detailed, realistic Dubai itinerary.

Traveller profile:
- Interests: ${interests.join(', ')}
- Budget: ${budget}
- Duration: ${duration}
- Travelers: ${travelers}
- Special notes: ${notes || 'None'}

Respond ONLY with a JSON object (no markdown) in this exact shape:
{
  "title": "Itinerary title",
  "overview": "2-3 sentence overview of the trip",
  "bestTimeToVisit": "recommendation",
  "days": [
    {
      "day": 1,
      "title": "Day title",
      "activities": [
        {
          "time": "9:00 AM",
          "activity": "Activity name and description",
          "location": "Location name, Dubai",
          "tip": "Optional insider tip",
          "transferNeeded": true
        }
      ]
    }
  ],
  "travelTips": ["tip 1", "tip 2", "tip 3"]
}

Rules:
- Use only real Dubai locations
- Include airport transfer on day 1 and last day (set transferNeeded: true)
- Match budget level to activity choices
- Keep activities realistic for the time slots
- Include 4-6 activities per day
- Provide 5-6 travel tips relevant to the profile
`

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.8,
      max_tokens: 3000,
      response_format: { type: 'json_object' },
    })

    const raw  = completion.choices[0].message.content ?? '{}'
    const plan = JSON.parse(raw)

    return NextResponse.json({ success: true, message: 'Trip plan generated', data: plan })
  } catch (error) {
    console.error('Trip planner error:', error)
    return NextResponse.json(
      { success: false, message: 'Failed to generate trip plan. Please try again.' },
      { status: 500 }
    )
  }
}
