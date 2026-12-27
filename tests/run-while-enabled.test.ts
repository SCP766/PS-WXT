import { expect, test, vi } from "vitest";
import { fakeBrowser } from "wxt/testing/fake-browser";
import { settle, toggle } from "./helpers";

test("a quick on-and-off waits for a slow start, then undoes it", async () => {
  const { runWhileEnabled } = await import("@/src/utility/run-while-enabled");
  const calls: string[] = [];
  await runWhileEnabled("flag", async () => {
    await settle();
    calls.push("on");
    return () => calls.push("off");
  });

  await fakeBrowser.storage.local.set({ flag: true });
  await fakeBrowser.storage.local.set({ flag: false });
  await vi.waitFor(() => expect(calls).toEqual(["on", "off"]));
});

test("a feature that fails to start can still be turned on later", async () => {
  const { runWhileEnabled } = await import("@/src/utility/run-while-enabled");
  const error = vi.spyOn(console, "error").mockImplementation(() => {});
  const enable = vi
    .fn<() => () => void>()
    .mockImplementationOnce(() => {
      throw new Error("page changed");
    })
    .mockReturnValue(() => {});
  await runWhileEnabled("flag", enable);

  await toggle("flag", true);
  expect(error).toHaveBeenCalledOnce();
  await toggle("flag", false);
  await toggle("flag", true);
  expect(enable).toHaveBeenCalledTimes(2);
});
