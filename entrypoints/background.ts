export default defineBackground(() => {
  const openOptionsAndRun = async (script: string) => {
    await browser.runtime.openOptionsPage();
    const tabs = await browser.tabs.query({
      url: browser.runtime.getURL("/options.html"),
    });

    if (tabs.length > 0 && typeof tabs[0].id === "number") {
      await browser.scripting.executeScript({
        target: { tabId: tabs[0].id },
        files: [script as ScriptPublicPath],
      });
    }
  };

  browser.runtime.onMessage.addListener((message) => {
    switch (message.type) {
      case "OPEN_ABOUT_PAGE":
        openOptionsAndRun("/about-navigation.ts");
        break;
      case "OPEN_DOCS_PAGE":
        openOptionsAndRun("/docs-navigation.ts");
        break;
    }
  });
});
