export function getRtcConfig() {
  const iceServers = [
    { urls: 'stun:stun.l.google.com:19302' }
  ];

  if (process.env.REACT_APP_TURN_URL) {
    iceServers.push({
      urls: process.env.REACT_APP_TURN_URL,
      username: process.env.REACT_APP_TURN_USERNAME,
      credential: process.env.REACT_APP_TURN_CREDENTIAL
    });
  }

  return { iceServers };
}
