import "server-only";

/**
 * 디스코드 패치노트 알림
 *
 * 환경 변수
 *  - DISCORD_WEBHOOK_URL:      알림을 보낼 채널의 웹후크 주소
 *  - DISCORD_TRAINER_ROLE_ID:  멘션할 '트레이너' 역할 ID (숫자)
 *
 * allowed_mentions 로 트레이너 역할만 멘션되도록 제한합니다
 * (본문에 @everyone, 다른 역할·사용자가 들어가도 알림이 가지 않음).
 */

export function discordConfigured() {
  return {
    webhook: Boolean(process.env.DISCORD_WEBHOOK_URL),
    role: /^\d{5,25}$/.test(process.env.DISCORD_TRAINER_ROLE_ID ?? ""),
  };
}

export async function notifyPatchNote(link: string): Promise<{ ok: boolean; error?: string }> {
  const url = process.env.DISCORD_WEBHOOK_URL;
  const role = process.env.DISCORD_TRAINER_ROLE_ID ?? "";
  if (!url) return { ok: false, error: "DISCORD_WEBHOOK_URL 이 설정되지 않았습니다." };
  if (!/^https:\/\/(?:canary\.|ptb\.)?discord(?:app)?\.com\/api\/webhooks\//.test(url))
    return { ok: false, error: "DISCORD_WEBHOOK_URL 이 디스코드 웹후크 주소가 아닙니다." };
  if (!/^\d{5,25}$/.test(role)) return { ok: false, error: "DISCORD_TRAINER_ROLE_ID 가 올바른 역할 ID가 아닙니다." };

  try {
    const res = await fetch(`${url}?wait=true`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        content: `<@&${role}> 위키에 패치노트가 추가되었습니다.\n${link}`,
        allowed_mentions: { parse: [], roles: [role] },
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return { ok: false, error: `디스코드 응답 ${res.status}` };
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : String(e) };
  }
}
