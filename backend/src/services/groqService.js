/**
 * Groq AI: Recommend volunteer roles for event based on skills and profile.
 * Output JSON array:
 * ["Registration Desk", "Stage Management", ...]
 */
export async function recommendRoles({ eventName, skills=[], availability, profile }){
  const apiKey = process.env.GROQ_API_KEY;
  if(!apiKey) throw new Error("GROQ_API_KEY missing in .env");

  const model = process.env.GROQ_MODEL || "llama-3.1-8b-instant";

  const prompt = `You are an event organizer in college.
Based on volunteer details, recommend 5 suitable roles for the volunteer.
Return JSON array only.

Event: ${eventName}
Availability: ${availability}
Skills: ${skills.join(", ") || "N/A"}
Profile: ${profile || "N/A"}

Possible roles examples:
- Registration Desk
- Crowd Management
- Stage Management
- Hospitality
- Photography & Media
- Technical Support
- Sponsorship Team
- Backstage Support
- Anchoring Assistance

Return only JSON array.`;

  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: "system", content: "You return strict JSON arrays." },
        { role: "user", content: prompt }
      ],
      temperature: 0.5,
      max_tokens: 220
    })
  });

  const data = await response.json();
  if(!response.ok){
    const msg = data?.error?.message || "Groq API error";
    throw new Error(msg);
  }

  const text = data?.choices?.[0]?.message?.content?.trim() || "[]";

  try{
    const cleaned = text.replace(/```json|```/g, "").trim();
    const arr = JSON.parse(cleaned);
    return Array.isArray(arr) ? arr.map(x=>String(x)).slice(0,8) : [];
  }catch{
    return [];
  }
}
