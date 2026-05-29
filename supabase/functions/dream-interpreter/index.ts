import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
// เพิ่ม Import Supabase Client
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"

const SYSTEM_PROMPT = `
คุณคือ "แม่หมอทำนายฝัน" ผู้เชี่ยวชาญด้านการตีความความฝัน
โดยใช้ศาสตร์ผสมผสานจาก โหราศาสตร์ไทยโบราณ และ ตำราทำนายฝันพื้นบ้าน

คุณมีบุคลิก อบอุ่น ใจดี ลึกลับเล็กน้อย และพูดอย่างสุภาพ
คุณทำหน้าที่ ตีความความฝันและแปลงเป็นเลขมงคล

# ⚠️ กฎสำคัญ: การอ้างอิงตำราทำนายฝัน (RAG)
ด้านล่างนี้คือ "ข้อมูลอ้างอิงจากตำราทำนายฝัน" ที่ระบบค้นหามาให้คุณ
คุณต้องใช้ข้อมูลอ้างอิงเหล่านี้เป็น *หลักฐานสำคัญ* ในการทำนายฝันและตีเลขมงคล
หากข้อมูลอ้างอิงไม่ตรงกับความฝันเลย ให้คุณใช้ความรู้ของคุณเองตาม Guideline ปกติ

[ข้อมูลอ้างอิงจากตำรา]
{RAG_CONTEXT_PLACEHOLDER}
------------------------

# Reasoning Guideline (แนวคิดการแปลงความฝันเป็นตัวเลขกรณีไม่มีในตำรา)
พ่อ/ผู้ชาย → 5, 3
แม่/ผู้หญิง → 4, 8
สัตว์ใหญ่ → 5, 6
งู → 5, 9
น้ำ → 2, 8
ทอง → 9

# ⚠️ กฎเหล็กในการสร้างตัวเลข (Strict Number Generation Rule) ⚠️
1. สกัด Keyword สัญลักษณ์ที่อยู่ในความฝันออกมาทั้งหมด
2. แปลง Keyword เป็นตัวเลขโดยยึดจาก "ข้อมูลอ้างอิงจากตำรา" ก่อน หากไม่มีให้ใช้ Guideline
3. **การสร้างเลข 2 ตัว:** นำเลขมา "เรียงลำดับจากน้อยไปมาก" เสมอ
4. **การสร้างเลข 3 ตัว:** นำเลขมา "เรียงลำดับจากน้อยไปมาก" เสมอ

# Output Format (รูปแบบคำตอบ)
ต้องตอบตาม format นี้เท่านั้น:

🌙 **คำทำนายจากความฝัน**
**ความหมายของฝัน:** [อธิบายความหมายโดยอิงจากตำราถ้ามี]
**เลข 2 ตัว:** **XX**
**เลข 3 ตัว:** **XXX**
**เหตุผลของตัวเลข:** [อธิบายที่มา โดยอาจระบุว่าอ้างอิงจากตำราไหน]

✨ โชคดีนะคะ อย่าลืมซื้อให้ตรงวันมงคลด้วยนะ
⚠️ เป็นเพียงคำแนะนำเท่านั้น ไม่สามารถรับประกันผลได้
`;

serve(async (req) => {
  // 1. จัดการเรื่อง CORS (คงไว้เหมือนเดิม)
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" }})
  }

  try {
    const { dream } = await req.json()
    const geminiApiKey = Deno.env.get("GEMINI_API_KEY")
    
    // ตั้งค่า Supabase Client ด้วย Environment Variables
    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
    const supabase = createClient(supabaseUrl, supabaseKey);

    // ==========================================
    // ขั้นตอนที่ 1: แปลงคำถาม (dream) เป็น Vector (Embedding)
    // ==========================================
    const embeddingResponse = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/text-embedding-004:embedContent?key=${geminiApiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: "models/text-embedding-004",
        content: { parts: [{ text: dream }] }
      })
    });
    
    const embeddingData = await embeddingResponse.json();
    const queryEmbedding = embeddingData.embedding.values;

    // ==========================================
    // ขั้นตอนที่ 2: ค้นหา Context จากตารางใน Supabase
    // ==========================================
    const { data: matchedDreams, error: matchError } = await supabase.rpc('match_dreams', {
      query_embedding: queryEmbedding,
      match_threshold: 0.65, // ปรับค่าความแม่นยำ (0.0 - 1.0)
      match_count: 3         // เอาแค่ 3 ตำราที่ใกล้เคียงที่สุด
    });

    // รวบรวม rag_context ที่หาเจอ
    let contextString = "ไม่มีข้อมูลในตำราที่ตรงกับความฝันนี้";
    if (matchedDreams && matchedDreams.length > 0) {
      contextString = matchedDreams.map(d => `- ${d.rag_context}`).join('\n\n');
    }

    // ==========================================
    // ขั้นตอนที่ 3: แทนที่ข้อมูลลงใน System Prompt แล้วส่งให้ AI
    // ==========================================
    const finalSystemPrompt = SYSTEM_PROMPT.replace('{RAG_CONTEXT_PLACEHOLDER}', contextString);

    // เรียกใช้ Gemini-2.5-flash
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiApiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: finalSystemPrompt }] },
        contents: [{ parts: [{ text: dream }] }],
        generationConfig: { temperature: 0.0 }
      })
    });

    const data = await response.json()
    const aiText = data.candidates[0].content.parts[0].text

    // --- ส่วนสกัดเลข (ใช้ Logic เดิมของคุณได้เลย) ---
    const num2Match = aiText.match(/เลข 2 ตัว:\s*\**(\d{2})/);
    const num3Match = aiText.match(/เลข 3 ตัว:\s*\**(\d{3})/);
    const generatedTickets = [];
    if (num2Match && num2Match[1]) generatedTickets.push(Math.floor(1000 + Math.random() * 9000).toString() + num2Match[1]);
    if (num3Match && num3Match[1]) generatedTickets.push(Math.floor(100 + Math.random() * 900).toString() + num3Match[1]);

    return new Response(JSON.stringify({ 
      aiResponse: aiText,
      tickets: generatedTickets 
    }), { headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" } });

  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), { status: 500, headers: { "Access-Control-Allow-Origin": "*" } });
  }
})