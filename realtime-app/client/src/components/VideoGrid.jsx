import VideoTile from './VideoTile';

export default function VideoGrid({ localStream, remoteStreams, userName }) {
  const remoteEntries = Object.entries(remoteStreams);
  const tileCount = remoteEntries.length + 1;
  const columns = tileCount <= 1 ? 1 : tileCount <= 4 ? 2 : 3;

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: `repeat(${columns}, 1fr)`,
        gap: 8,
        width: '100%',
        height: '70vh'
      }}
    >
      <VideoTile stream={localStream} label={`${userName} (you)`} muted />
      {remoteEntries.map(([socketId, stream]) => (
        <VideoTile key={socketId} stream={stream} label="Participant" />
      ))}
    </div>
  );
}
