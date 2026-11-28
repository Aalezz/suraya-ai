/* Minimal runtime: runs the page's Component class (state + renderVals) on Vue 3. */
class DCLogic {
  constructor(props) { this.props = props || {}; this.state = {}; }
  setState(patch) {
    const next = typeof patch === 'function' ? patch(this.state, this.props) : patch;
    this.state = Object.assign({}, this.state, next);
    if (this.__update) this.__update();
  }
  forceUpdate() { if (this.__update) this.__update(); }
}
function mountDC(Component, template) {
  const inst = new Component({});
  const app = Vue.createApp({
    template,
    setup() {
      const vals = Vue.reactive(inst.renderVals());
      inst.__update = () => Object.assign(vals, inst.renderVals());
      Vue.onMounted(() => { if (inst.componentDidMount) inst.componentDidMount(); });
      Vue.onBeforeUnmount(() => { if (inst.componentWillUnmount) inst.componentWillUnmount(); });
      return vals;
    }
  });
  app.mount('#app');
}
