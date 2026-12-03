export class SceneManager {
  constructor({ app, scenes }) {
    this.app = app;
    this.scenes = scenes;
    this.currentIndex = -1;
    this.currentCleanup = null;
    this.transitionId = 0;
  }

  async start(index = 0) {
    await this.goTo(index);
  }

  async goTo(index) {
    this.stopCurrent();
    const transitionId = ++this.transitionId;
    this.currentIndex = index;
    const scene = this.scenes[index];
    if (!scene) return false;
    const cleanup = await scene({
      app: this.app,
      manager: this,
      isCurrent: () => transitionId === this.transitionId,
    });

    if (transitionId !== this.transitionId) {
      if (typeof cleanup === 'function') cleanup();
      return false;
    }

    this.currentCleanup = cleanup;
    return true;
  }

  next() {
    return this.goTo(this.currentIndex + 1);
  }

  stopCurrent() {
    this.transitionId += 1;
    if (typeof this.currentCleanup === 'function') this.currentCleanup();
    this.currentCleanup = null;
  }
}
