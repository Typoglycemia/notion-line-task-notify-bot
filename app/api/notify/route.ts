import { getIncompleteTasks } from "@/lib/notion";
import { sendLine } from "@/lib/line";

export async function GET() {
  const tasks = await getIncompleteTasks();

  if (tasks.length === 0) {
    await sendLine("未完了のタスクはありません。");

    return Response.json({
      message: "未完了のタスクはありません",
    });
  }

  const message = `未完了のタスク一覧です。\n\n${tasks.join("\n\n")}`;

  await sendLine(message);

  return Response.json({
    message: "LINE通知を送信しました",
    tasks,
  });
}