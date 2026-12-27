import { defineFacet } from "@earendil-works/pi-roam/v1";
import { ErrorLine, type Held, PickerShell, useAction, useHeld } from "@earendil-works/pi-roam/v1/web";
import { type ComposerButtonProps, composerPart } from "@earendil-works/pi-roam/v1/web/transcript";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import s from "./chip.module.css";
import { type Command, modes, Panel, pony, type Status } from "./contract.ts";
export default defineFacet((_host, self) => {
	composerPart(self, { slot: "below", part: pony.id("chip"), component: Chip });
});
const fields = [] as const;
function Chip({ where: { session } }: ComposerButtonProps) {
	const hold = useHeld(Panel, session ? { session } : undefined, fields);
	return hold.kind === "ready" ? <Live key={session} held={hold.held} /> : null;
}
function Live({ held }: { held: Held<typeof Panel, typeof fields> }) {
	const action = useAction(held.plain);
	const [data, set] = useState<Status>();
	const pending = useRef(false);
	async function change(command: Command) {
		if (pending.current) return;
		pending.current = true;
		try {
			const result = await action.run((ctx) => held.plain.change(command, ctx));
			if ("value" in result) set(result.value);
		} finally {
			pending.current = false;
		}
	}
	const refresh = useEffectEvent(() => {
		void change({ kind: "read" });
	});
	useEffect(() => {
		refresh();
	}, []);
	useEffect(() => {
		const id = setInterval(refresh, data?.updates === "Checking…" ? 3000 : 60000);
		return () => clearInterval(id);
	}, [data?.updates]);
	return (
		<>
			<ErrorLine text={action.error} />
			{data && <Picker data={data} busy={action.pending} change={change} />}
		</>
	);
}
const descriptions = {
	off: "No added rules",
	lite: "Suggest a smaller option",
	full: "Make the smallest complete change",
	ultra: "Question unnecessary work first",
};
const label = (v: string) => v.charAt(0).toUpperCase() + v.slice(1);
function Picker({ data, busy, change }: { data: Status; busy: boolean; change: (cmd: Command) => void }) {
	const [confirming, confirm] = useState(false);
	const available = data.updates.startsWith("Update available");
	return (
		<PickerShell
			title="Ponytail"
			data={{ "data-ponytail": "" }}
			trigger={
				<button type="button" className={s.chip}>
					Ponytail: {label(data.mode)}
					{available ? " · Update available" : ""}
				</button>
			}
		>
			{(close) => (
				<div className={s.panel}>
					<strong>This session</strong>
					{modes.map((value) => (
						<button
							type="button"
							key={value}
							aria-pressed={data.mode === value}
							disabled={busy}
							onClick={() => {
								change({ kind: "mode", value });
								close();
							}}
						>
							<b>{label(value)}</b>
							{descriptions[value]}
						</button>
					))}
					<label>
						New sessions
						<select
							value={data.initial}
							disabled={busy}
							onChange={(e) => change({ kind: "default", value: e.target.value as Status["mode"] })}
						>
							{modes.map((v) => (
								<option key={v} value={v}>
									{label(v)}
								</option>
							))}
						</select>
					</label>
					<div className={s.grid}>
						<strong>On this device</strong>
						<span>Skill</span>
						<span>Template</span>
						{data.entries.map((row) => (
							<div key={row.name}>
								<span>{row.name}</span>
								{(["skill", "template"] as const).map((kind) => (
									<input
										type="checkbox"
										key={kind}
										aria-label={`${row.name} ${kind}`}
										checked={row[kind]}
										disabled={busy}
										onChange={(e) => change({ kind, name: row.name, on: e.target.checked })}
									/>
								))}
							</div>
						))}
					</div>
					<output>{data.problem || data.updates}</output>
					{available && confirming ? (
						<>
							<p>
								Merge both main branches locally? Skills change immediately. Review plugin code before applying
								it.
							</p>
							<footer>
								<button type="button" onClick={() => confirm(false)}>
									Cancel
								</button>
								<button
									type="button"
									disabled={busy}
									onClick={() => {
										confirm(false);
										change({ kind: "update" });
									}}
								>
									Merge updates
								</button>
							</footer>
						</>
					) : (
						<footer>
							<button type="button" disabled={busy} onClick={() => change({ kind: "check" })}>
								Check now
							</button>
							{available && (
								<button type="button" disabled={busy} onClick={() => confirm(true)}>
									Update
								</button>
							)}
						</footer>
					)}
				</div>
			)}
		</PickerShell>
	);
}
