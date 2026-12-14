const test = require('node:test');
const assert = require('node:assert/strict');
const { withoutGhosts, hookJsx } = require('../hide-ghosts.js');

const getData = (model) => ({ id: model.id, x: model.cost, y: model.score, muted: model.backdrop === true });
const model = (id, extra) => ({ id, cost: 1, score: 50, ...extra });

test('drops faded backdrop models and keeps selected ones in order', () => {
  const props = {
    items: [model('opus'), model('grok', { backdrop: true }), model('astra')],
    getData,
    paretoAutoAddedIds: new Set(),
  };
  assert.deepEqual(withoutGhosts(props).items.map((m) => m.id), ['opus', 'astra']);
});

test('drops unselected models the site adds back for the Pareto line', () => {
  const props = { items: [model('opus'), model('ember')], getData, paretoAutoAddedIds: new Set(['ember']) };
  assert.deepEqual(withoutGhosts(props).items.map((m) => m.id), ['opus']);
});

test('still drops backdrop models when nothing was added for the Pareto line', () => {
  const props = { items: [model('opus'), model('grok', { backdrop: true })], getData, paretoAutoAddedIds: undefined };
  assert.deepEqual(withoutGhosts(props).items.map((m) => m.id), ['opus']);
});

test('keeps every other chart prop and does not mutate the original', () => {
  const items = [model('opus'), model('grok', { backdrop: true })];
  const props = { items, getData, paretoAutoAddedIds: new Set(), xScale: 'log', pointRadius: 4.5 };
  const result = withoutGhosts(props);
  assert.equal(result.xScale, 'log');
  assert.equal(result.pointRadius, 4.5);
  assert.equal(result.getData, getData);
  assert.equal(props.items, items);
  assert.equal(items.length, 2);
});

test('returns the same props object when there is nothing to hide', () => {
  const chart = { items: [model('opus')], getData, paretoAutoAddedIds: new Set() };
  assert.equal(withoutGhosts(chart), chart);
});

test('leaves everything that is not a scatter chart alone', () => {
  const barChart = { items: [model('grok', { backdrop: true })], getData };
  const video = { muted: true, src: 'x.mp4' };
  for (const props of [barChart, video, {}, null, undefined]) assert.equal(withoutGhosts(props), props);
});

test('shows the chart unfiltered if the site changes shape and getData throws', () => {
  const props = {
    items: [model('opus')],
    getData: () => { throw new Error('changed'); },
    paretoAutoAddedIds: new Set(),
  };
  assert.equal(withoutGhosts(props), props);
});

test('hookJsx filters chart props on their way into React', () => {
  const proto = {};
  hookJsx(proto);
  const runtime = Object.create(proto);
  runtime.jsx = (type, props, key) => ({ type, props, key });

  const items = [model('opus'), model('grok', { backdrop: true })];
  const element = runtime.jsx('Chart', { items, getData, paretoAutoAddedIds: new Set() }, 'k');
  assert.equal(element.type, 'Chart');
  assert.equal(element.key, 'k');
  assert.deepEqual(element.props.items.map((m) => m.id), ['opus']);
});

test('hookJsx leaves non-function jsx properties alone and is not enumerable', () => {
  const proto = {};
  hookJsx(proto);
  const languages = Object.create(proto);
  assert.equal(languages.jsx, undefined);
  const grammar = { tag: /x/ };
  languages.jsx = grammar;
  assert.equal(languages.jsx, grammar);
  assert.deepEqual(Object.keys(languages), ['jsx']);
  const seen = [];
  for (const key in Object.create(proto)) seen.push(key);
  assert.deepEqual(seen, []);
});
