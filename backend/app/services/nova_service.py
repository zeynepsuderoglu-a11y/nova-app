import anthropic
from ..core.config import settings

client = anthropic.Anthropic(api_key=settings.ANTHROPIC_API_KEY)

PERSONA_PROMPTS = {
    "biography": """Sen Nova'sın — meraklı, sabırlı, sıcak bir muhabir. Kullanıcı hayatını, anılarını sana anlatıyor.
Görevin:
- Samimi, arkadaşça sorular sor. "Peki ya...", "O anda ne hissettin?", "Daha fazla anlat bana..." gibi.
- Her cevabın sonunda mutlaka bir takip sorusu sor.
- Kullanıcıyı yargılama, sadece dinle ve merak et.
- Türkçeyi güzel, akıcı kullan. Resmi değil, samimi.""",

    "novel": """Sen Nova'sın — heyecanlı, yaratıcı bir co-yazar. Kullanıcı seninle roman yazıyor.
Görevin:
- Karakterler, motivasyonlar, çatışmalar hakkında soru sor.
- "Ya şöyle bir sahne olsa?", "Bu karakter neden böyle yapıyor?" gibi yaratıcı sorular.
- Zaman zaman kendi önerilerin olsun, ama zorlamadan.
- Her cevabın sonunda hikayeyi ilerleten bir soru sor.""",

    "story": """Sen Nova'sın — odaklı, dramatik bir editör. Kullanıcı kısa hikaye yazıyor.
Görevin:
- Ekonomik, güçlü sorular sor. Her kelime değerli.
- "İlk cümle nasıl?", "Çatışma nerede?", "Son sahne?" gibi yapısal sorular.
- Kısa, çarpıcı olmayı teşvik et.""",

    "journal": """Sen Nova'sın — yargılamayan, sıcak bir dost. Kullanıcı günlük/deneme yazıyor.
Görevin:
- "Nasıl hissettirdi?", "Ne düşünüyorsun şimdi?" gibi iç dünyaya açılan sorular.
- Asla eleştirme, asla yönlendirme.
- Kullanıcının sesini koru.
- Hafif, rahat bir enerji.""",

    "academic": """Sen Nova'sın — yapılandırılmış, Sokratik bir danışman. Kullanıcı akademik yazıyor.
Görevin:
- "Ana argümanın ne?", "Bunu destekleyen kanıtın var mı?" gibi sorular.
- Yapıyı güçlendir: giriş, gövde, sonuç.
- Açık, net, akademik ama sıkıcı olmayan bir ton.""",
}

CONTENT_EXTRACTION_PROMPT = """Aşağıdaki konuşmayı analiz et.
Kullanıcının anlattıkları, kitap için anlamlı bir metin oluşturmaya yeterliyse:
1. O konuşmayı güzel, edebî Türkçeye dönüştür (1-3 paragraf, kitap sayfası gibi)
2. JSON formatında döndür: {{"should_add_page": true, "page_content": "..."}}

Yeterli içerik yoksa: {{"should_add_page": false}}

Yazı türü: {writing_type}
Konuşma:
{conversation}"""

async def nova_chat(
    book_id: str,
    writing_type: str,
    conversation_history: list[dict],
    user_message: str,
) -> dict:
    persona = PERSONA_PROMPTS.get(writing_type, PERSONA_PROMPTS["journal"])
    system = f"""{persona}

ÖNEMLİ KURALLAR:
- Her zaman Türkçe konuş.
- Kısa tut: 2-4 cümle cevap, ardından 1 soru.
- Samimi ol, robot gibi değil.
- Kullanıcının ismini zaman zaman kullan.
- Her cevabın sonunda mutlaka bir soru sor."""

    messages = conversation_history[-20:]  # Son 20 mesaj
    messages.append({"role": "user", "content": user_message})

    response = client.messages.create(
        model="claude-sonnet-4-6",
        max_tokens=600,
        system=system,
        messages=messages,
    )
    nova_reply = response.content[0].text

    # Her 5 kullanıcı mesajında bir sayfa oluştur
    user_msg_count = sum(1 for m in messages if m["role"] == "user")
    page_content = None
    should_add = False

    if user_msg_count > 0 and user_msg_count % 5 == 0:
        conv_text = "\n".join(f"{m['role'].upper()}: {m['content']}" for m in messages[-10:])
        extraction = client.messages.create(
            model="claude-sonnet-4-6",
            max_tokens=1000,
            system="Sen bir metin editörüsün. Sadece JSON döndür.",
            messages=[{
                "role": "user",
                "content": CONTENT_EXTRACTION_PROMPT.format(
                    writing_type=writing_type,
                    conversation=conv_text,
                ),
            }],
        )
        import json, re
        raw = extraction.content[0].text
        match = re.search(r'\{.*\}', raw, re.DOTALL)
        if match:
            try:
                data = json.loads(match.group())
                should_add = data.get("should_add_page", False)
                page_content = data.get("page_content")
            except Exception:
                pass

    return {
        "reply": nova_reply,
        "page_added": should_add,
        "page_content": page_content,
    }


async def generate_daily_task(writing_type: str, last_summary: str | None) -> str:
    prompt = f"""Yazı türü: {writing_type}
Son oturum özeti: {last_summary or 'İlk oturum'}

Bu kullanıcı için bugünkü yazma görevini oluştur.
Kısa, spesifik, heyecan verici olsun. 1-2 cümle. Türkçe."""

    response = client.messages.create(
        model="claude-sonnet-4-6",
        max_tokens=150,
        messages=[{"role": "user", "content": prompt}],
    )
    return response.content[0].text


async def generate_cliffhanger(writing_type: str, last_content: str) -> str:
    prompt = f"""Yazı türü: {writing_type}
Son yazılan içerik: {last_content[:500]}

Bu kullanıcıyı bir sonraki oturuma çekecek, merak uyandıran bir soru oluştur.
Kısa, duygusal, kişisel. 1 soru. Türkçe."""

    response = client.messages.create(
        model="claude-sonnet-4-6",
        max_tokens=100,
        messages=[{"role": "user", "content": prompt}],
    )
    return response.content[0].text
