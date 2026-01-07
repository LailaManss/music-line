import React from 'react';

interface DropZoneProps {
  onClick: () => void;
  onDrop?: (e: React.DragEvent<HTMLDivElement>) => void;
  onDragHover?: () => void;
  onDragLeave?: () => void;
}

const DropZone: React.FC<DropZoneProps> = ({ onClick, onDrop, onDragHover, onDragLeave }) => {
  const [dragOver, setDragOver] = React.useState(false);

  return (
    <div
      onClick={onClick}
      onDragOver={(e) => {
        e.preventDefault();
        setDragOver(true);
        onDragHover && onDragHover();
      }}
      onDragLeave={() => {
        setDragOver(false);
        onDragLeave && onDragLeave();
      }}
      onDrop={(e) => {
        e.preventDefault();
        setDragOver(false);
        onDrop && onDrop(e);
        onDragLeave && onDragLeave();
      }}
      style={{
        width: 22,
        height: 140,
        background: dragOver ? '#aaf' : '#ddd',
        cursor: 'pointer',
        transition: 'background 0.15s',
      }}
      title="Place card here"
    />
  );
};

export default DropZone;
