export default class Vertex {
  value: number;
  adjacentVertices: Set<Vertex>;

  constructor(value: number) {
    this.value = value;
    this.adjacentVertices = new Set<Vertex>();
  }

  addAdjacentVertex(vertex: Vertex) {
    if (this.adjacentVertices.has(vertex)) return;

    this.adjacentVertices.add(vertex);
    vertex.addAdjacentVertex(this);
  }

  removeAdjacentVertex(vertex: Vertex) {
    if (!this.adjacentVertices.has(vertex)) return;

    this.adjacentVertices.delete(vertex);
    vertex.removeAdjacentVertex(this);
  }
}
