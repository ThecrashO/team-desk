import {
  requireIdentity,
  requireTeamRole,
  type VerifiedIdentity,
} from "../../cursor/identity";

export async function requireDeskViewer(request: Request) {
  const identity = await requireIdentity(request);
  if (identity instanceof Response) return identity;
  const allowed = requireTeamRole(identity, ["admin", "member", "service"]);
  if (allowed instanceof Response) {
    // Private app viewers have no team role; still allow signed-in people.
    if (identity.kind === "person" && identity.appVisibility === "private") {
      return identity;
    }
    return allowed;
  }
  return allowed;
}

export function viewerLabel(identity: VerifiedIdentity) {
  if (identity.kind === "key") return identity.name || "API key";
  return identity.name || identity.email || "Teammate";
}

export function dataStage(identity: VerifiedIdentity) {
  return identity.stage === "preview" ? "preview" : "production";
}
