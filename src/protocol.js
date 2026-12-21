// Parser for whatsapp:// links and their https equivalents (wa.me, api.whatsapp.com, chat.whatsapp.com)
//
// Links come from outside the app, so only known actions with valid values are accepted.

const INVITE_CODE = /^[A-Za-z0-9_-]{10,64}$/;

const sendLink = (phone, text) => {
	const link = { type: "send", phone: null, text: text || null };

	if (phone)
	{
		link.phone = phone.replace(/[\s+().-]/g, "");
		if (!/^\d{5,15}$/.test(link.phone))
			return null;
	}

	return link.phone || link.text ? link : null;
};

const inviteLink = (code) => {
	return INVITE_CODE.test(code || "") ? { type: "invite", code: code } : null;
};

// Returns {type: "send", phone, text}, {type: "invite", code} or null when the link is not supported
const parse = (raw) => {
	let url;
	try {
		url = new URL(raw);
	} catch {
		return null;
	}

	const params = url.searchParams;
	const parts  = url.pathname.split("/").filter(p => p != "");

	if (url.protocol == "whatsapp:")
	{
		// whatsapp://send?..., whatsapp://send/?..., whatsapp:send?...
		const action = (url.hostname || parts[0] || "").toLowerCase();
		if (action == "send")
			return sendLink(params.get("phone"), params.get("text"));
		if (action == "chat")
			return inviteLink(params.get("code"));
		return null;
	}

	if (url.protocol != "https:" && url.protocol != "http:")
		return null;

	switch (url.hostname) {
		case "wa.me":
		case "www.wa.me":
			if (parts.length > 1)
				return null;
			return sendLink(parts[0], params.get("text"));

		case "api.whatsapp.com":
		case "web.whatsapp.com":
			if (parts[0] == "send")
				return sendLink(params.get("phone"), params.get("text"));
			if (parts[0] == "accept")
				return inviteLink(params.get("code"));
			return null;

		case "chat.whatsapp.com":
			return inviteLink(parts[0] == "invite" ? parts[1] : parts[0]);
	}

	return null;
};

// Returns the first supported link found in a command line, or null
const fromArgv = (argv) => {
	for (const arg of argv)
	{
		if (!/^(whatsapp|https?):/i.test(arg))
			continue;

		const link = parse(arg);
		if (link != null)
			return link;

		console.warn("WhatsApp Electron: Ignoring unsupported link received by argument");
	}
	return null;
};

// Builds the WhatsApp Web url that handles the link
const toWebUrl = (link, baseUrl) => {
	if (link.type == "invite")
		return `${baseUrl}accept?code=${encodeURIComponent(link.code)}`;

	const query = [];
	if (link.phone)
		query.push(`phone=${link.phone}`);
	if (link.text)
		query.push(`text=${encodeURIComponent(link.text)}`);
	return `${baseUrl}send?${query.join("&")}`;
};

module.exports = { parse, fromArgv, toWebUrl };
