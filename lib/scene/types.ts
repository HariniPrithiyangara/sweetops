export type ZoneType =
  | "table"
  | "counter"
  | "queue-line"
  | "kitchen-station"
  | "cold-room"
  | "rack"
  | "door"
  | "display-case";

export type ZoneStatus =
  | "available"
  | "occupied"
  | "order_ready"
  | "needs_bill"
  | "cleaning"
  | "out_of_service";

export interface SceneZone {
  id: string;
  type: ZoneType;
  label: string;
  shortLabel?: string;
  x: number; // grid units
  y: number; // grid units
  width: number; // grid units
  height: number; // grid units
  height3d: number; // meters / 3D extrusion height
  rotation?: number; // degrees
  capacity?: number;
  entityId: string;
}

export interface SceneArea {
  id: string;
  name: string;
  gridWidth: number;
  gridHeight: number;
  zones: SceneZone[];
}
