export async function GET() {
  await new Promise(() => {
    setTimeout(() => {
      return "test";
    }, 300);
  });
}
