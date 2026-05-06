export async function getIncompleteTasks(): Promise<string[]> {
  const notionApiKey = process.env.NOTION_API_KEY;
  const databaseId = process.env.NOTION_DATABASE_ID;

  if (!notionApiKey || !databaseId) {
    throw new Error("Notionの環境変数が設定されていません");
  }

  const res = await fetch(`https://api.notion.com/v1/databases/${databaseId}/query`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${notionApiKey}`,
      "Notion-Version": "2022-06-28",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      filter: {
        property: "状況",
        status: {
          does_not_equal: "Done",
        },
      },
    }),
  });

  if (!res.ok) {
    const error = await res.text();
    throw new Error(`Notion APIエラー: ${error}`);
  }

  const data = await res.json();

  return data.results.map((page: any) => {
    const props = page.properties;

    const name = props["Name"]?.title?.[0]?.plain_text ?? "無題";
    const type = props["種類"]?.select?.name ?? "-";
    const holder = props["ボール保持者"]?.rich_text?.[0]?.plain_text ?? "-";
    const status = props["状況"]?.status?.name ?? "-";
    const due = props["期限"]?.date?.start ?? "-";
    const note = props["備考"]?.rich_text?.[0]?.plain_text ?? "-";

    return `・${name}
　種類：${type}
　ボール保持者：${holder}
　状況：${status}
　期限：${due}
　備考：${note}`;
  });
}