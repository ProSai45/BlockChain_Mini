export function decodeAppError(error, contractInterface) {
  const rawData =
    error?.data?.data ||
    error?.info?.error?.data ||
    error?.error?.data ||
    error?.data ||
    error?.reason;

  if (contractInterface && typeof rawData === "string" && rawData.startsWith("0x")) {
    try {
      const parsed = contractInterface.parseError(rawData);
      return mapContractError(parsed?.name);
    } catch {
      // fall through to generic parsing
    }
  }

  const message = error?.shortMessage || error?.message || "Transaction failed";
  return mapGenericMessage(message);
}

function mapContractError(name) {
  const messages = {
    EmptyTitle: "Title is required.",
    EmptyDescriptionHash: "Description hash is required.",
    IncorrectSupportAmount: "You must send exactly 0.01 ETH.",
    AlreadySupported: "You have already supported this content.",
    SupportLimitReached: "Early supporter limit reached.",
    NotContentCreator: "Only the creator can mark content as viral.",
    AlreadyViral: "This content is already settled and cannot be changed.",
    NoSupporters: "At least one supporter is required before viral settlement.",
    ContentNotFound: "The selected content does not exist.",
    TransferFailed: "Payout transfer failed."
  };

  return messages[name] || "Transaction reverted.";
}

function mapGenericMessage(message) {
  if (message.includes("user rejected")) {
    return "Transaction was rejected in MetaMask.";
  }
  if (message.includes("AlreadySupported")) {
    return "You have already supported this content.";
  }
  if (message.includes("SupportLimitReached")) {
    return "Early supporter limit reached.";
  }
  if (message.includes("NotContentCreator")) {
    return "Only the creator can mark content as viral.";
  }
  if (message.includes("NoSupporters")) {
    return "At least one supporter is required before viral settlement.";
  }
  if (message.includes("IncorrectSupportAmount")) {
    return "You must send exactly 0.01 ETH.";
  }
  if (message.includes("EmptyTitle")) {
    return "Title is required.";
  }
  if (message.includes("EmptyDescriptionHash")) {
    return "Description hash is required.";
  }
  if (message.includes("ContentNotFound")) {
    return "The selected content does not exist.";
  }
  if (message.includes("AlreadyViral")) {
    return "This content is already settled and cannot be changed.";
  }
  return message;
}

