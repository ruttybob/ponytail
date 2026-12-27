import assert from "node:assert/strict";
import { it } from "node:test";
import { DESKTOP, PHONE } from "@earendil-works/pi-roam/v1/testing";
import { componentPage } from "@earendil-works/pi-roam/v1/testing/component";
import { Composer, TranscriptColumn } from "@earendil-works/pi-roam/v1/web/transcript";
import { waitFor } from "@testing-library/dom";

for (const viewport of [DESKTOP, PHONE, { width: 844, height: 390, phone: true }])
	it(
		`sets the next session level independently of the current level and skills at ${viewport.width}px`,
		{ timeout: 20000 },
		async () => {
			const page = await componentPage({ as: "owner" });
			await page.setViewport(viewport);
			const show = (session: string) =>
				page.render(
					<div style={{ display: "flex", flexDirection: "column", height: "100dvh" }}>
						<TranscriptColumn>
							<Composer
								draft="test"
								send={async () => undefined}
								where={{ workspace: page.team, session: session as never }}
							/>
						</TranscriptColumn>
					</div>,
				);
			show(page.team);
			await page.loaded();
			const open = async (level: string) =>
				page.user.click(await page.screen.findByText(`Ponytail: ${level}`, { exact: false }));
			await page.screen.findByText(/Full · Update available/);
			await open("Full");
			await page.screen.findByText("ponytail-review");
			const choose = async (name: string) => {
				const button = page.screen.getByRole("button", { name: `New sessions: ${name}` });
				await page.user.click(button);
				await waitFor(() => assert.equal(button.getAttribute("aria-pressed"), "true"));
			};
			await choose("Lite");
			assert.ok(page.screen.getByText("Ponytail: Full", { exact: false }));
			assert.equal(page.screen.queryByLabelText("ponytail-review template"), null);
			const box = page.screen.getByLabelText("ponytail-review skill") as HTMLInputElement;
			for (const on of [true, false]) {
				await page.user.click(box);
				await waitFor(() => assert.equal(box.checked, on));
			}
			await page.user.click(await page.screen.findByText("Check now"));
			await waitFor(() => assert.equal((page.screen.getByText("Update") as HTMLButtonElement).disabled, false));
			await page.user.click(await page.screen.findByText("Update"));
			await page.screen.findByText("Merge updates");
			await page.user.click(await page.screen.findByText("Cancel"));
			await page.user.click(await page.screen.findByText("Ultra", { selector: "b" }));
			await page.screen.findByText("Ponytail: Ultra", { exact: false });
			show(crypto.randomUUID());
			await open("Lite");
			await choose("Full");
		},
	);
