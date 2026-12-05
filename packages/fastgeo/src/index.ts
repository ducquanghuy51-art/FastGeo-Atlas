export {
  VERSION,
  VERSION_DATE,
  requireVersion,
  configureGlobal,
  getGlobalSetup,
} from './core/config.js';
export { FastGeoContext, createContext, defaultContext } from './core/context.js';
export {
  // 2a: 10 Core Entity Constructors
  createPoint,
  createLine,
  createCircle,
  createArc,
  createSector,
  createTriangle,
  createVector,
  createConic,
  createPlane,
  createSphere,
  // 2b: 10 Derived & Olympic Geometry Constructors
  createMidpoint,
  createDivideSegment,
  createAngleBisector,
  createPerpendicularLine,
  createRealizedTriangle,
  createPointCoordinates,
  createTriangleCenter,
  createSpecialCircle,
  createTheoremLine,
  createConjugatePoint,
  projectPointOnLine,
  fromBarycentric,
  // 2c: 6 Geometric Transformations
  transformGeo,
  translate,
  rotate,
  reflect,
  homothety,
  invert,
  // 6: Entity Formatter
  formatGeo,
} from './core/entities.js';
export {
  // 3a: 10 Measurement, Evaluation & Inspection Functions
  computeDistance,
  computeAngle,
  computeArea,
  computePolygonArea,
  computePower,
  computeTangentLength,
  evalExpr,
  getValue,
  getTypeOf,
  toBarycentric,
  computeTriangleSides,
  computePointToSegmentDistance,
  isPointOnSegment,
  // 3b: 7 Advanced Algorithms & Solvers
  computeBitangents,
  computeLocusSamples,
  computeRadicalAxis,
  computeRadicalCenter,
  computeSweep,
  solveGeo,
  solveOptimization,
  // 3c: 11 Predicates & Theorem Assertions
  isCollinear,
  isConcurrent,
  isConcyclic,
  isDefined,
  isInside,
  isParallel,
  isPerpendicular,
  isTangent,
  isType,
  checkValue,
  assertRelation,
} from './compute/index.js';
export {
  buildScene,
  createSceneBuilder,
  createFigure,
  createProjector3D,
  project3D,
  shapeLayer,
  markLayer,
  labelLayer,
} from './ir/index.js';
export { buildLegend, renderLegend } from './serialization/index.js';
export type * from './types/index.js';
