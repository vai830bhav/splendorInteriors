export interface PinCheckResult {
  serviceable: boolean;
  pinCode: string;
  zone: 'LOCAL_RAJAMAHENDRAVARAM' | 'ANDHRA_TELANGANA' | 'PAN_INDIA' | 'INVALID';
  estimatedDays: string;
  deliveryChargeNote: string;
  installationAvailable: boolean;
}

export function checkPinCodeServiceability(pinCodeRaw: string): PinCheckResult {
  const pinCode = pinCodeRaw.trim();
  if (!/^[1-9][0-9]{5}$/.test(pinCode)) {
    return {
      serviceable: false,
      pinCode,
      zone: 'INVALID',
      estimatedDays: '',
      deliveryChargeNote: 'Please enter a valid 6-digit Indian PIN code.',
      installationAvailable: false,
    };
  }

  // Rajamahendravaram & East Godavari area (533xxx)
  if (pinCode.startsWith('533')) {
    return {
      serviceable: true,
      pinCode,
      zone: 'LOCAL_RAJAMAHENDRAVARAM',
      estimatedDays: '2 - 4 business days',
      deliveryChargeNote:
        'Priority white-glove local delivery & free carpentry assembly in Rajamahendravaram region.',
      installationAvailable: true,
    };
  }

  // Andhra Pradesh & Telangana (50xxxx - 53xxxx)
  const prefix2 = Number(pinCode.slice(0, 2));
  if (prefix2 >= 50 && prefix2 <= 53) {
    return {
      serviceable: true,
      pinCode,
      zone: 'ANDHRA_TELANGANA',
      estimatedDays: '4 - 7 business days',
      deliveryChargeNote: 'Regional insured furniture freight across Andhra Pradesh & Telangana.',
      installationAvailable: true,
    };
  }

  // Pan-India
  return {
    serviceable: true,
    pinCode,
    zone: 'PAN_INDIA',
    estimatedDays: '7 - 12 business days',
    deliveryChargeNote: 'Insured pan-India surface transport with protective crating.',
    installationAvailable: false,
  };
}
