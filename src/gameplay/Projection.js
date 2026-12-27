// Orthographic screen-right coordinate and heading on the same axis.
// Two perpendicular observations recover both the site and heading.
const dx = [0, -1, 0, 1],
  dz = [1, 0, -1, 0]
export function matches(goal, pose, view) {
  if (!pose || goal.id !== pose.id) return false
  return view === 0
    ? goal.x === pose.x && dx[goal.d] === dx[pose.d]
    : goal.z === pose.z && dz[goal.d] === dz[pose.d]
}
