export type SceneProps = {
  /** Frames this scene starts before its nominal start (cross-fade overlap). Local story time = frame - lead. */
  lead: number;
};
