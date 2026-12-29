# Frameleaf — a short path from brief to revision

**V1** supports a prompt, optional reference image URL, progress updates, agent questions and approvals, inline media, follow-up edits and local history through a locally configured fal Agent server. A separate browser-only poster tool lets visitors try revisions and export a landscape without credentials.

**V2** starts with durable media storage because temporary links break old projects. Next come direct uploads to avoid asking users to host their images. Third, authenticated workspaces with quotas would make shared use practical.

## The first five minutes

Imagine a ceramics seller making a product photo. They know the glaze and the mood they want, but might have no idea which model to choose. An editable sample gives them a concrete starting point. Choosing it fills the composer without spending credits. A separate Create action sends the request.

Once an image arrives, the next request might be as small as “keep the angle but soften the light.” Keeping the conversation ID makes that revision possible without asking the seller to rewrite the brief. The original stays in the thread for comparison.

## Where the engineering time went

The first priority was the path between prompt and media. The next was recovery. A slow generation can look like a broken button, and pressing it again may create a second paid job. The app saves a response ID as soon as it can, then checks that job when a user returns. If the initial connection fails before an ID arrives, the interface warns the user to check fal before trying again.

The main lesson from working with the SDK was that waiting for a person and waiting for a render need different controls. A question needs a visible answer form. A running task needs status and a way to return. Treating them separately also keeps approval decisions with the user.

For a short build, local history and URL references leave room for this interaction design. The trade-off is that history stays on one device and an expired link can outlive its media.
