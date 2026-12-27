import assert from "node:assert/strict";
import { it } from "node:test";
import { DESKTOP, PHONE } from "@earendil-works/pi-roam/v1/testing";
import { componentPage } from "@earendil-works/pi-roam/v1/testing/component";
import { Composer, TranscriptColumn } from "@earendil-works/pi-roam/v1/web/transcript";
import { waitFor } from "@testing-library/dom";

for (const viewport of [DESKTOP, PHONE, { width: 844, height: 390, phone: true }])
	it(`changes the composer level and independent switches at ${viewport.width}px`, { timeout: 20000 }, async () => {
		const page = await componentPage({ as: "owner" });
		await page.setViewport(viewport);
		page.render(
			<div style={{ display: "flex", flexDirection: "column", height: "100dvh" }}>
				<TranscriptColumn>
					<Composer
						draft="test"
						send={async () => undefined}
						where={{ workspace: page.team, session: page.team as never }}
					/>
				</TranscriptColumn>
			</div>,
		);
		await page.loaded();
		const open = async (level: string) =>
			page.user.click(await page.screen.findByText(`Ponytail: ${level}`, { exact: false }));
		await page.screen.findByText(/Full · Update available/);
		await open("Full");
		const box = (kind: string) => page.screen.getByLabelText(`ponytail-review ${kind}`) as HTMLInputElement;
		await page.screen.findByText("ponytail-review");
		assert.equal(box("skill").checked, false);
		for (const kind of ["template", "skill"]) {
			await page.user.click(box(kind));
			await waitFor(() => assert.equal(box(kind).checked, true));
		}
		await page.user.click(box("skill"));
		await waitFor(() => assert.equal(box("skill").checked, false));
		assert.equal(box("template").checked, true);
		await page.user.click(box("template"));
		await waitFor(() => assert.equal(box("template").checked, false));
		await page.user.click(await page.screen.findByText("Check now"));
		await waitFor(() => assert.equal((page.screen.getByText("Update") as HTMLButtonElement).disabled, false));
		await page.user.click(await page.screen.findByText("Update"));
		await page.screen.findByText("Merge updates");
		await page.user.click(await page.screen.findByText("Cancel"));
		await page.user.click(await page.screen.findByText("Ultra", { selector: "b" }));
		await page.screen.findByText("Ponytail: Ultra", { exact: false });
	});
