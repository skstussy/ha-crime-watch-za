(()=>{ const L={},exports=L,module={exports:L}; let simpleheat;
/* @preserve
 * Leaflet 1.9.4, a JS library for interactive maps. https://leafletjs.com
 * (c) 2010-2023 Vladimir Agafonkin, (c) 2010-2011 CloudMade
 */

(function (global, factory) {
  typeof exports === 'object' && typeof module !== 'undefined' ? factory(exports) :
  typeof define === 'function' && define.amd ? define(['exports'], factory) :
  (global = typeof globalThis !== 'undefined' ? globalThis : global || self, factory(global.leaflet = {}));
})(this, (function (exports) { 'use strict';

  var version = "1.9.4";

  /*
   * @namespace Util
   *
   * Various utility functions, used by Leaflet internally.
   */

  // @function extend(dest: Object, src?: Object): Object
  // Merges the properties of the `src` object (or multiple objects) into `dest` object and returns the latter. Has an `L.extend` shortcut.
  function extend(dest) {
  	var i, j, len, src;

  	for (j = 1, len = arguments.length; j < len; j++) {
  		src = arguments[j];
  		for (i in src) {
  			dest[i] = src[i];
  		}
  	}
  	return dest;
  }

  // @function create(proto: Object, properties?: Object): Object
  // Compatibility polyfill for [Object.create](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Object/create)
  var create$2 = Object.create || (function () {
  	function F() {}
  	return function (proto) {
  		F.prototype = proto;
  		return new F();
  	};
  })();

  // @function bind(fn: Function, …): Function
  // Returns a new function bound to the arguments passed, like [Function.prototype.bind](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Function/bind).
  // Has a `L.bind()` shortcut.
  function bind(fn, obj) {
  	var slice = Array.prototype.slice;

  	if (fn.bind) {
  		return fn.bind.apply(fn, slice.call(arguments, 1));
  	}

  	var args = slice.call(arguments, 2);

  	return function () {
  		return fn.apply(obj, args.length ? args.concat(slice.call(arguments)) : arguments);
  	};
  }

  // @property lastId: Number
  // Last unique ID used by [`stamp()`](#util-stamp)
  var lastId = 0;

  // @function stamp(obj: Object): Number
  // Returns the unique ID of an object, assigning it one if it doesn't have it.
  function stamp(obj) {
  	if (!('_leaflet_id' in obj)) {
  		obj['_leaflet_id'] = ++lastId;
  	}
  	return obj._leaflet_id;
  }

  // @function throttle(fn: Function, time: Number, context: Object): Function
  // Returns a function which executes function `fn` with the given scope `context`
  // (so that the `this` keyword refers to `context` inside `fn`'s code). The function
  // `fn` will be called no more than one time per given amount of `time`. The arguments
  // received by the bound function will be any arguments passed when binding the
  // function, followed by any arguments passed when invoking the bound function.
  // Has an `L.throttle` shortcut.
  function throttle(fn, time, context) {
  	var lock, args, wrapperFn, later;

  	later = function () {
  		// reset lock and call if queued
  		lock = false;
  		if (args) {
  			wrapperFn.apply(context, args);
  			args = false;
  		}
  	};

  	wrapperFn = function () {
  		if (lock) {
  			// called too soon, queue to call later
  			args = arguments;

  		} else {
  			// call and lock until later
  			fn.apply(context, arguments);
  			setTimeout(later, time);
  			lock = true;
  		}
  	};

  	return wrapperFn;
  }

  // @function wrapNum(num: Number, range: Number[], includeMax?: Boolean): Number
  // Returns the number `num` modulo `range` in such a way so it lies within
  // `range[0]` and `range[1]`. The returned value will be always smaller than
  // `range[1]` unless `includeMax` is set to `true`.
  function wrapNum(x, range, includeMax) {
  	var max = range[1],
  	    min = range[0],
  	    d = max - min;
  	return x === max && includeMax ? x : ((x - min) % d + d) % d + min;
  }

  // @function falseFn(): Function
  // Returns a function which always returns `false`.
  function falseFn() { return false; }

  // @function formatNum(num: Number, precision?: Number|false): Number
  // Returns the number `num` rounded with specified `precision`.
  // The default `precision` value is 6 decimal places.
  // `false` can be passed to skip any processing (can be useful to avoid round-off errors).
  function formatNum(num, precision) {
  	if (precision === false) { return num; }
  	var pow = Math.pow(10, precision === undefined ? 6 : precision);
  	return Math.round(num * pow) / pow;
  }

  // @function trim(str: String): String
  // Compatibility polyfill for [String.prototype.trim](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/String/Trim)
  function trim(str) {
  	return str.trim ? str.trim() : str.replace(/^\s+|\s+$/g, '');
  }

  // @function splitWords(str: String): String[]
  // Trims and splits the string on whitespace and returns the array of parts.
  function splitWords(str) {
  	return trim(str).split(/\s+/);
  }

  // @function setOptions(obj: Object, options: Object): Object
  // Merges the given properties to the `options` of the `obj` object, returning the resulting options. See `Class options`. Has an `L.setOptions` shortcut.
  function setOptions(obj, options) {
  	if (!Object.prototype.hasOwnProperty.call(obj, 'options')) {
  		obj.options = obj.options ? create$2(obj.options) : {};
  	}
  	for (var i in options) {
  		obj.options[i] = options[i];
  	}
  	return obj.options;
  }

  // @function getParamString(obj: Object, existingUrl?: String, uppercase?: Boolean): String
  // Converts an object into a parameter URL string, e.g. `{a: "foo", b: "bar"}`
  // translates to `'?a=foo&b=bar'`. If `existingUrl` is set, the parameters will
  // be appended at the end. If `uppercase` is `true`, the parameter names will
  // be uppercased (e.g. `'?A=foo&B=bar'`)
  function getParamString(obj, existingUrl, uppercase) {
  	var params = [];
  	for (var i in obj) {
  		params.push(encodeURIComponent(uppercase ? i.toUpperCase() : i) + '=' + encodeURIComponent(obj[i]));
  	}
  	return ((!existingUrl || existingUrl.indexOf('?') === -1) ? '?' : '&') + params.join('&');
  }

  var templateRe = /\{ *([\w_ -]+) *\}/g;

  // @function template(str: String, data: Object): String
  // Simple templating facility, accepts a template string of the form `'Hello {a}, {b}'`
  // and a data object like `{a: 'foo', b: 'bar'}`, returns evaluated string
  // `('Hello foo, bar')`. You can also specify functions instead of strings for
  // data values — they will be evaluated passing `data` as an argument.
  function template(str, data) {
  	return str.replace(templateRe, function (str, key) {
  		var value = data[key];

  		if (value === undefined) {
  			throw new Error('No value provided for variable ' + str);

  		} else if (typeof value === 'function') {
  			value = value(data);
  		}
  		return value;
  	});
  }

  // @function isArray(obj): Boolean
  // Compatibility polyfill for [Array.isArray](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Array/isArray)
  var isArray = Array.isArray || function (obj) {
  	return (Object.prototype.toString.call(obj) === '[object Array]');
  };

  // @function indexOf(array: Array, el: Object): Number
  // Compatibility polyfill for [Array.prototype.indexOf](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Array/indexOf)
  function indexOf(array, el) {
  	for (var i = 0; i < array.length; i++) {
  		if (array[i] === el) { return i; }
  	}
  	return -1;
  }

  // @property emptyImageUrl: String
  // Data URI string containing a base64-encoded empty GIF image.
  // Used as a hack to free memory from unused images on WebKit-powered
  // mobile devices (by setting image `src` to this string).
  var emptyImageUrl = 'data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=';

  // inspired by https://paulirish.com/2011/requestanimationframe-for-smart-animating/

  function getPrefixed(name) {
  	return window['webkit' + name] || window['moz' + name] || window['ms' + name];
  }

  var lastTime = 0;

  // fallback for IE 7-8
  function timeoutDefer(fn) {
  	var time = +new Date(),
  	    timeToCall = Math.max(0, 16 - (time - lastTime));

  	lastTime = time + timeToCall;
  	return window.setTimeout(fn, timeToCall);
  }

  var requestFn = window.requestAnimationFrame || getPrefixed('RequestAnimationFrame') || timeoutDefer;
  var cancelFn = window.cancelAnimationFrame || getPrefixed('CancelAnimationFrame') ||
  		getPrefixed('CancelRequestAnimationFrame') || function (id) { window.clearTimeout(id); };

  // @function requestAnimFrame(fn: Function, context?: Object, immediate?: Boolean): Number
  // Schedules `fn` to be executed when the browser repaints. `fn` is bound to
  // `context` if given. When `immediate` is set, `fn` is called immediately if
  // the browser doesn't have native support for
  // [`window.requestAnimationFrame`](https://developer.mozilla.org/docs/Web/API/window/requestAnimationFrame),
  // otherwise it's delayed. Returns a request ID that can be used to cancel the request.
  function requestAnimFrame(fn, context, immediate) {
  	if (immediate && requestFn === timeoutDefer) {
  		fn.call(context);
  	} else {
  		return requestFn.call(window, bind(fn, context));
  	}
  }

  // @function cancelAnimFrame(id: Number): undefined
  // Cancels a previous `requestAnimFrame`. See also [window.cancelAnimationFrame](https://developer.mozilla.org/docs/Web/API/window/cancelAnimationFrame).
  function cancelAnimFrame(id) {
  	if (id) {
  		cancelFn.call(window, id);
  	}
  }

  var Util = {
    __proto__: null,
    extend: extend,
    create: create$2,
    bind: bind,
    get lastId () { return lastId; },
    stamp: stamp,
    throttle: throttle,
    wrapNum: wrapNum,
    falseFn: falseFn,
    formatNum: formatNum,
    trim: trim,
    splitWords: splitWords,
    setOptions: setOptions,
    getParamString: getParamString,
    template: template,
    isArray: isArray,
    indexOf: indexOf,
    emptyImageUrl: emptyImageUrl,
    requestFn: requestFn,
    cancelFn: cancelFn,
    requestAnimFrame: requestAnimFrame,
    cancelAnimFrame: cancelAnimFrame
  };

  // @class Class
  // @aka L.Class

  // @section
  // @uninheritable

  // Thanks to John Resig and Dean Edwards for inspiration!

  function Class() {}

  Class.extend = function (props) {

  	// @function extend(props: Object): Function
  	// [Extends the current class](#class-inheritance) given the properties to be included.
  	// Returns a Javascript function that is a class constructor (to be called with `new`).
  	var NewClass = function () {

  		setOptions(this);

  		// call the constructor
  		if (this.initialize) {
  			this.initialize.apply(this, arguments);
  		}

  		// call all constructor hooks
  		this.callInitHooks();
  	};

  	var parentProto = NewClass.__super__ = this.prototype;

  	var proto = create$2(parentProto);
  	proto.constructor = NewClass;

  	NewClass.prototype = proto;

  	// inherit parent's statics
  	for (var i in this) {
  		if (Object.prototype.hasOwnProperty.call(this, i) && i !== 'prototype' && i !== '__super__') {
  			NewClass[i] = this[i];
  		}
  	}

  	// mix static properties into the class
  	if (props.statics) {
  		extend(NewClass, props.statics);
  	}

  	// mix includes into the prototype
  	if (props.includes) {
  		checkDeprecatedMixinEvents(props.includes);
  		extend.apply(null, [proto].concat(props.includes));
  	}

  	// mix given properties into the prototype
  	extend(proto, props);
  	delete proto.statics;
  	delete proto.includes;

  	// merge options
  	if (proto.options) {
  		proto.options = parentProto.options ? create$2(parentProto.options) : {};
  		extend(proto.options, props.options);
  	}

  	proto._initHooks = [];

  	// add method for calling all hooks
  	proto.callInitHooks = function () {

  		if (this._initHooksCalled) { return; }

  		if (parentProto.callInitHooks) {
  			parentProto.callInitHooks.call(this);
  		}

  		this._initHooksCalled = true;

  		for (var i = 0, len = proto._initHooks.length; i < len; i++) {
  			proto._initHooks[i].call(this);
  		}
  	};

  	return NewClass;
  };


  // @function include(properties: Object): this
  // [Includes a mixin](#class-includes) into the current class.
  Class.include = function (props) {
  	var parentOptions = this.prototype.options;
  	extend(this.prototype, props);
  	if (props.options) {
  		this.prototype.options = parentOptions;
  		this.mergeOptions(props.options);
  	}
  	return this;
  };

  // @function mergeOptions(options: Object): this
  // [Merges `options`](#class-options) into the defaults of the class.
  Class.mergeOptions = function (options) {
  	extend(this.prototype.options, options);
  	return this;
  };

  // @function addInitHook(fn: Function): this
  // Adds a [constructor hook](#class-constructor-hooks) to the class.
  Class.addInitHook = function (fn) { // (Function) || (String, args...)
  	var args = Array.prototype.slice.call(arguments, 1);

  	var init = typeof fn === 'function' ? fn : function () {
  		this[fn].apply(this, args);
  	};

  	this.prototype._initHooks = this.prototype._initHooks || [];
  	this.prototype._initHooks.push(init);
  	return this;
  };

  function checkDeprecatedMixinEvents(includes) {
  	/* global L: true */
  	if (typeof L === 'undefined' || !L || !L.Mixin) { return; }

  	includes = isArray(includes) ? includes : [includes];

  	for (var i = 0; i < includes.length; i++) {
  		if (includes[i] === L.Mixin.Events) {
  			console.warn('Deprecated include of L.Mixin.Events: ' +
  				'this property will be removed in future releases, ' +
  				'please inherit from L.Evented instead.', new Error().stack);
  		}
  	}
  }

  /*
   * @class Evented
   * @aka L.Evented
   * @inherits Class
   *
   * A set of methods shared between event-powered classes (like `Map` and `Marker`). Generally, events allow you to execute some function when something happens with an object (e.g. the user clicks on the map, causing the map to fire `'click'` event).
   *
   * @example
   *
   * ```js
   * map.on('click', function(e) {
   * 	alert(e.latlng);
   * } );
   * ```
   *
   * Leaflet deals with event listeners by reference, so if you want to add a listener and then remove it, define it as a function:
   *
   * ```js
   * function onClick(e) { ... }
   *
   * map.on('click', onClick);
   * map.off('click', onClick);
   * ```
   */

  var Events = {
  	/* @method on(type: String, fn: Function, context?: Object): this
  	 * Adds a listener function (`fn`) to a particular event type of the object. You can optionally specify the context of the listener (object the this keyword will point to). You can also pass several space-separated types (e.g. `'click dblclick'`).
  	 *
  	 * @alternative
  	 * @method on(eventMap: Object): this
  	 * Adds a set of type/listener pairs, e.g. `{click: onClick, mousemove: onMouseMove}`
  	 */
  	on: function (types, fn, context) {

  		// types can be a map of types/handlers
  		if (typeof types === 'object') {
  			for (var type in types) {
  				// we don't process space-separated events here for performance;
  				// it's a hot path since Layer uses the on(obj) syntax
  				this._on(type, types[type], fn);
  			}

  		} else {
  			// types can be a string of space-separated words
  			types = splitWords(types);

  			for (var i = 0, len = types.length; i < len; i++) {
  				this._on(types[i], fn, context);
  			}
  		}

  		return this;
  	},

  	/* @method off(type: String, fn?: Function, context?: Object): this
  	 * Removes a previously added listener function. If no function is specified, it will remove all the listeners of that particular event from the object. Note that if you passed a custom context to `on`, you must pass the same context to `off` in order to remove the listener.
  	 *
  	 * @alternative
  	 * @method off(eventMap: Object): this
  	 * Removes a set of type/listener pairs.
  	 *
  	 * @alternative
  	 * @method off: this
  	 * Removes all listeners to all events on the object. This includes implicitly attached events.
  	 */
  	off: function (types, fn, context) {

  		if (!arguments.length) {
  			// clear all listeners if called without arguments
  			delete this._events;

  		} else if (typeof types === 'object') {
  			for (var type in types) {
  				this._off(type, types[type], fn);
  			}

  		} else {
  			types = splitWords(types);

  			var removeAll = arguments.length === 1;
  			for (var i = 0, len = types.length; i < len; i++) {
  				if (removeAll) {
  					this._off(types[i]);
  				} else {
  					this._off(types[i], fn, context);
  				}
  			}
  		}

  		return this;
  	},

  	// attach listener (without syntactic sugar now)
  	_on: function (type, fn, context, _once) {
  		if (typeof fn !== 'function') {
  			console.warn('wrong listener type: ' + typeof fn);
  			return;
  		}

  		// check if fn already there
  		if (this._listens(type, fn, context) !== false) {
  			return;
  		}

  		if (context === this) {
  			// Less memory footprint.
  			context = undefined;
  		}

  		var newListener = {fn: fn, ctx: context};
  		if (_once) {
  			newListener.once = true;
  		}

  		this._events = this._events || {};
  		this._events[type] = this._events[type] || [];
  		this._events[type].push(newListener);
  	},

  	_off: function (type, fn, context) {
  		var listeners,
  		    i,
  		    len;

  		if (!this._events) {
  			return;
  		}

  		listeners = this._events[type];
  		if (!listeners) {
  			return;
  		}

  		if (arguments.length === 1) { // remove all
  			if (this._firingCount) {
  				// Set all removed listeners to noop
  				// so they are not called if remove happens in fire
  				for (i = 0, len = listeners.length; i < len; i++) {
  					listeners[i].fn = falseFn;
  				}
  			}
  			// clear all listeners for a type if function isn't specified
  			delete this._events[type];
  			return;
  		}

  		if (typeof fn !== 'function') {
  			console.warn('wrong listener type: ' + typeof fn);
  			return;
  		}

  		// find fn and remove it
  		var index = this._listens(type, fn, context);
  		if (index !== false) {
  			var listener = listeners[index];
  			if (this._firingCount) {
  				// set the removed listener to noop so that's not called if remove happens in fire
  				listener.fn = falseFn;

  				/* copy array in case events are being fired */
  				this._events[type] = listeners = listeners.slice();
  			}
  			listeners.splice(index, 1);
  		}
  	},

  	// @method fire(type: String, data?: Object, propagate?: Boolean): this
  	// Fires an event of the specified type. You can optionally provide a data
  	// object — the first argument of the listener function will contain its
  	// properties. The event can optionally be propagated to event parents.
  	fire: function (type, data, propagate) {
  		if (!this.listens(type, propagate)) { return this; }

  		var event = extend({}, data, {
  			type: type,
  			target: this,
  			sourceTarget: data && data.sourceTarget || this
  		});

  		if (this._events) {
  			var listeners = this._events[type];
  			if (listeners) {
  				this._firingCount = (this._firingCount + 1) || 1;
  				for (var i = 0, len = listeners.length; i < len; i++) {
  					var l = listeners[i];
  					// off overwrites l.fn, so we need to copy fn to a var
  					var fn = l.fn;
  					if (l.once) {
  						this.off(type, fn, l.ctx);
  					}
  					fn.call(l.ctx || this, event);
  				}

  				this._firingCount--;
  			}
  		}

  		if (propagate) {
  			// propagate the event to parents (set with addEventParent)
  			this._propagateEvent(event);
  		}

  		return this;
  	},

  	// @method listens(type: String, propagate?: Boolean): Boolean
  	// @method listens(type: String, fn: Function, context?: Object, propagate?: Boolean): Boolean
  	// Returns `true` if a particular event type has any listeners attached to it.
  	// The verification can optionally be propagated, it will return `true` if parents have the listener attached to it.
  	listens: function (type, fn, context, propagate) {
  		if (typeof type !== 'string') {
  			console.warn('"string" type argument expected');
  		}

  		// we don't overwrite the input `fn` value, because we need to use it for propagation
  		var _fn = fn;
  		if (typeof fn !== 'function') {
  			propagate = !!fn;
  			_fn = undefined;
  			context = undefined;
  		}

  		var listeners = this._events && this._events[type];
  		if (listeners && listeners.length) {
  			if (this._listens(type, _fn, context) !== false) {
  				return true;
  			}
  		}

  		if (propagate) {
  			// also check parents for listeners if event propagates
  			for (var id in this._eventParents) {
  				if (this._eventParents[id].listens(type, fn, context, propagate)) { return true; }
  			}
  		}
  		return false;
  	},

  	// returns the index (number) or false
  	_listens: function (type, fn, context) {
  		if (!this._events) {
  			return false;
  		}

  		var listeners = this._events[type] || [];
  		if (!fn) {
  			return !!listeners.length;
  		}

  		if (context === this) {
  			// Less memory footprint.
  			context = undefined;
  		}

  		for (var i = 0, len = listeners.length; i < len; i++) {
  			if (listeners[i].fn === fn && listeners[i].ctx === context) {
  				return i;
  			}
  		}
  		return false;

  	},

  	// @method once(…): this
  	// Behaves as [`on(…)`](#evented-on), except the listener will only get fired once and then removed.
  	once: function (types, fn, context) {

  		// types can be a map of types/handlers
  		if (typeof types === 'object') {
  			for (var type in types) {
  				// we don't process space-separated events here for performance;
  				// it's a hot path since Layer uses the on(obj) syntax
  				this._on(type, types[type], fn, true);
  			}

  		} else {
  			// types can be a string of space-separated words
  			types = splitWords(types);

  			for (var i = 0, len = types.length; i < len; i++) {
  				this._on(types[i], fn, context, true);
  			}
  		}

  		return this;
  	},

  	// @method addEventParent(obj: Evented): this
  	// Adds an event parent - an `Evented` that will receive propagated events
  	addEventParent: function (obj) {
  		this._eventParents = this._eventParents || {};
  		this._eventParents[stamp(obj)] = obj;
  		return this;
  	},

  	// @method removeEventParent(obj: Evented): this
  	// Removes an event parent, so it will stop receiving propagated events
  	removeEventParent: function (obj) {
  		if (this._eventParents) {
  			delete this._eventParents[stamp(obj)];
  		}
  		return this;
  	},

  	_propagateEvent: function (e) {
  		for (var id in this._eventParents) {
  			this._eventParents[id].fire(e.type, extend({
  				layer: e.target,
  				propagatedFrom: e.target
  			}, e), true);
  		}
  	}
  };

  // aliases; we should ditch those eventually

  // @method addEventListener(…): this
  // Alias to [`on(…)`](#evented-on)
  Events.addEventListener = Events.on;

  // @method removeEventListener(…): this
  // Alias to [`off(…)`](#evented-off)

  // @method clearAllEventListeners(…): this
  // Alias to [`off()`](#evented-off)
  Events.removeEventListener = Events.clearAllEventListeners = Events.off;

  // @method addOneTimeEventListener(…): this
  // Alias to [`once(…)`](#evented-once)
  Events.addOneTimeEventListener = Events.once;

  // @method fireEvent(…): this
  // Alias to [`fire(…)`](#evented-fire)
  Events.fireEvent = Events.fire;

  // @method hasEventListeners(…): Boolean
  // Alias to [`listens(…)`](#evented-listens)
  Events.hasEventListeners = Events.listens;

  var Evented = Class.extend(Events);

  /*
   * @class Point
   * @aka L.Point
   *
   * Represents a point with `x` and `y` coordinates in pixels.
   *
   * @example
   *
   * ```js
   * var point = L.point(200, 300);
   * ```
   *
   * All Leaflet methods and options that accept `Point` objects also accept them in a simple Array form (unless noted otherwise), so these lines are equivalent:
   *
   * ```js
   * map.panBy([200, 300]);
   * map.panBy(L.point(200, 300));
   * ```
   *
   * Note that `Point` does not inherit from Leaflet's `Class` object,
   * which means new classes can't inherit from it, and new methods
   * can't be added to it with the `include` function.
   */

  function Point(x, y, round) {
  	// @property x: Number; The `x` coordinate of the point
  	this.x = (round ? Math.round(x) : x);
  	// @property y: Number; The `y` coordinate of the point
  	this.y = (round ? Math.round(y) : y);
  }

  var trunc = Math.trunc || function (v) {
  	return v > 0 ? Math.floor(v) : Math.ceil(v);
  };

  Point.prototype = {

  	// @method clone(): Point
  	// Returns a copy of the current point.
  	clone: function () {
  		return new Point(this.x, this.y);
  	},

  	// @method add(otherPoint: Point): Point
  	// Returns the result of addition of the current and the given points.
  	add: function (point) {
  		// non-destructive, returns a new point
  		return this.clone()._add(toPoint(point));
  	},

  	_add: function (point) {
  		// destructive, used directly for performance in situations where it's safe to modify existing point
  		this.x += point.x;
  		this.y += point.y;
  		return this;
  	},

  	// @method subtract(otherPoint: Point): Point
  	// Returns the result of subtraction of the given point from the current.
  	subtract: function (point) {
  		return this.clone()._subtract(toPoint(point));
  	},

  	_subtract: function (point) {
  		this.x -= point.x;
  		this.y -= point.y;
  		return this;
  	},

  	// @method divideBy(num: Number): Point
  	// Returns the result of division of the current point by the given number.
  	divideBy: function (num) {
  		return this.clone()._divideBy(num);
  	},

  	_divideBy: function (num) {
  		this.x /= num;
  		this.y /= num;
  		return this;
  	},

  	// @method multiplyBy(num: Number): Point
  	// Returns the result of multiplication of the current point by the given number.
  	multiplyBy: function (num) {
  		return this.clone()._multiplyBy(num);
  	},

  	_multiplyBy: function (num) {
  		this.x *= num;
  		this.y *= num;
  		return this;
  	},

  	// @method scaleBy(scale: Point): Point
  	// Multiply each coordinate of the current point by each coordinate of
  	// `scale`. In linear algebra terms, multiply the point by the
  	// [scaling matrix](https://en.wikipedia.org/wiki/Scaling_%28geometry%29#Matrix_representation)
  	// defined by `scale`.
  	scaleBy: function (point) {
  		return new Point(this.x * point.x, this.y * point.y);
  	},

  	// @method unscaleBy(scale: Point): Point
  	// Inverse of `scaleBy`. Divide each coordinate of the current point by
  	// each coordinate of `scale`.
  	unscaleBy: function (point) {
  		return new Point(this.x / point.x, this.y / point.y);
  	},

  	// @method round(): Point
  	// Returns a copy of the current point with rounded coordinates.
  	round: function () {
  		return this.clone()._round();
  	},

  	_round: function () {
  		this.x = Math.round(this.x);
  		this.y = Math.round(this.y);
  		return this;
  	},

  	// @method floor(): Point
  	// Returns a copy of the current point with floored coordinates (rounded down).
  	floor: function () {
  		return this.clone()._floor();
  	},

  	_floor: function () {
  		this.x = Math.floor(this.x);
  		this.y = Math.floor(this.y);
  		return this;
  	},

  	// @method ceil(): Point
  	// Returns a copy of the current point with ceiled coordinates (rounded up).
  	ceil: function () {
  		return this.clone()._ceil();
  	},

  	_ceil: function () {
  		this.x = Math.ceil(this.x);
  		this.y = Math.ceil(this.y);
  		return this;
  	},

  	// @method trunc(): Point
  	// Returns a copy of the current point with truncated coordinates (rounded towards zero).
  	trunc: function () {
  		return this.clone()._trunc();
  	},

  	_trunc: function () {
  		this.x = trunc(this.x);
  		this.y = trunc(this.y);
  		return this;
  	},

  	// @method distanceTo(otherPoint: Point): Number
  	// Returns the cartesian distance between the current and the given points.
  	distanceTo: function (point) {
  		point = toPoint(point);

  		var x = point.x - this.x,
  		    y = point.y - this.y;

  		return Math.sqrt(x * x + y * y);
  	},

  	// @method equals(otherPoint: Point): Boolean
  	// Returns `true` if the given point has the same coordinates.
  	equals: function (point) {
  		point = toPoint(point);

  		return point.x === this.x &&
  		       point.y === this.y;
  	},

  	// @method contains(otherPoint: Point): Boolean
  	// Returns `true` if both coordinates of the given point are less than the corresponding current point coordinates (in absolute values).
  	contains: function (point) {
  		point = toPoint(point);

  		return Math.abs(point.x) <= Math.abs(this.x) &&
  		       Math.abs(point.y) <= Math.abs(this.y);
  	},

  	// @method toString(): String
  	// Returns a string representation of the point for debugging purposes.
  	toString: function () {
  		return 'Point(' +
  		        formatNum(this.x) + ', ' +
  		        formatNum(this.y) + ')';
  	}
  };

  // @factory L.point(x: Number, y: Number, round?: Boolean)
  // Creates a Point object with the given `x` and `y` coordinates. If optional `round` is set to true, rounds the `x` and `y` values.

  // @alternative
  // @factory L.point(coords: Number[])
  // Expects an array of the form `[x, y]` instead.

  // @alternative
  // @factory L.point(coords: Object)
  // Expects a plain object of the form `{x: Number, y: Number}` instead.
  function toPoint(x, y, round) {
  	if (x instanceof Point) {
  		return x;
  	}
  	if (isArray(x)) {
  		return new Point(x[0], x[1]);
  	}
  	if (x === undefined || x === null) {
  		return x;
  	}
  	if (typeof x === 'object' && 'x' in x && 'y' in x) {
  		return new Point(x.x, x.y);
  	}
  	return new Point(x, y, round);
  }

  /*
   * @class Bounds
   * @aka L.Bounds
   *
   * Represents a rectangular area in pixel coordinates.
   *
   * @example
   *
   * ```js
   * var p1 = L.point(10, 10),
   * p2 = L.point(40, 60),
   * bounds = L.bounds(p1, p2);
   * ```
   *
   * All Leaflet methods that accept `Bounds` objects also accept them in a simple Array form (unless noted otherwise), so the bounds example above can be passed like this:
   *
   * ```js
   * otherBounds.intersects([[10, 10], [40, 60]]);
   * ```
   *
   * Note that `Bounds` does not inherit from Leaflet's `Class` object,
   * which means new classes can't inherit from it, and new methods
   * can't be added to it with the `include` function.
   */

  function Bounds(a, b) {
  	if (!a) { return; }

  	var points = b ? [a, b] : a;

  	for (var i = 0, len = points.length; i < len; i++) {
  		this.extend(points[i]);
  	}
  }

  Bounds.prototype = {
  	// @method extend(point: Point): this
  	// Extends the bounds to contain the given point.

  	// @alternative
  	// @method extend(otherBounds: Bounds): this
  	// Extend the bounds to contain the given bounds
  	extend: function (obj) {
  		var min2, max2;
  		if (!obj) { return this; }

  		if (obj instanceof Point || typeof obj[0] === 'number' || 'x' in obj) {
  			min2 = max2 = toPoint(obj);
  		} else {
  			obj = toBounds(obj);
  			min2 = obj.min;
  			max2 = obj.max;

  			if (!min2 || !max2) { return this; }
  		}

  		// @property min: Point
  		// The top left corner of the rectangle.
  		// @property max: Point
  		// The bottom right corner of the rectangle.
  		if (!this.min && !this.max) {
  			this.min = min2.clone();
  			this.max = max2.clone();
  		} else {
  			this.min.x = Math.min(min2.x, this.min.x);
  			this.max.x = Math.max(max2.x, this.max.x);
  			this.min.y = Math.min(min2.y, this.min.y);
  			this.max.y = Math.max(max2.y, this.max.y);
  		}
  		return this;
  	},

  	// @method getCenter(round?: Boolean): Point
  	// Returns the center point of the bounds.
  	getCenter: function (round) {
  		return toPoint(
  		        (this.min.x + this.max.x) / 2,
  		        (this.min.y + this.max.y) / 2, round);
  	},

  	// @method getBottomLeft(): Point
  	// Returns the bottom-left point of the bounds.
  	getBottomLeft: function () {
  		return toPoint(this.min.x, this.max.y);
  	},

  	// @method getTopRight(): Point
  	// Returns the top-right point of the bounds.
  	getTopRight: function () { // -> Point
  		return toPoint(this.max.x, this.min.y);
  	},

  	// @method getTopLeft(): Point
  	// Returns the top-left point of the bounds (i.e. [`this.min`](#bounds-min)).
  	getTopLeft: function () {
  		return this.min; // left, top
  	},

  	// @method getBottomRight(): Point
  	// Returns the bottom-right point of the bounds (i.e. [`this.max`](#bounds-max)).
  	getBottomRight: function () {
  		return this.max; // right, bottom
  	},

  	// @method getSize(): Point
  	// Returns the size of the given bounds
  	getSize: function () {
  		return this.max.subtract(this.min);
  	},

  	// @method contains(otherBounds: Bounds): Boolean
  	// Returns `true` if the rectangle contains the given one.
  	// @alternative
  	// @method contains(point: Point): Boolean
  	// Returns `true` if the rectangle contains the given point.
  	contains: function (obj) {
  		var min, max;

  		if (typeof obj[0] === 'number' || obj instanceof Point) {
  			obj = toPoint(obj);
  		} else {
  			obj = toBounds(obj);
  		}

  		if (obj instanceof Bounds) {
  			min = obj.min;
  			max = obj.max;
  		} else {
  			min = max = obj;
  		}

  		return (min.x >= this.min.x) &&
  		       (max.x <= this.max.x) &&
  		       (min.y >= this.min.y) &&
  		       (max.y <= this.max.y);
  	},

  	// @method intersects(otherBounds: Bounds): Boolean
  	// Returns `true` if the rectangle intersects the given bounds. Two bounds
  	// intersect if they have at least one point in common.
  	intersects: function (bounds) { // (Bounds) -> Boolean
  		bounds = toBounds(bounds);

  		var min = this.min,
  		    max = this.max,
  		    min2 = bounds.min,
  		    max2 = bounds.max,
  		    xIntersects = (max2.x >= min.x) && (min2.x <= max.x),
  		    yIntersects = (max2.y >= min.y) && (min2.y <= max.y);

  		return xIntersects && yIntersects;
  	},

  	// @method overlaps(otherBounds: Bounds): Boolean
  	// Returns `true` if the rectangle overlaps the given bounds. Two bounds
  	// overlap if their intersection is an area.
  	overlaps: function (bounds) { // (Bounds) -> Boolean
  		bounds = toBounds(bounds);

  		var min = this.min,
  		    max = this.max,
  		    min2 = bounds.min,
  		    max2 = bounds.max,
  		    xOverlaps = (max2.x > min.x) && (min2.x < max.x),
  		    yOverlaps = (max2.y > min.y) && (min2.y < max.y);

  		return xOverlaps && yOverlaps;
  	},

  	// @method isValid(): Boolean
  	// Returns `true` if the bounds are properly initialized.
  	isValid: function () {
  		return !!(this.min && this.max);
  	},


  	// @method pad(bufferRatio: Number): Bounds
  	// Returns bounds created by extending or retracting the current bounds by a given ratio in each direction.
  	// For example, a ratio of 0.5 extends the bounds by 50% in each direction.
  	// Negative values will retract the bounds.
  	pad: function (bufferRatio) {
  		var min = this.min,
  		max = this.max,
  		heightBuffer = Math.abs(min.x - max.x) * bufferRatio,
  		widthBuffer = Math.abs(min.y - max.y) * bufferRatio;


  		return toBounds(
  			toPoint(min.x - heightBuffer, min.y - widthBuffer),
  			toPoint(max.x + heightBuffer, max.y + widthBuffer));
  	},


  	// @method equals(otherBounds: Bounds): Boolean
  	// Returns `true` if the rectangle is equivalent to the given bounds.
  	equals: function (bounds) {
  		if (!bounds) { return false; }

  		bounds = toBounds(bounds);

  		return this.min.equals(bounds.getTopLeft()) &&
  			this.max.equals(bounds.getBottomRight());
  	},
  };


  // @factory L.bounds(corner1: Point, corner2: Point)
  // Creates a Bounds object from two corners coordinate pairs.
  // @alternative
  // @factory L.bounds(points: Point[])
  // Creates a Bounds object from the given array of points.
  function toBounds(a, b) {
  	if (!a || a instanceof Bounds) {
  		return a;
  	}
  	return new Bounds(a, b);
  }

  /*
   * @class LatLngBounds
   * @aka L.LatLngBounds
   *
   * Represents a rectangular geographical area on a map.
   *
   * @example
   *
   * ```js
   * var corner1 = L.latLng(40.712, -74.227),
   * corner2 = L.latLng(40.774, -74.125),
   * bounds = L.latLngBounds(corner1, corner2);
   * ```
   *
   * All Leaflet methods that accept LatLngBounds objects also accept them in a simple Array form (unless noted otherwise), so the bounds example above can be passed like this:
   *
   * ```js
   * map.fitBounds([
   * 	[40.712, -74.227],
   * 	[40.774, -74.125]
   * ]);
   * ```
   *
   * Caution: if the area crosses the antimeridian (often confused with the International Date Line), you must specify corners _outside_ the [-180, 180] degrees longitude range.
   *
   * Note that `LatLngBounds` does not inherit from Leaflet's `Class` object,
   * which means new classes can't inherit from it, and new methods
   * can't be added to it with the `include` function.
   */

  function LatLngBounds(corner1, corner2) { // (LatLng, LatLng) or (LatLng[])
  	if (!corner1) { return; }

  	var latlngs = corner2 ? [corner1, corner2] : corner1;

  	for (var i = 0, len = latlngs.length; i < len; i++) {
  		this.extend(latlngs[i]);
  	}
  }

  LatLngBounds.prototype = {

  	// @method extend(latlng: LatLng): this
  	// Extend the bounds to contain the given point

  	// @alternative
  	// @method extend(otherBounds: LatLngBounds): this
  	// Extend the bounds to contain the given bounds
  	extend: function (obj) {
  		var sw = this._southWest,
  		    ne = this._northEast,
  		    sw2, ne2;

  		if (obj instanceof LatLng) {
  			sw2 = obj;
  			ne2 = obj;

  		} else if (obj instanceof LatLngBounds) {
  			sw2 = obj._southWest;
  			ne2 = obj._northEast;

  			if (!sw2 || !ne2) { return this; }

  		} else {
  			return obj ? this.extend(toLatLng(obj) || toLatLngBounds(obj)) : this;
  		}

  		if (!sw && !ne) {
  			this._southWest = new LatLng(sw2.lat, sw2.lng);
  			this._northEast = new LatLng(ne2.lat, ne2.lng);
  		} else {
  			sw.lat = Math.min(sw2.lat, sw.lat);
  			sw.lng = Math.min(sw2.lng, sw.lng);
  			ne.lat = Math.max(ne2.lat, ne.lat);
  			ne.lng = Math.max(ne2.lng, ne.lng);
  		}

  		return this;
  	},

  	// @method pad(bufferRatio: Number): LatLngBounds
  	// Returns bounds created by extending or retracting the current bounds by a given ratio in each direction.
  	// For example, a ratio of 0.5 extends the bounds by 50% in each direction.
  	// Negative values will retract the bounds.
  	pad: function (bufferRatio) {
  		var sw = this._southWest,
  		    ne = this._northEast,
  		    heightBuffer = Math.abs(sw.lat - ne.lat) * bufferRatio,
  		    widthBuffer = Math.abs(sw.lng - ne.lng) * bufferRatio;

  		return new LatLngBounds(
  		        new LatLng(sw.lat - heightBuffer, sw.lng - widthBuffer),
  		        new LatLng(ne.lat + heightBuffer, ne.lng + widthBuffer));
  	},

  	// @method getCenter(): LatLng
  	// Returns the center point of the bounds.
  	getCenter: function () {
  		return new LatLng(
  		        (this._southWest.lat + this._northEast.lat) / 2,
  		        (this._southWest.lng + this._northEast.lng) / 2);
  	},

  	// @method getSouthWest(): LatLng
  	// Returns the south-west point of the bounds.
  	getSouthWest: function () {
  		return this._southWest;
  	},

  	// @method getNorthEast(): LatLng
  	// Returns the north-east point of the bounds.
  	getNorthEast: function () {
  		return this._northEast;
  	},

  	// @method getNorthWest(): LatLng
  	// Returns the north-west point of the bounds.
  	getNorthWest: function () {
  		return new LatLng(this.getNorth(), this.getWest());
  	},

  	// @method getSouthEast(): LatLng
  	// Returns the south-east point of the bounds.
  	getSouthEast: function () {
  		return new LatLng(this.getSouth(), this.getEast());
  	},

  	// @method getWest(): Number
  	// Returns the west longitude of the bounds
  	getWest: function () {
  		return this._southWest.lng;
  	},

  	// @method getSouth(): Number
  	// Returns the south latitude of the bounds
  	getSouth: function () {
  		return this._southWest.lat;
  	},

  	// @method getEast(): Number
  	// Returns the east longitude of the bounds
  	getEast: function () {
  		return this._northEast.lng;
  	},

  	// @method getNorth(): Number
  	// Returns the north latitude of the bounds
  	getNorth: function () {
  		return this._northEast.lat;
  	},

  	// @method contains(otherBounds: LatLngBounds): Boolean
  	// Returns `true` if the rectangle contains the given one.

  	// @alternative
  	// @method contains (latlng: LatLng): Boolean
  	// Returns `true` if the rectangle contains the given point.
  	contains: function (obj) { // (LatLngBounds) or (LatLng) -> Boolean
  		if (typeof obj[0] === 'number' || obj instanceof LatLng || 'lat' in obj) {
  			obj = toLatLng(obj);
  		} else {
  			obj = toLatLngBounds(obj);
  		}

  		var sw = this._southWest,
  		    ne = this._northEast,
  		    sw2, ne2;

  		if (obj instanceof LatLngBounds) {
  			sw2 = obj.getSouthWest();
  			ne2 = obj.getNorthEast();
  		} else {
  			sw2 = ne2 = obj;
  		}

  		return (sw2.lat >= sw.lat) && (ne2.lat <= ne.lat) &&
  		       (sw2.lng >= sw.lng) && (ne2.lng <= ne.lng);
  	},

  	// @method intersects(otherBounds: LatLngBounds): Boolean
  	// Returns `true` if the rectangle intersects the given bounds. Two bounds intersect if they have at least one point in common.
  	intersects: function (bounds) {
  		bounds = toLatLngBounds(bounds);

  		var sw = this._southWest,
  		    ne = this._northEast,
  		    sw2 = bounds.getSouthWest(),
  		    ne2 = bounds.getNorthEast(),

  		    latIntersects = (ne2.lat >= sw.lat) && (sw2.lat <= ne.lat),
  		    lngIntersects = (ne2.lng >= sw.lng) && (sw2.lng <= ne.lng);

  		return latIntersects && lngIntersects;
  	},

  	// @method overlaps(otherBounds: LatLngBounds): Boolean
  	// Returns `true` if the rectangle overlaps the given bounds. Two bounds overlap if their intersection is an area.
  	overlaps: function (bounds) {
  		bounds = toLatLngBounds(bounds);

  		var sw = this._southWest,
  		    ne = this._northEast,
  		    sw2 = bounds.getSouthWest(),
  		    ne2 = bounds.getNorthEast(),

  		    latOverlaps = (ne2.lat > sw.lat) && (sw2.lat < ne.lat),
  		    lngOverlaps = (ne2.lng > sw.lng) && (sw2.lng < ne.lng);

  		return latOverlaps && lngOverlaps;
  	},

  	// @method toBBoxString(): String
  	// Returns a string with bounding box coordinates in a 'southwest_lng,southwest_lat,northeast_lng,northeast_lat' format. Useful for sending requests to web services that return geo data.
  	toBBoxString: function () {
  		return [this.getWest(), this.getSouth(), this.getEast(), this.getNorth()].join(',');
  	},

  	// @method equals(otherBounds: LatLngBounds, maxMargin?: Number): Boolean
  	// Returns `true` if the rectangle is equivalent (within a small margin of error) to the given bounds. The margin of error can be overridden by setting `maxMargin` to a small number.
  	equals: function (bounds, maxMargin) {
  		if (!bounds) { return false; }

  		bounds = toLatLngBounds(bounds);

  		return this._southWest.equals(bounds.getSouthWest(), maxMargin) &&
  		       this._northEast.equals(bounds.getNorthEast(), maxMargin);
  	},

  	// @method isValid(): Boolean
  	// Returns `true` if the bounds are properly initialized.
  	isValid: function () {
  		return !!(this._southWest && this._northEast);
  	}
  };

  // TODO International date line?

  // @factory L.latLngBounds(corner1: LatLng, corner2: LatLng)
  // Creates a `LatLngBounds` object by defining two diagonally opposite corners of the rectangle.

  // @alternative
  // @factory L.latLngBounds(latlngs: LatLng[])
  // Creates a `LatLngBounds` object defined by the geographical points it contains. Very useful for zooming the map to fit a particular set of locations with [`fitBounds`](#map-fitbounds).
  function toLatLngBounds(a, b) {
  	if (a instanceof LatLngBounds) {
  		return a;
  	}
  	return new LatLngBounds(a, b);
  }

  /* @class LatLng
   * @aka L.LatLng
   *
   * Represents a geographical point with a certain latitude and longitude.
   *
   * @example
   *
   * ```
   * var latlng = L.latLng(50.5, 30.5);
   * ```
   *
   * All Leaflet methods that accept LatLng objects also accept them in a simple Array form and simple object form (unless noted otherwise), so these lines are equivalent:
   *
   * ```
   * map.panTo([50, 30]);
   * map.panTo({lon: 30, lat: 50});
   * map.panTo({lat: 50, lng: 30});
   * map.panTo(L.latLng(50, 30));
   * ```
   *
   * Note that `LatLng` does not inherit from Leaflet's `Class` object,
   * which means new classes can't inherit from it, and new methods
   * can't be added to it with the `include` function.
   */

  function LatLng(lat, lng, alt) {
  	if (isNaN(lat) || isNaN(lng)) {
  		throw new Error('Invalid LatLng object: (' + lat + ', ' + lng + ')');
  	}

  	// @property lat: Number
  	// Latitude in degrees
  	this.lat = +lat;

  	// @property lng: Number
  	// Longitude in degrees
  	this.lng = +lng;

  	// @property alt: Number
  	// Altitude in meters (optional)
  	if (alt !== undefined) {
  		this.alt = +alt;
  	}
  }

  LatLng.prototype = {
  	// @method equals(otherLatLng: LatLng, maxMargin?: Number): Boolean
  	// Returns `true` if the given `LatLng` point is at the same position (within a small margin of error). The margin of error can be overridden by setting `maxMargin` to a small number.
  	equals: function (obj, maxMargin) {
  		if (!obj) { return false; }

  		obj = toLatLng(obj);

  		var margin = Math.max(
  		        Math.abs(this.lat - obj.lat),
  		        Math.abs(this.lng - obj.lng));

  		return margin <= (maxMargin === undefined ? 1.0E-9 : maxMargin);
  	},

  	// @method toString(): String
  	// Returns a string representation of the point (for debugging purposes).
  	toString: function (precision) {
  		return 'LatLng(' +
  		        formatNum(this.lat, precision) + ', ' +
  		        formatNum(this.lng, precision) + ')';
  	},

  	// @method distanceTo(otherLatLng: LatLng): Number
  	// Returns the distance (in meters) to the given `LatLng` calculated using the [Spherical Law of Cosines](https://en.wikipedia.org/wiki/Spherical_law_of_cosines).
  	distanceTo: function (other) {
  		return Earth.distance(this, toLatLng(other));
  	},

  	// @method wrap(): LatLng
  	// Returns a new `LatLng` object with the longitude wrapped so it's always between -180 and +180 degrees.
  	wrap: function () {
  		return Earth.wrapLatLng(this);
  	},

  	// @method toBounds(sizeInMeters: Number): LatLngBounds
  	// Returns a new `LatLngBounds` object in which each boundary is `sizeInMeters/2` meters apart from the `LatLng`.
  	toBounds: function (sizeInMeters) {
  		var latAccuracy = 180 * sizeInMeters / 40075017,
  		    lngAccuracy = latAccuracy / Math.cos((Math.PI / 180) * this.lat);

  		return toLatLngBounds(
  		        [this.lat - latAccuracy, this.lng - lngAccuracy],
  		        [this.lat + latAccuracy, this.lng + lngAccuracy]);
  	},

  	clone: function () {
  		return new LatLng(this.lat, this.lng, this.alt);
  	}
  };



  // @factory L.latLng(latitude: Number, longitude: Number, altitude?: Number): LatLng
  // Creates an object representing a geographical point with the given latitude and longitude (and optionally altitude).

  // @alternative
  // @factory L.latLng(coords: Array): LatLng
  // Expects an array of the form `[Number, Number]` or `[Number, Number, Number]` instead.

  // @alternative
  // @factory L.latLng(coords: Object): LatLng
  // Expects an plain object of the form `{lat: Number, lng: Number}` or `{lat: Number, lng: Number, alt: Number}` instead.

  function toLatLng(a, b, c) {
  	if (a instanceof LatLng) {
  		return a;
  	}
  	if (isArray(a) && typeof a[0] !== 'object') {
  		if (a.length === 3) {
  			return new LatLng(a[0], a[1], a[2]);
  		}
  		if (a.length === 2) {
  			return new LatLng(a[0], a[1]);
  		}
  		return null;
  	}
  	if (a === undefined || a === null) {
  		return a;
  	}
  	if (typeof a === 'object' && 'lat' in a) {
  		return new LatLng(a.lat, 'lng' in a ? a.lng : a.lon, a.alt);
  	}
  	if (b === undefined) {
  		return null;
  	}
  	return new LatLng(a, b, c);
  }

  /*
   * @namespace CRS
   * @crs L.CRS.Base
   * Object that defines coordinate reference systems for projecting
   * geographical points into pixel (screen) coordinates and back (and to
   * coordinates in other units for [WMS](https://en.wikipedia.org/wiki/Web_Map_Service) services). See
   * [spatial reference system](https://en.wikipedia.org/wiki/Spatial_reference_system).
   *
   * Leaflet defines the most usual CRSs by default. If you want to use a
   * CRS not defined by default, take a look at the
   * [Proj4Leaflet](https://github.com/kartena/Proj4Leaflet) plugin.
   *
   * Note that the CRS instances do not inherit from Leaflet's `Class` object,
   * and can't be instantiated. Also, new classes can't inherit from them,
   * and methods can't be added to them with the `include` function.
   */

  var CRS = {
  	// @method latLngToPoint(latlng: LatLng, zoom: Number): Point
  	// Projects geographical coordinates into pixel coordinates for a given zoom.
  	latLngToPoint: function (latlng, zoom) {
  		var projectedPoint = this.projection.project(latlng),
  		    scale = this.scale(zoom);

  		return this.transformation._transform(projectedPoint, scale);
  	},

  	// @method pointToLatLng(point: Point, zoom: Number): LatLng
  	// The inverse of `latLngToPoint`. Projects pixel coordinates on a given
  	// zoom into geographical coordinates.
  	pointToLatLng: function (point, zoom) {
  		var scale = this.scale(zoom),
  		    untransformedPoint = this.transformation.untransform(point, scale);

  		return this.projection.unproject(untransformedPoint);
  	},

  	// @method project(latlng: LatLng): Point
  	// Projects geographical coordinates into coordinates in units accepted for
  	// this CRS (e.g. meters for EPSG:3857, for passing it to WMS services).
  	project: function (latlng) {
  		return this.projection.project(latlng);
  	},

  	// @method unproject(point: Point): LatLng
  	// Given a projected coordinate returns the corresponding LatLng.
  	// The inverse of `project`.
  	unproject: function (point) {
  		return this.projection.unproject(point);
  	},

  	// @method scale(zoom: Number): Number
  	// Returns the scale used when transforming projected coordinates into
  	// pixel coordinates for a particular zoom. For example, it returns
  	// `256 * 2^zoom` for Mercator-based CRS.
  	scale: function (zoom) {
  		return 256 * Math.pow(2, zoom);
  	},

  	// @method zoom(scale: Number): Number
  	// Inverse of `scale()`, returns the zoom level corresponding to a scale
  	// factor of `scale`.
  	zoom: function (scale) {
  		return Math.log(scale / 256) / Math.LN2;
  	},

  	// @method getProjectedBounds(zoom: Number): Bounds
  	// Returns the projection's bounds scaled and transformed for the provided `zoom`.
  	getProjectedBounds: function (zoom) {
  		if (this.infinite) { return null; }

  		var b = this.projection.bounds,
  		    s = this.scale(zoom),
  		    min = this.transformation.transform(b.min, s),
  		    max = this.transformation.transform(b.max, s);

  		return new Bounds(min, max);
  	},

  	// @method distance(latlng1: LatLng, latlng2: LatLng): Number
  	// Returns the distance between two geographical coordinates.

  	// @property code: String
  	// Standard code name of the CRS passed into WMS services (e.g. `'EPSG:3857'`)
  	//
  	// @property wrapLng: Number[]
  	// An array of two numbers defining whether the longitude (horizontal) coordinate
  	// axis wraps around a given range and how. Defaults to `[-180, 180]` in most
  	// geographical CRSs. If `undefined`, the longitude axis does not wrap around.
  	//
  	// @property wrapLat: Number[]
  	// Like `wrapLng`, but for the latitude (vertical) axis.

  	// wrapLng: [min, max],
  	// wrapLat: [min, max],

  	// @property infinite: Boolean
  	// If true, the coordinate space will be unbounded (infinite in both axes)
  	infinite: false,

  	// @method wrapLatLng(latlng: LatLng): LatLng
  	// Returns a `LatLng` where lat and lng has been wrapped according to the
  	// CRS's `wrapLat` and `wrapLng` properties, if they are outside the CRS's bounds.
  	wrapLatLng: function (latlng) {
  		var lng = this.wrapLng ? wrapNum(latlng.lng, this.wrapLng, true) : latlng.lng,
  		    lat = this.wrapLat ? wrapNum(latlng.lat, this.wrapLat, true) : latlng.lat,
  		    alt = latlng.alt;

  		return new LatLng(lat, lng, alt);
  	},

  	// @method wrapLatLngBounds(bounds: LatLngBounds): LatLngBounds
  	// Returns a `LatLngBounds` with the same size as the given one, ensuring
  	// that its center is within the CRS's bounds.
  	// Only accepts actual `L.LatLngBounds` instances, not arrays.
  	wrapLatLngBounds: function (bounds) {
  		var center = bounds.getCenter(),
  		    newCenter = this.wrapLatLng(center),
  		    latShift = center.lat - newCenter.lat,
  		    lngShift = center.lng - newCenter.lng;

  		if (latShift === 0 && lngShift === 0) {
  			return bounds;
  		}

  		var sw = bounds.getSouthWest(),
  		    ne = bounds.getNorthEast(),
  		    newSw = new LatLng(sw.lat - latShift, sw.lng - lngShift),
  		    newNe = new LatLng(ne.lat - latShift, ne.lng - lngShift);

  		return new LatLngBounds(newSw, newNe);
  	}
  };

  /*
   * @namespace CRS
   * @crs L.CRS.Earth
   *
   * Serves as the base for CRS that are global such that they cover the earth.
   * Can only be used as the base for other CRS and cannot be used directly,
   * since it does not have a `code`, `projection` or `transformation`. `distance()` returns
   * meters.
   */

  var Earth = extend({}, CRS, {
  	wrapLng: [-180, 180],

  	// Mean Earth Radius, as recommended for use by
  	// the International Union of Geodesy and Geophysics,
  	// see https://rosettacode.org/wiki/Haversine_formula
  	R: 6371000,

  	// distance between two geographical points using spherical law of cosines approximation
  	distance: function (latlng1, latlng2) {
  		var rad = Math.PI / 180,
  		    lat1 = latlng1.lat * rad,
  		    lat2 = latlng2.lat * rad,
  		    sinDLat = Math.sin((latlng2.lat - latlng1.lat) * rad / 2),
  		    sinDLon = Math.sin((latlng2.lng - latlng1.lng) * rad / 2),
  		    a = sinDLat * sinDLat + Math.cos(lat1) * Math.cos(lat2) * sinDLon * sinDLon,
  		    c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  		return this.R * c;
  	}
  });

  /*
   * @namespace Projection
   * @projection L.Projection.SphericalMercator
   *
   * Spherical Mercator projection — the most common projection for online maps,
   * used by almost all free and commercial tile providers. Assumes that Earth is
   * a sphere. Used by the `EPSG:3857` CRS.
   */

  var earthRadius = 6378137;

  var SphericalMercator = {

  	R: earthRadius,
  	MAX_LATITUDE: 85.0511287798,

  	project: function (latlng) {
  		var d = Math.PI / 180,
  		    max = this.MAX_LATITUDE,
  		    lat = Math.max(Math.min(max, latlng.lat), -max),
  		    sin = Math.sin(lat * d);

  		return new Point(
  			this.R * latlng.lng * d,
  			this.R * Math.log((1 + sin) / (1 - sin)) / 2);
  	},

  	unproject: function (point) {
  		var d = 180 / Math.PI;

  		return new LatLng(
  			(2 * Math.atan(Math.exp(point.y / this.R)) - (Math.PI / 2)) * d,
  			point.x * d / this.R);
  	},

  	bounds: (function () {
  		var d = earthRadius * Math.PI;
  		return new Bounds([-d, -d], [d, d]);
  	})()
  };

  /*
   * @class Transformation
   * @aka L.Transformation
   *
   * Represents an affine transformation: a set of coefficients `a`, `b`, `c`, `d`
   * for transforming a point of a form `(x, y)` into `(a*x + b, c*y + d)` and doing
   * the reverse. Used by Leaflet in its projections code.
   *
   * @example
   *
   * ```js
   * var transformation = L.transformation(2, 5, -1, 10),
   * 	p = L.point(1, 2),
   * 	p2 = transformation.transform(p), //  L.point(7, 8)
   * 	p3 = transformation.untransform(p2); //  L.point(1, 2)
   * ```
   */


  // factory new L.Transformation(a: Number, b: Number, c: Number, d: Number)
  // Creates a `Transformation` object with the given coefficients.
  function Transformation(a, b, c, d) {
  	if (isArray(a)) {
  		// use array properties
  		this._a = a[0];
  		this._b = a[1];
  		this._c = a[2];
  		this._d = a[3];
  		return;
  	}
  	this._a = a;
  	this._b = b;
  	this._c = c;
  	this._d = d;
  }

  Transformation.prototype = {
  	// @method transform(point: Point, scale?: Number): Point
  	// Returns a transformed point, optionally multiplied by the given scale.
  	// Only accepts actual `L.Point` instances, not arrays.
  	transform: function (point, scale) { // (Point, Number) -> Point
  		return this._transform(point.clone(), scale);
  	},

  	// destructive transform (faster)
  	_transform: function (point, scale) {
  		scale = scale || 1;
  		point.x = scale * (this._a * point.x + this._b);
  		point.y = scale * (this._c * point.y + this._d);
  		return point;
  	},

  	// @method untransform(point: Point, scale?: Number): Point
  	// Returns the reverse transformation of the given point, optionally divided
  	// by the given scale. Only accepts actual `L.Point` instances, not arrays.
  	untransform: function (point, scale) {
  		scale = scale || 1;
  		return new Point(
  		        (point.x / scale - this._b) / this._a,
  		        (point.y / scale - this._d) / this._c);
  	}
  };

  // factory L.transformation(a: Number, b: Number, c: Number, d: Number)

  // @factory L.transformation(a: Number, b: Number, c: Number, d: Number)
  // Instantiates a Transformation object with the given coefficients.

  // @alternative
  // @factory L.transformation(coefficients: Array): Transformation
  // Expects an coefficients array of the form
  // `[a: Number, b: Number, c: Number, d: Number]`.

  function toTransformation(a, b, c, d) {
  	return new Transformation(a, b, c, d);
  }

  /*
   * @namespace CRS
   * @crs L.CRS.EPSG3857
   *
   * The most common CRS for online maps, used by almost all free and commercial
   * tile providers. Uses Spherical Mercator projection. Set in by default in
   * Map's `crs` option.
   */

  var EPSG3857 = extend({}, Earth, {
  	code: 'EPSG:3857',
  	projection: SphericalMercator,

  	transformation: (function () {
  		var scale = 0.5 / (Math.PI * SphericalMercator.R);
  		return toTransformation(scale, 0.5, -scale, 0.5);
  	}())
  });

  var EPSG900913 = extend({}, EPSG3857, {
  	code: 'EPSG:900913'
  });

  // @namespace SVG; @section
  // There are several static functions which can be called without instantiating L.SVG:

  // @function create(name: String): SVGElement
  // Returns a instance of [SVGElement](https://developer.mozilla.org/docs/Web/API/SVGElement),
  // corresponding to the class name passed. For example, using 'line' will return
  // an instance of [SVGLineElement](https://developer.mozilla.org/docs/Web/API/SVGLineElement).
  function svgCreate(name) {
  	return document.createElementNS('http://www.w3.org/2000/svg', name);
  }

  // @function pointsToPath(rings: Point[], closed: Boolean): String
  // Generates a SVG path string for multiple rings, with each ring turning
  // into "M..L..L.." instructions
  function pointsToPath(rings, closed) {
  	var str = '',
  	i, j, len, len2, points, p;

  	for (i = 0, len = rings.length; i < len; i++) {
  		points = rings[i];

  		for (j = 0, len2 = points.length; j < len2; j++) {
  			p = points[j];
  			str += (j ? 'L' : 'M') + p.x + ' ' + p.y;
  		}

  		// closes the ring for polygons; "x" is VML syntax
  		str += closed ? (Browser.svg ? 'z' : 'x') : '';
  	}

  	// SVG complains about empty path strings
  	return str || 'M0 0';
  }

  /*
   * @namespace Browser
   * @aka L.Browser
   *
   * A namespace with static properties for browser/feature detection used by Leaflet internally.
   *
   * @example
   *
   * ```js
   * if (L.Browser.ielt9) {
   *   alert('Upgrade your browser, dude!');
   * }
   * ```
   */

  var style = document.documentElement.style;

  // @property ie: Boolean; `true` for all Internet Explorer versions (not Edge).
  var ie = 'ActiveXObject' in window;

  // @property ielt9: Boolean; `true` for Internet Explorer versions less than 9.
  var ielt9 = ie && !document.addEventListener;

  // @property edge: Boolean; `true` for the Edge web browser.
  var edge = 'msLaunchUri' in navigator && !('documentMode' in document);

  // @property webkit: Boolean;
  // `true` for webkit-based browsers like Chrome and Safari (including mobile versions).
  var webkit = userAgentContains('webkit');

  // @property android: Boolean
  // **Deprecated.** `true` for any browser running on an Android platform.
  var android = userAgentContains('android');

  // @property android23: Boolean; **Deprecated.** `true` for browsers running on Android 2 or Android 3.
  var android23 = userAgentContains('android 2') || userAgentContains('android 3');

  /* See https://stackoverflow.com/a/17961266 for details on detecting stock Android */
  var webkitVer = parseInt(/WebKit\/([0-9]+)|$/.exec(navigator.userAgent)[1], 10); // also matches AppleWebKit
  // @property androidStock: Boolean; **Deprecated.** `true` for the Android stock browser (i.e. not Chrome)
  var androidStock = android && userAgentContains('Google') && webkitVer < 537 && !('AudioNode' in window);

  // @property opera: Boolean; `true` for the Opera browser
  var opera = !!window.opera;

  // @property chrome: Boolean; `true` for the Chrome browser.
  var chrome = !edge && userAgentContains('chrome');

  // @property gecko: Boolean; `true` for gecko-based browsers like Firefox.
  var gecko = userAgentContains('gecko') && !webkit && !opera && !ie;

  // @property safari: Boolean; `true` for the Safari browser.
  var safari = !chrome && userAgentContains('safari');

  var phantom = userAgentContains('phantom');

  // @property opera12: Boolean
  // `true` for the Opera browser supporting CSS transforms (version 12 or later).
  var opera12 = 'OTransition' in style;

  // @property win: Boolean; `true` when the browser is running in a Windows platform
  var win = navigator.platform.indexOf('Win') === 0;

  // @property ie3d: Boolean; `true` for all Internet Explorer versions supporting CSS transforms.
  var ie3d = ie && ('transition' in style);

  // @property webkit3d: Boolean; `true` for webkit-based browsers supporting CSS transforms.
  var webkit3d = ('WebKitCSSMatrix' in window) && ('m11' in new window.WebKitCSSMatrix()) && !android23;

  // @property gecko3d: Boolean; `true` for gecko-based browsers supporting CSS transforms.
  var gecko3d = 'MozPerspective' in style;

  // @property any3d: Boolean
  // `true` for all browsers supporting CSS transforms.
  var any3d = !window.L_DISABLE_3D && (ie3d || webkit3d || gecko3d) && !opera12 && !phantom;

  // @property mobile: Boolean; `true` for all browsers running in a mobile device.
  var mobile = typeof orientation !== 'undefined' || userAgentContains('mobile');

  // @property mobileWebkit: Boolean; `true` for all webkit-based browsers in a mobile device.
  var mobileWebkit = mobile && webkit;

  // @property mobileWebkit3d: Boolean
  // `true` for all webkit-based browsers in a mobile device supporting CSS transforms.
  var mobileWebkit3d = mobile && webkit3d;

  // @property msPointer: Boolean
  // `true` for browsers implementing the Microsoft touch events model (notably IE10).
  var msPointer = !window.PointerEvent && window.MSPointerEvent;

  // @property pointer: Boolean
  // `true` for all browsers supporting [pointer events](https://msdn.microsoft.com/en-us/library/dn433244%28v=vs.85%29.aspx).
  var pointer = !!(window.PointerEvent || msPointer);

  // @property touchNative: Boolean
  // `true` for all browsers supporting [touch events](https://developer.mozilla.org/docs/Web/API/Touch_events).
  // **This does not necessarily mean** that the browser is running in a computer with
  // a touchscreen, it only means that the browser is capable of understanding
  // touch events.
  var touchNative = 'ontouchstart' in window || !!window.TouchEvent;

  // @property touch: Boolean
  // `true` for all browsers supporting either [touch](#browser-touch) or [pointer](#browser-pointer) events.
  // Note: pointer events will be preferred (if available), and processed for all `touch*` listeners.
  var touch = !window.L_NO_TOUCH && (touchNative || pointer);

  // @property mobileOpera: Boolean; `true` for the Opera browser in a mobile device.
  var mobileOpera = mobile && opera;

  // @property mobileGecko: Boolean
  // `true` for gecko-based browsers running in a mobile device.
  var mobileGecko = mobile && gecko;

  // @property retina: Boolean
  // `true` for browsers on a high-resolution "retina" screen or on any screen when browser's display zoom is more than 100%.
  var retina = (window.devicePixelRatio || (window.screen.deviceXDPI / window.screen.logicalXDPI)) > 1;

  // @property passiveEvents: Boolean
  // `true` for browsers that support passive events.
  var passiveEvents = (function () {
  	var supportsPassiveOption = false;
  	try {
  		var opts = Object.defineProperty({}, 'passive', {
  			get: function () { // eslint-disable-line getter-return
  				supportsPassiveOption = true;
  			}
  		});
  		window.addEventListener('testPassiveEventSupport', falseFn, opts);
  		window.removeEventListener('testPassiveEventSupport', falseFn, opts);
  	} catch (e) {
  		// Errors can safely be ignored since this is only a browser support test.
  	}
  	return supportsPassiveOption;
  }());

  // @property canvas: Boolean
  // `true` when the browser supports [`<canvas>`](https://developer.mozilla.org/docs/Web/API/Canvas_API).
  var canvas$1 = (function () {
  	return !!document.createElement('canvas').getContext;
  }());

  // @property svg: Boolean
  // `true` when the browser supports [SVG](https://developer.mozilla.org/docs/Web/SVG).
  var svg$1 = !!(document.createElementNS && svgCreate('svg').createSVGRect);

  var inlineSvg = !!svg$1 && (function () {
  	var div = document.createElement('div');
  	div.innerHTML = '<svg/>';
  	return (div.firstChild && div.firstChild.namespaceURI) === 'http://www.w3.org/2000/svg';
  })();

  // @property vml: Boolean
  // `true` if the browser supports [VML](https://en.wikipedia.org/wiki/Vector_Markup_Language).
  var vml = !svg$1 && (function () {
  	try {
  		var div = document.createElement('div');
  		div.innerHTML = '<v:shape adj="1"/>';

  		var shape = div.firstChild;
  		shape.style.behavior = 'url(#default#VML)';

  		return shape && (typeof shape.adj === 'object');

  	} catch (e) {
  		return false;
  	}
  }());


  // @property mac: Boolean; `true` when the browser is running in a Mac platform
  var mac = navigator.platform.indexOf('Mac') === 0;

  // @property mac: Boolean; `true` when the browser is running in a Linux platform
  var linux = navigator.platform.indexOf('Linux') === 0;

  function userAgentContains(str) {
  	return navigator.userAgent.toLowerCase().indexOf(str) >= 0;
  }


  var Browser = {
  	ie: ie,
  	ielt9: ielt9,
  	edge: edge,
  	webkit: webkit,
  	android: android,
  	android23: android23,
  	androidStock: androidStock,
  	opera: opera,
  	chrome: chrome,
  	gecko: gecko,
  	safari: safari,
  	phantom: phantom,
  	opera12: opera12,
  	win: win,
  	ie3d: ie3d,
  	webkit3d: webkit3d,
  	gecko3d: gecko3d,
  	any3d: any3d,
  	mobile: mobile,
  	mobileWebkit: mobileWebkit,
  	mobileWebkit3d: mobileWebkit3d,
  	msPointer: msPointer,
  	pointer: pointer,
  	touch: touch,
  	touchNative: touchNative,
  	mobileOpera: mobileOpera,
  	mobileGecko: mobileGecko,
  	retina: retina,
  	passiveEvents: passiveEvents,
  	canvas: canvas$1,
  	svg: svg$1,
  	vml: vml,
  	inlineSvg: inlineSvg,
  	mac: mac,
  	linux: linux
  };

  /*
   * Extends L.DomEvent to provide touch support for Internet Explorer and Windows-based devices.
   */

  var POINTER_DOWN =   Browser.msPointer ? 'MSPointerDown'   : 'pointerdown';
  var POINTER_MOVE =   Browser.msPointer ? 'MSPointerMove'   : 'pointermove';
  var POINTER_UP =     Browser.msPointer ? 'MSPointerUp'     : 'pointerup';
  var POINTER_CANCEL = Browser.msPointer ? 'MSPointerCancel' : 'pointercancel';
  var pEvent = {
  	touchstart  : POINTER_DOWN,
  	touchmove   : POINTER_MOVE,
  	touchend    : POINTER_UP,
  	touchcancel : POINTER_CANCEL
  };
  var handle = {
  	touchstart  : _onPointerStart,
  	touchmove   : _handlePointer,
  	touchend    : _handlePointer,
  	touchcancel : _handlePointer
  };
  var _pointers = {};
  var _pointerDocListener = false;

  // Provides a touch events wrapper for (ms)pointer events.
  // ref https://www.w3.org/TR/pointerevents/ https://www.w3.org/Bugs/Public/show_bug.cgi?id=22890

  function addPointerListener(obj, type, handler) {
  	if (type === 'touchstart') {
  		_addPointerDocListener();
  	}
  	if (!handle[type]) {
  		console.warn('wrong event specified:', type);
  		return falseFn;
  	}
  	handler = handle[type].bind(this, handler);
  	obj.addEventListener(pEvent[type], handler, false);
  	return handler;
  }

  function removePointerListener(obj, type, handler) {
  	if (!pEvent[type]) {
  		console.warn('wrong event specified:', type);
  		return;
  	}
  	obj.removeEventListener(pEvent[type], handler, false);
  }

  function _globalPointerDown(e) {
  	_pointers[e.pointerId] = e;
  }

  function _globalPointerMove(e) {
  	if (_pointers[e.pointerId]) {
  		_pointers[e.pointerId] = e;
  	}
  }

  function _globalPointerUp(e) {
  	delete _pointers[e.pointerId];
  }

  function _addPointerDocListener() {
  	// need to keep track of what pointers and how many are active to provide e.touches emulation
  	if (!_pointerDocListener) {
  		// we listen document as any drags that end by moving the touch off the screen get fired there
  		document.addEventListener(POINTER_DOWN, _globalPointerDown, true);
  		document.addEventListener(POINTER_MOVE, _globalPointerMove, true);
  		document.addEventListener(POINTER_UP, _globalPointerUp, true);
  		document.addEventListener(POINTER_CANCEL, _globalPointerUp, true);

  		_pointerDocListener = true;
  	}
  }

  function _handlePointer(handler, e) {
  	if (e.pointerType === (e.MSPOINTER_TYPE_MOUSE || 'mouse')) { return; }

  	e.touches = [];
  	for (var i in _pointers) {
  		e.touches.push(_pointers[i]);
  	}
  	e.changedTouches = [e];

  	handler(e);
  }

  function _onPointerStart(handler, e) {
  	// IE10 specific: MsTouch needs preventDefault. See #2000
  	if (e.MSPOINTER_TYPE_TOUCH && e.pointerType === e.MSPOINTER_TYPE_TOUCH) {
  		preventDefault(e);
  	}
  	_handlePointer(handler, e);
  }

  /*
   * Extends the event handling code with double tap support for mobile browsers.
   *
   * Note: currently most browsers fire native dblclick, with only a few exceptions
   * (see https://github.com/Leaflet/Leaflet/issues/7012#issuecomment-595087386)
   */

  function makeDblclick(event) {
  	// in modern browsers `type` cannot be just overridden:
  	// https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Errors/Getter_only
  	var newEvent = {},
  	    prop, i;
  	for (i in event) {
  		prop = event[i];
  		newEvent[i] = prop && prop.bind ? prop.bind(event) : prop;
  	}
  	event = newEvent;
  	newEvent.type = 'dblclick';
  	newEvent.detail = 2;
  	newEvent.isTrusted = false;
  	newEvent._simulated = true; // for debug purposes
  	return newEvent;
  }

  var delay = 200;
  function addDoubleTapListener(obj, handler) {
  	// Most browsers handle double tap natively
  	obj.addEventListener('dblclick', handler);

  	// On some platforms the browser doesn't fire native dblclicks for touch events.
  	// It seems that in all such cases `detail` property of `click` event is always `1`.
  	// So here we rely on that fact to avoid excessive 'dblclick' simulation when not needed.
  	var last = 0,
  	    detail;
  	function simDblclick(e) {
  		if (e.detail !== 1) {
  			detail = e.detail; // keep in sync to avoid false dblclick in some cases
  			return;
  		}

  		if (e.pointerType === 'mouse' ||
  			(e.sourceCapabilities && !e.sourceCapabilities.firesTouchEvents)) {

  			return;
  		}

  		// When clicking on an <input>, the browser generates a click on its
  		// <label> (and vice versa) triggering two clicks in quick succession.
  		// This ignores clicks on elements which are a label with a 'for'
  		// attribute (or children of such a label), but not children of
  		// a <input>.
  		var path = getPropagationPath(e);
  		if (path.some(function (el) {
  			return el instanceof HTMLLabelElement && el.attributes.for;
  		}) &&
  			!path.some(function (el) {
  				return (
  					el instanceof HTMLInputElement ||
  					el instanceof HTMLSelectElement
  				);
  			})
  		) {
  			return;
  		}

  		var now = Date.now();
  		if (now - last <= delay) {
  			detail++;
  			if (detail === 2) {
  				handler(makeDblclick(e));
  			}
  		} else {
  			detail = 1;
  		}
  		last = now;
  	}

  	obj.addEventListener('click', simDblclick);

  	return {
  		dblclick: handler,
  		simDblclick: simDblclick
  	};
  }

  function removeDoubleTapListener(obj, handlers) {
  	obj.removeEventListener('dblclick', handlers.dblclick);
  	obj.removeEventListener('click', handlers.simDblclick);
  }

  /*
   * @namespace DomUtil
   *
   * Utility functions to work with the [DOM](https://developer.mozilla.org/docs/Web/API/Document_Object_Model)
   * tree, used by Leaflet internally.
   *
   * Most functions expecting or returning a `HTMLElement` also work for
   * SVG elements. The only difference is that classes refer to CSS classes
   * in HTML and SVG classes in SVG.
   */


  // @property TRANSFORM: String
  // Vendor-prefixed transform style name (e.g. `'webkitTransform'` for WebKit).
  var TRANSFORM = testProp(
  	['transform', 'webkitTransform', 'OTransform', 'MozTransform', 'msTransform']);

  // webkitTransition comes first because some browser versions that drop vendor prefix don't do
  // the same for the transitionend event, in particular the Android 4.1 stock browser

  // @property TRANSITION: String
  // Vendor-prefixed transition style name.
  var TRANSITION = testProp(
  	['webkitTransition', 'transition', 'OTransition', 'MozTransition', 'msTransition']);

  // @property TRANSITION_END: String
  // Vendor-prefixed transitionend event name.
  var TRANSITION_END =
  	TRANSITION === 'webkitTransition' || TRANSITION === 'OTransition' ? TRANSITION + 'End' : 'transitionend';


  // @function get(id: String|HTMLElement): HTMLElement
  // Returns an element given its DOM id, or returns the element itself
  // if it was passed directly.
  function get(id) {
  	return typeof id === 'string' ? document.getElementById(id) : id;
  }

  // @function getStyle(el: HTMLElement, styleAttrib: String): String
  // Returns the value for a certain style attribute on an element,
  // including computed values or values set through CSS.
  function getStyle(el, style) {
  	var value = el.style[style] || (el.currentStyle && el.currentStyle[style]);

  	if ((!value || value === 'auto') && document.defaultView) {
  		var css = document.defaultView.getComputedStyle(el, null);
  		value = css ? css[style] : null;
  	}
  	return value === 'auto' ? null : value;
  }

  // @function create(tagName: String, className?: String, container?: HTMLElement): HTMLElement
  // Creates an HTML element with `tagName`, sets its class to `className`, and optionally appends it to `container` element.
  function create$1(tagName, className, container) {
  	var el = document.createElement(tagName);
  	el.className = className || '';

  	if (container) {
  		container.appendChild(el);
  	}
  	return el;
  }

  // @function remove(el: HTMLElement)
  // Removes `el` from its parent element
  function remove(el) {
  	var parent = el.parentNode;
  	if (parent) {
  		parent.removeChild(el);
  	}
  }

  // @function empty(el: HTMLElement)
  // Removes all of `el`'s children elements from `el`
  function empty(el) {
  	while (el.firstChild) {
  		el.removeChild(el.firstChild);
  	}
  }

  // @function toFront(el: HTMLElement)
  // Makes `el` the last child of its parent, so it renders in front of the other children.
  function toFront(el) {
  	var parent = el.parentNode;
  	if (parent && parent.lastChild !== el) {
  		parent.appendChild(el);
  	}
  }

  // @function toBack(el: HTMLElement)
  // Makes `el` the first child of its parent, so it renders behind the other children.
  function toBack(el) {
  	var parent = el.parentNode;
  	if (parent && parent.firstChild !== el) {
  		parent.insertBefore(el, parent.firstChild);
  	}
  }

  // @function hasClass(el: HTMLElement, name: String): Boolean
  // Returns `true` if the element's class attribute contains `name`.
  function hasClass(el, name) {
  	if (el.classList !== undefined) {
  		return el.classList.contains(name);
  	}
  	var className = getClass(el);
  	return className.length > 0 && new RegExp('(^|\\s)' + name + '(\\s|$)').test(className);
  }

  // @function addClass(el: HTMLElement, name: String)
  // Adds `name` to the element's class attribute.
  function addClass(el, name) {
  	if (el.classList !== undefined) {
  		var classes = splitWords(name);
  		for (var i = 0, len = classes.length; i < len; i++) {
  			el.classList.add(classes[i]);
  		}
  	} else if (!hasClass(el, name)) {
  		var className = getClass(el);
  		setClass(el, (className ? className + ' ' : '') + name);
  	}
  }

  // @function removeClass(el: HTMLElement, name: String)
  // Removes `name` from the element's class attribute.
  function removeClass(el, name) {
  	if (el.classList !== undefined) {
  		el.classList.remove(name);
  	} else {
  		setClass(el, trim((' ' + getClass(el) + ' ').replace(' ' + name + ' ', ' ')));
  	}
  }

  // @function setClass(el: HTMLElement, name: String)
  // Sets the element's class.
  function setClass(el, name) {
  	if (el.className.baseVal === undefined) {
  		el.className = name;
  	} else {
  		// in case of SVG element
  		el.className.baseVal = name;
  	}
  }

  // @function getClass(el: HTMLElement): String
  // Returns the element's class.
  function getClass(el) {
  	// Check if the element is an SVGElementInstance and use the correspondingElement instead
  	// (Required for linked SVG elements in IE11.)
  	if (el.correspondingElement) {
  		el = el.correspondingElement;
  	}
  	return el.className.baseVal === undefined ? el.className : el.className.baseVal;
  }

  // @function setOpacity(el: HTMLElement, opacity: Number)
  // Set the opacity of an element (including old IE support).
  // `opacity` must be a number from `0` to `1`.
  function setOpacity(el, value) {
  	if ('opacity' in el.style) {
  		el.style.opacity = value;
  	} else if ('filter' in el.style) {
  		_setOpacityIE(el, value);
  	}
  }

  function _setOpacityIE(el, value) {
  	var filter = false,
  	    filterName = 'DXImageTransform.Microsoft.Alpha';

  	// filters collection throws an error if we try to retrieve a filter that doesn't exist
  	try {
  		filter = el.filters.item(filterName);
  	} catch (e) {
  		// don't set opacity to 1 if we haven't already set an opacity,
  		// it isn't needed and breaks transparent pngs.
  		if (value === 1) { return; }
  	}

  	value = Math.round(value * 100);

  	if (filter) {
  		filter.Enabled = (value !== 100);
  		filter.Opacity = value;
  	} else {
  		el.style.filter += ' progid:' + filterName + '(opacity=' + value + ')';
  	}
  }

  // @function testProp(props: String[]): String|false
  // Goes through the array of style names and returns the first name
  // that is a valid style name for an element. If no such name is found,
  // it returns false. Useful for vendor-prefixed styles like `transform`.
  function testProp(props) {
  	var style = document.documentElement.style;

  	for (var i = 0; i < props.length; i++) {
  		if (props[i] in style) {
  			return props[i];
  		}
  	}
  	return false;
  }

  // @function setTransform(el: HTMLElement, offset: Point, scale?: Number)
  // Resets the 3D CSS transform of `el` so it is translated by `offset` pixels
  // and optionally scaled by `scale`. Does not have an effect if the
  // browser doesn't support 3D CSS transforms.
  function setTransform(el, offset, scale) {
  	var pos = offset || new Point(0, 0);

  	el.style[TRANSFORM] =
  		(Browser.ie3d ?
  			'translate(' + pos.x + 'px,' + pos.y + 'px)' :
  			'translate3d(' + pos.x + 'px,' + pos.y + 'px,0)') +
  		(scale ? ' scale(' + scale + ')' : '');
  }

  // @function setPosition(el: HTMLElement, position: Point)
  // Sets the position of `el` to coordinates specified by `position`,
  // using CSS translate or top/left positioning depending on the browser
  // (used by Leaflet internally to position its layers).
  function setPosition(el, point) {

  	/*eslint-disable */
  	el._leaflet_pos = point;
  	/* eslint-enable */

  	if (Browser.any3d) {
  		setTransform(el, point);
  	} else {
  		el.style.left = point.x + 'px';
  		el.style.top = point.y + 'px';
  	}
  }

  // @function getPosition(el: HTMLElement): Point
  // Returns the coordinates of an element previously positioned with setPosition.
  function getPosition(el) {
  	// this method is only used for elements previously positioned using setPosition,
  	// so it's safe to cache the position for performance

  	return el._leaflet_pos || new Point(0, 0);
  }

  // @function disableTextSelection()
  // Prevents the user from generating `selectstart` DOM events, usually generated
  // when the user drags the mouse through a page with text. Used internally
  // by Leaflet to override the behaviour of any click-and-drag interaction on
  // the map. Affects drag interactions on the whole document.

  // @function enableTextSelection()
  // Cancels the effects of a previous [`L.DomUtil.disableTextSelection`](#domutil-disabletextselection).
  var disableTextSelection;
  var enableTextSelection;
  var _userSelect;
  if ('onselectstart' in document) {
  	disableTextSelection = function () {
  		on(window, 'selectstart', preventDefault);
  	};
  	enableTextSelection = function () {
  		off(window, 'selectstart', preventDefault);
  	};
  } else {
  	var userSelectProperty = testProp(
  		['userSelect', 'WebkitUserSelect', 'OUserSelect', 'MozUserSelect', 'msUserSelect']);

  	disableTextSelection = function () {
  		if (userSelectProperty) {
  			var style = document.documentElement.style;
  			_userSelect = style[userSelectProperty];
  			style[userSelectProperty] = 'none';
  		}
  	};
  	enableTextSelection = function () {
  		if (userSelectProperty) {
  			document.documentElement.style[userSelectProperty] = _userSelect;
  			_userSelect = undefined;
  		}
  	};
  }

  // @function disableImageDrag()
  // As [`L.DomUtil.disableTextSelection`](#domutil-disabletextselection), but
  // for `dragstart` DOM events, usually generated when the user drags an image.
  function disableImageDrag() {
  	on(window, 'dragstart', preventDefault);
  }

  // @function enableImageDrag()
  // Cancels the effects of a previous [`L.DomUtil.disableImageDrag`](#domutil-disabletextselection).
  function enableImageDrag() {
  	off(window, 'dragstart', preventDefault);
  }

  var _outlineElement, _outlineStyle;
  // @function preventOutline(el: HTMLElement)
  // Makes the [outline](https://developer.mozilla.org/docs/Web/CSS/outline)
  // of the element `el` invisible. Used internally by Leaflet to prevent
  // focusable elements from displaying an outline when the user performs a
  // drag interaction on them.
  function preventOutline(element) {
  	while (element.tabIndex === -1) {
  		element = element.parentNode;
  	}
  	if (!element.style) { return; }
  	restoreOutline();
  	_outlineElement = element;
  	_outlineStyle = element.style.outlineStyle;
  	element.style.outlineStyle = 'none';
  	on(window, 'keydown', restoreOutline);
  }

  // @function restoreOutline()
  // Cancels the effects of a previous [`L.DomUtil.preventOutline`]().
  function restoreOutline() {
  	if (!_outlineElement) { return; }
  	_outlineElement.style.outlineStyle = _outlineStyle;
  	_outlineElement = undefined;
  	_outlineStyle = undefined;
  	off(window, 'keydown', restoreOutline);
  }

  // @function getSizedParentNode(el: HTMLElement): HTMLElement
  // Finds the closest parent node which size (width and height) is not null.
  function getSizedParentNode(element) {
  	do {
  		element = element.parentNode;
  	} while ((!element.offsetWidth || !element.offsetHeight) && element !== document.body);
  	return element;
  }

  // @function getScale(el: HTMLElement): Object
  // Computes the CSS scale currently applied on the element.
  // Returns an object with `x` and `y` members as horizontal and vertical scales respectively,
  // and `boundingClientRect` as the result of [`getBoundingClientRect()`](https://developer.mozilla.org/en-US/docs/Web/API/Element/getBoundingClientRect).
  function getScale(element) {
  	var rect = element.getBoundingClientRect(); // Read-only in old browsers.

  	return {
  		x: rect.width / element.offsetWidth || 1,
  		y: rect.height / element.offsetHeight || 1,
  		boundingClientRect: rect
  	};
  }

  var DomUtil = {
    __proto__: null,
    TRANSFORM: TRANSFORM,
    TRANSITION: TRANSITION,
    TRANSITION_END: TRANSITION_END,
    get: get,
    getStyle: getStyle,
    create: create$1,
    remove: remove,
    empty: empty,
    toFront: toFront,
    toBack: toBack,
    hasClass: hasClass,
    addClass: addClass,
    removeClass: removeClass,
    setClass: setClass,
    getClass: getClass,
    setOpacity: setOpacity,
    testProp: testProp,
    setTransform: setTransform,
    setPosition: setPosition,
    getPosition: getPosition,
    get disableTextSelection () { return disableTextSelection; },
    get enableTextSelection () { return enableTextSelection; },
    disableImageDrag: disableImageDrag,
    enableImageDrag: enableImageDrag,
    preventOutline: preventOutline,
    restoreOutline: restoreOutline,
    getSizedParentNode: getSizedParentNode,
    getScale: getScale
  };

  /*
   * @namespace DomEvent
   * Utility functions to work with the [DOM events](https://developer.mozilla.org/docs/Web/API/Event), used by Leaflet internally.
   */

  // Inspired by John Resig, Dean Edwards and YUI addEvent implementations.

  // @function on(el: HTMLElement, types: String, fn: Function, context?: Object): this
  // Adds a listener function (`fn`) to a particular DOM event type of the
  // element `el`. You can optionally specify the context of the listener
  // (object the `this` keyword will point to). You can also pass several
  // space-separated types (e.g. `'click dblclick'`).

  // @alternative
  // @function on(el: HTMLElement, eventMap: Object, context?: Object): this
  // Adds a set of type/listener pairs, e.g. `{click: onClick, mousemove: onMouseMove}`
  function on(obj, types, fn, context) {

  	if (types && typeof types === 'object') {
  		for (var type in types) {
  			addOne(obj, type, types[type], fn);
  		}
  	} else {
  		types = splitWords(types);

  		for (var i = 0, len = types.length; i < len; i++) {
  			addOne(obj, types[i], fn, context);
  		}
  	}

  	return this;
  }

  var eventsKey = '_leaflet_events';

  // @function off(el: HTMLElement, types: String, fn: Function, context?: Object): this
  // Removes a previously added listener function.
  // Note that if you passed a custom context to on, you must pass the same
  // context to `off` in order to remove the listener.

  // @alternative
  // @function off(el: HTMLElement, eventMap: Object, context?: Object): this
  // Removes a set of type/listener pairs, e.g. `{click: onClick, mousemove: onMouseMove}`

  // @alternative
  // @function off(el: HTMLElement, types: String): this
  // Removes all previously added listeners of given types.

  // @alternative
  // @function off(el: HTMLElement): this
  // Removes all previously added listeners from given HTMLElement
  function off(obj, types, fn, context) {

  	if (arguments.length === 1) {
  		batchRemove(obj);
  		delete obj[eventsKey];

  	} else if (types && typeof types === 'object') {
  		for (var type in types) {
  			removeOne(obj, type, types[type], fn);
  		}

  	} else {
  		types = splitWords(types);

  		if (arguments.length === 2) {
  			batchRemove(obj, function (type) {
  				return indexOf(types, type) !== -1;
  			});
  		} else {
  			for (var i = 0, len = types.length; i < len; i++) {
  				removeOne(obj, types[i], fn, context);
  			}
  		}
  	}

  	return this;
  }

  function batchRemove(obj, filterFn) {
  	for (var id in obj[eventsKey]) {
  		var type = id.split(/\d/)[0];
  		if (!filterFn || filterFn(type)) {
  			removeOne(obj, type, null, null, id);
  		}
  	}
  }

  var mouseSubst = {
  	mouseenter: 'mouseover',
  	mouseleave: 'mouseout',
  	wheel: !('onwheel' in window) && 'mousewheel'
  };

  function addOne(obj, type, fn, context) {
  	var id = type + stamp(fn) + (context ? '_' + stamp(context) : '');

  	if (obj[eventsKey] && obj[eventsKey][id]) { return this; }

  	var handler = function (e) {
  		return fn.call(context || obj, e || window.event);
  	};

  	var originalHandler = handler;

  	if (!Browser.touchNative && Browser.pointer && type.indexOf('touch') === 0) {
  		// Needs DomEvent.Pointer.js
  		handler = addPointerListener(obj, type, handler);

  	} else if (Browser.touch && (type === 'dblclick')) {
  		handler = addDoubleTapListener(obj, handler);

  	} else if ('addEventListener' in obj) {

  		if (type === 'touchstart' || type === 'touchmove' || type === 'wheel' ||  type === 'mousewheel') {
  			obj.addEventListener(mouseSubst[type] || type, handler, Browser.passiveEvents ? {passive: false} : false);

  		} else if (type === 'mouseenter' || type === 'mouseleave') {
  			handler = function (e) {
  				e = e || window.event;
  				if (isExternalTarget(obj, e)) {
  					originalHandler(e);
  				}
  			};
  			obj.addEventListener(mouseSubst[type], handler, false);

  		} else {
  			obj.addEventListener(type, originalHandler, false);
  		}

  	} else {
  		obj.attachEvent('on' + type, handler);
  	}

  	obj[eventsKey] = obj[eventsKey] || {};
  	obj[eventsKey][id] = handler;
  }

  function removeOne(obj, type, fn, context, id) {
  	id = id || type + stamp(fn) + (context ? '_' + stamp(context) : '');
  	var handler = obj[eventsKey] && obj[eventsKey][id];

  	if (!handler) { return this; }

  	if (!Browser.touchNative && Browser.pointer && type.indexOf('touch') === 0) {
  		removePointerListener(obj, type, handler);

  	} else if (Browser.touch && (type === 'dblclick')) {
  		removeDoubleTapListener(obj, handler);

  	} else if ('removeEventListener' in obj) {

  		obj.removeEventListener(mouseSubst[type] || type, handler, false);

  	} else {
  		obj.detachEvent('on' + type, handler);
  	}

  	obj[eventsKey][id] = null;
  }

  // @function stopPropagation(ev: DOMEvent): this
  // Stop the given event from propagation to parent elements. Used inside the listener functions:
  // ```js
  // L.DomEvent.on(div, 'click', function (ev) {
  // 	L.DomEvent.stopPropagation(ev);
  // });
  // ```
  function stopPropagation(e) {

  	if (e.stopPropagation) {
  		e.stopPropagation();
  	} else if (e.originalEvent) {  // In case of Leaflet event.
  		e.originalEvent._stopped = true;
  	} else {
  		e.cancelBubble = true;
  	}

  	return this;
  }

  // @function disableScrollPropagation(el: HTMLElement): this
  // Adds `stopPropagation` to the element's `'wheel'` events (plus browser variants).
  function disableScrollPropagation(el) {
  	addOne(el, 'wheel', stopPropagation);
  	return this;
  }

  // @function disableClickPropagation(el: HTMLElement): this
  // Adds `stopPropagation` to the element's `'click'`, `'dblclick'`, `'contextmenu'`,
  // `'mousedown'` and `'touchstart'` events (plus browser variants).
  function disableClickPropagation(el) {
  	on(el, 'mousedown touchstart dblclick contextmenu', stopPropagation);
  	el['_leaflet_disable_click'] = true;
  	return this;
  }

  // @function preventDefault(ev: DOMEvent): this
  // Prevents the default action of the DOM Event `ev` from happening (such as
  // following a link in the href of the a element, or doing a POST request
  // with page reload when a `<form>` is submitted).
  // Use it inside listener functions.
  function preventDefault(e) {
  	if (e.preventDefault) {
  		e.preventDefault();
  	} else {
  		e.returnValue = false;
  	}
  	return this;
  }

  // @function stop(ev: DOMEvent): this
  // Does `stopPropagation` and `preventDefault` at the same time.
  function stop(e) {
  	preventDefault(e);
  	stopPropagation(e);
  	return this;
  }

  // @function getPropagationPath(ev: DOMEvent): Array
  // Compatibility polyfill for [`Event.composedPath()`](https://developer.mozilla.org/en-US/docs/Web/API/Event/composedPath).
  // Returns an array containing the `HTMLElement`s that the given DOM event
  // should propagate to (if not stopped).
  function getPropagationPath(ev) {
  	if (ev.composedPath) {
  		return ev.composedPath();
  	}

  	var path = [];
  	var el = ev.target;

  	while (el) {
  		path.push(el);
  		el = el.parentNode;
  	}
  	return path;
  }


  // @function getMousePosition(ev: DOMEvent, container?: HTMLElement): Point
  // Gets normalized mouse position from a DOM event relative to the
  // `container` (border excluded) or to the whole page if not specified.
  function getMousePosition(e, container) {
  	if (!container) {
  		return new Point(e.clientX, e.clientY);
  	}

  	var scale = getScale(container),
  	    offset = scale.boundingClientRect; // left and top  values are in page scale (like the event clientX/Y)

  	return new Point(
  		// offset.left/top values are in page scale (like clientX/Y),
  		// whereas clientLeft/Top (border width) values are the original values (before CSS scale applies).
  		(e.clientX - offset.left) / scale.x - container.clientLeft,
  		(e.clientY - offset.top) / scale.y - container.clientTop
  	);
  }


  //  except , Safari and
  // We need double the scroll pixels (see #7403 and #4538) for all Browsers
  // except OSX (Mac) -> 3x, Chrome running on Linux 1x

  var wheelPxFactor =
  	(Browser.linux && Browser.chrome) ? window.devicePixelRatio :
  	Browser.mac ? window.devicePixelRatio * 3 :
  	window.devicePixelRatio > 0 ? 2 * window.devicePixelRatio : 1;
  // @function getWheelDelta(ev: DOMEvent): Number
  // Gets normalized wheel delta from a wheel DOM event, in vertical
  // pixels scrolled (negative if scrolling down).
  // Events from pointing devices without precise scrolling are mapped to
  // a best guess of 60 pixels.
  function getWheelDelta(e) {
  	return (Browser.edge) ? e.wheelDeltaY / 2 : // Don't trust window-geometry-based delta
  	       (e.deltaY && e.deltaMode === 0) ? -e.deltaY / wheelPxFactor : // Pixels
  	       (e.deltaY && e.deltaMode === 1) ? -e.deltaY * 20 : // Lines
  	       (e.deltaY && e.deltaMode === 2) ? -e.deltaY * 60 : // Pages
  	       (e.deltaX || e.deltaZ) ? 0 :	// Skip horizontal/depth wheel events
  	       e.wheelDelta ? (e.wheelDeltaY || e.wheelDelta) / 2 : // Legacy IE pixels
  	       (e.detail && Math.abs(e.detail) < 32765) ? -e.detail * 20 : // Legacy Moz lines
  	       e.detail ? e.detail / -32765 * 60 : // Legacy Moz pages
  	       0;
  }

  // check if element really left/entered the event target (for mouseenter/mouseleave)
  function isExternalTarget(el, e) {

  	var related = e.relatedTarget;

  	if (!related) { return true; }

  	try {
  		while (related && (related !== el)) {
  			related = related.parentNode;
  		}
  	} catch (err) {
  		return false;
  	}
  	return (related !== el);
  }

  var DomEvent = {
    __proto__: null,
    on: on,
    off: off,
    stopPropagation: stopPropagation,
    disableScrollPropagation: disableScrollPropagation,
    disableClickPropagation: disableClickPropagation,
    preventDefault: preventDefault,
    stop: stop,
    getPropagationPath: getPropagationPath,
    getMousePosition: getMousePosition,
    getWheelDelta: getWheelDelta,
    isExternalTarget: isExternalTarget,
    addListener: on,
    removeListener: off
  };

  /*
   * @class PosAnimation
   * @aka L.PosAnimation
   * @inherits Evented
   * Used internally for panning animations, utilizing CSS3 Transitions for modern browsers and a timer fallback for IE6-9.
   *
   * @example
   * ```js
   * var myPositionMarker = L.marker([48.864716, 2.294694]).addTo(map);
   *
   * myPositionMarker.on("click", function() {
   * 	var pos = map.latLngToLayerPoint(myPositionMarker.getLatLng());
   * 	pos.y -= 25;
   * 	var fx = new L.PosAnimation();
   *
   * 	fx.once('end',function() {
   * 		pos.y += 25;
   * 		fx.run(myPositionMarker._icon, pos, 0.8);
   * 	});
   *
   * 	fx.run(myPositionMarker._icon, pos, 0.3);
   * });
   *
   * ```
   *
   * @constructor L.PosAnimation()
   * Creates a `PosAnimation` object.
   *
   */

  var PosAnimation = Evented.extend({

  	// @method run(el: HTMLElement, newPos: Point, duration?: Number, easeLinearity?: Number)
  	// Run an animation of a given element to a new position, optionally setting
  	// duration in seconds (`0.25` by default) and easing linearity factor (3rd
  	// argument of the [cubic bezier curve](https://cubic-bezier.com/#0,0,.5,1),
  	// `0.5` by default).
  	run: function (el, newPos, duration, easeLinearity) {
  		this.stop();

  		this._el = el;
  		this._inProgress = true;
  		this._duration = duration || 0.25;
  		this._easeOutPower = 1 / Math.max(easeLinearity || 0.5, 0.2);

  		this._startPos = getPosition(el);
  		this._offset = newPos.subtract(this._startPos);
  		this._startTime = +new Date();

  		// @event start: Event
  		// Fired when the animation starts
  		this.fire('start');

  		this._animate();
  	},

  	// @method stop()
  	// Stops the animation (if currently running).
  	stop: function () {
  		if (!this._inProgress) { return; }

  		this._step(true);
  		this._complete();
  	},

  	_animate: function () {
  		// animation loop
  		this._animId = requestAnimFrame(this._animate, this);
  		this._step();
  	},

  	_step: function (round) {
  		var elapsed = (+new Date()) - this._startTime,
  		    duration = this._duration * 1000;

  		if (elapsed < duration) {
  			this._runFrame(this._easeOut(elapsed / duration), round);
  		} else {
  			this._runFrame(1);
  			this._complete();
  		}
  	},

  	_runFrame: function (progress, round) {
  		var pos = this._startPos.add(this._offset.multiplyBy(progress));
  		if (round) {
  			pos._round();
  		}
  		setPosition(this._el, pos);

  		// @event step: Event
  		// Fired continuously during the animation.
  		this.fire('step');
  	},

  	_complete: function () {
  		cancelAnimFrame(this._animId);

  		this._inProgress = false;
  		// @event end: Event
  		// Fired when the animation ends.
  		this.fire('end');
  	},

  	_easeOut: function (t) {
  		return 1 - Math.pow(1 - t, this._easeOutPower);
  	}
  });

  /*
   * @class Map
   * @aka L.Map
   * @inherits Evented
   *
   * The central class of the API — it is used to create a map on a page and manipulate it.
   *
   * @example
   *
   * ```js
   * // initialize the map on the "map" div with a given center and zoom
   * var map = L.map('map', {
   * 	center: [51.505, -0.09],
   * 	zoom: 13
   * });
   * ```
   *
   */

  var Map = Evented.extend({

  	options: {
  		// @section Map State Options
  		// @option crs: CRS = L.CRS.EPSG3857
  		// The [Coordinate Reference System](#crs) to use. Don't change this if you're not
  		// sure what it means.
  		crs: EPSG3857,

  		// @option center: LatLng = undefined
  		// Initial geographic center of the map
  		center: undefined,

  		// @option zoom: Number = undefined
  		// Initial map zoom level
  		zoom: undefined,

  		// @option minZoom: Number = *
  		// Minimum zoom level of the map.
  		// If not specified and at least one `GridLayer` or `TileLayer` is in the map,
  		// the lowest of their `minZoom` options will be used instead.
  		minZoom: undefined,

  		// @option maxZoom: Number = *
  		// Maximum zoom level of the map.
  		// If not specified and at least one `GridLayer` or `TileLayer` is in the map,
  		// the highest of their `maxZoom` options will be used instead.
  		maxZoom: undefined,

  		// @option layers: Layer[] = []
  		// Array of layers that will be added to the map initially
  		layers: [],

  		// @option maxBounds: LatLngBounds = null
  		// When this option is set, the map restricts the view to the given
  		// geographical bounds, bouncing the user back if the user tries to pan
  		// outside the view. To set the restriction dynamically, use
  		// [`setMaxBounds`](#map-setmaxbounds) method.
  		maxBounds: undefined,

  		// @option renderer: Renderer = *
  		// The default method for drawing vector layers on the map. `L.SVG`
  		// or `L.Canvas` by default depending on browser support.
  		renderer: undefined,


  		// @section Animation Options
  		// @option zoomAnimation: Boolean = true
  		// Whether the map zoom animation is enabled. By default it's enabled
  		// in all browsers that support CSS3 Transitions except Android.
  		zoomAnimation: true,

  		// @option zoomAnimationThreshold: Number = 4
  		// Won't animate zoom if the zoom difference exceeds this value.
  		zoomAnimationThreshold: 4,

  		// @option fadeAnimation: Boolean = true
  		// Whether the tile fade animation is enabled. By default it's enabled
  		// in all browsers that support CSS3 Transitions except Android.
  		fadeAnimation: true,

  		// @option markerZoomAnimation: Boolean = true
  		// Whether markers animate their zoom with the zoom animation, if disabled
  		// they will disappear for the length of the animation. By default it's
  		// enabled in all browsers that support CSS3 Transitions except Android.
  		markerZoomAnimation: true,

  		// @option transform3DLimit: Number = 2^23
  		// Defines the maximum size of a CSS translation transform. The default
  		// value should not be changed unless a web browser positions layers in
  		// the wrong place after doing a large `panBy`.
  		transform3DLimit: 8388608, // Precision limit of a 32-bit float

  		// @section Interaction Options
  		// @option zoomSnap: Number = 1
  		// Forces the map's zoom level to always be a multiple of this, particularly
  		// right after a [`fitBounds()`](#map-fitbounds) or a pinch-zoom.
  		// By default, the zoom level snaps to the nearest integer; lower values
  		// (e.g. `0.5` or `0.1`) allow for greater granularity. A value of `0`
  		// means the zoom level will not be snapped after `fitBounds` or a pinch-zoom.
  		zoomSnap: 1,

  		// @option zoomDelta: Number = 1
  		// Controls how much the map's zoom level will change after a
  		// [`zoomIn()`](#map-zoomin), [`zoomOut()`](#map-zoomout), pressing `+`
  		// or `-` on the keyboard, or using the [zoom controls](#control-zoom).
  		// Values smaller than `1` (e.g. `0.5`) allow for greater granularity.
  		zoomDelta: 1,

  		// @option trackResize: Boolean = true
  		// Whether the map automatically handles browser window resize to update itself.
  		trackResize: true
  	},

  	initialize: function (id, options) { // (HTMLElement or String, Object)
  		options = setOptions(this, options);

  		// Make sure to assign internal flags at the beginning,
  		// to avoid inconsistent state in some edge cases.
  		this._handlers = [];
  		this._layers = {};
  		this._zoomBoundLayers = {};
  		this._sizeChanged = true;

  		this._initContainer(id);
  		this._initLayout();

  		// hack for https://github.com/Leaflet/Leaflet/issues/1980
  		this._onResize = bind(this._onResize, this);

  		this._initEvents();

  		if (options.maxBounds) {
  			this.setMaxBounds(options.maxBounds);
  		}

  		if (options.zoom !== undefined) {
  			this._zoom = this._limitZoom(options.zoom);
  		}

  		if (options.center && options.zoom !== undefined) {
  			this.setView(toLatLng(options.center), options.zoom, {reset: true});
  		}

  		this.callInitHooks();

  		// don't animate on browsers without hardware-accelerated transitions or old Android/Opera
  		this._zoomAnimated = TRANSITION && Browser.any3d && !Browser.mobileOpera &&
  				this.options.zoomAnimation;

  		// zoom transitions run with the same duration for all layers, so if one of transitionend events
  		// happens after starting zoom animation (propagating to the map pane), we know that it ended globally
  		if (this._zoomAnimated) {
  			this._createAnimProxy();
  			on(this._proxy, TRANSITION_END, this._catchTransitionEnd, this);
  		}

  		this._addLayers(this.options.layers);
  	},


  	// @section Methods for modifying map state

  	// @method setView(center: LatLng, zoom: Number, options?: Zoom/pan options): this
  	// Sets the view of the map (geographical center and zoom) with the given
  	// animation options.
  	setView: function (center, zoom, options) {

  		zoom = zoom === undefined ? this._zoom : this._limitZoom(zoom);
  		center = this._limitCenter(toLatLng(center), zoom, this.options.maxBounds);
  		options = options || {};

  		this._stop();

  		if (this._loaded && !options.reset && options !== true) {

  			if (options.animate !== undefined) {
  				options.zoom = extend({animate: options.animate}, options.zoom);
  				options.pan = extend({animate: options.animate, duration: options.duration}, options.pan);
  			}

  			// try animating pan or zoom
  			var moved = (this._zoom !== zoom) ?
  				this._tryAnimatedZoom && this._tryAnimatedZoom(center, zoom, options.zoom) :
  				this._tryAnimatedPan(center, options.pan);

  			if (moved) {
  				// prevent resize handler call, the view will refresh after animation anyway
  				clearTimeout(this._sizeTimer);
  				return this;
  			}
  		}

  		// animation didn't start, just reset the map view
  		this._resetView(center, zoom, options.pan && options.pan.noMoveStart);

  		return this;
  	},

  	// @method setZoom(zoom: Number, options?: Zoom/pan options): this
  	// Sets the zoom of the map.
  	setZoom: function (zoom, options) {
  		if (!this._loaded) {
  			this._zoom = zoom;
  			return this;
  		}
  		return this.setView(this.getCenter(), zoom, {zoom: options});
  	},

  	// @method zoomIn(delta?: Number, options?: Zoom options): this
  	// Increases the zoom of the map by `delta` ([`zoomDelta`](#map-zoomdelta) by default).
  	zoomIn: function (delta, options) {
  		delta = delta || (Browser.any3d ? this.options.zoomDelta : 1);
  		return this.setZoom(this._zoom + delta, options);
  	},

  	// @method zoomOut(delta?: Number, options?: Zoom options): this
  	// Decreases the zoom of the map by `delta` ([`zoomDelta`](#map-zoomdelta) by default).
  	zoomOut: function (delta, options) {
  		delta = delta || (Browser.any3d ? this.options.zoomDelta : 1);
  		return this.setZoom(this._zoom - delta, options);
  	},

  	// @method setZoomAround(latlng: LatLng, zoom: Number, options: Zoom options): this
  	// Zooms the map while keeping a specified geographical point on the map
  	// stationary (e.g. used internally for scroll zoom and double-click zoom).
  	// @alternative
  	// @method setZoomAround(offset: Point, zoom: Number, options: Zoom options): this
  	// Zooms the map while keeping a specified pixel on the map (relative to the top-left corner) stationary.
  	setZoomAround: function (latlng, zoom, options) {
  		var scale = this.getZoomScale(zoom),
  		    viewHalf = this.getSize().divideBy(2),
  		    containerPoint = latlng instanceof Point ? latlng : this.latLngToContainerPoint(latlng),

  		    centerOffset = containerPoint.subtract(viewHalf).multiplyBy(1 - 1 / scale),
  		    newCenter = this.containerPointToLatLng(viewHalf.add(centerOffset));

  		return this.setView(newCenter, zoom, {zoom: options});
  	},

  	_getBoundsCenterZoom: function (bounds, options) {

  		options = options || {};
  		bounds = bounds.getBounds ? bounds.getBounds() : toLatLngBounds(bounds);

  		var paddingTL = toPoint(options.paddingTopLeft || options.padding || [0, 0]),
  		    paddingBR = toPoint(options.paddingBottomRight || options.padding || [0, 0]),

  		    zoom = this.getBoundsZoom(bounds, false, paddingTL.add(paddingBR));

  		zoom = (typeof options.maxZoom === 'number') ? Math.min(options.maxZoom, zoom) : zoom;

  		if (zoom === Infinity) {
  			return {
  				center: bounds.getCenter(),
  				zoom: zoom
  			};
  		}

  		var paddingOffset = paddingBR.subtract(paddingTL).divideBy(2),

  		    swPoint = this.project(bounds.getSouthWest(), zoom),
  		    nePoint = this.project(bounds.getNorthEast(), zoom),
  		    center = this.unproject(swPoint.add(nePoint).divideBy(2).add(paddingOffset), zoom);

  		return {
  			center: center,
  			zoom: zoom
  		};
  	},

  	// @method fitBounds(bounds: LatLngBounds, options?: fitBounds options): this
  	// Sets a map view that contains the given geographical bounds with the
  	// maximum zoom level possible.
  	fitBounds: function (bounds, options) {

  		bounds = toLatLngBounds(bounds);

  		if (!bounds.isValid()) {
  			throw new Error('Bounds are not valid.');
  		}

  		var target = this._getBoundsCenterZoom(bounds, options);
  		return this.setView(target.center, target.zoom, options);
  	},

  	// @method fitWorld(options?: fitBounds options): this
  	// Sets a map view that mostly contains the whole world with the maximum
  	// zoom level possible.
  	fitWorld: function (options) {
  		return this.fitBounds([[-90, -180], [90, 180]], options);
  	},

  	// @method panTo(latlng: LatLng, options?: Pan options): this
  	// Pans the map to a given center.
  	panTo: function (center, options) { // (LatLng)
  		return this.setView(center, this._zoom, {pan: options});
  	},

  	// @method panBy(offset: Point, options?: Pan options): this
  	// Pans the map by a given number of pixels (animated).
  	panBy: function (offset, options) {
  		offset = toPoint(offset).round();
  		options = options || {};

  		if (!offset.x && !offset.y) {
  			return this.fire('moveend');
  		}
  		// If we pan too far, Chrome gets issues with tiles
  		// and makes them disappear or appear in the wrong place (slightly offset) #2602
  		if (options.animate !== true && !this.getSize().contains(offset)) {
  			this._resetView(this.unproject(this.project(this.getCenter()).add(offset)), this.getZoom());
  			return this;
  		}

  		if (!this._panAnim) {
  			this._panAnim = new PosAnimation();

  			this._panAnim.on({
  				'step': this._onPanTransitionStep,
  				'end': this._onPanTransitionEnd
  			}, this);
  		}

  		// don't fire movestart if animating inertia
  		if (!options.noMoveStart) {
  			this.fire('movestart');
  		}

  		// animate pan unless animate: false specified
  		if (options.animate !== false) {
  			addClass(this._mapPane, 'leaflet-pan-anim');

  			var newPos = this._getMapPanePos().subtract(offset).round();
  			this._panAnim.run(this._mapPane, newPos, options.duration || 0.25, options.easeLinearity);
  		} else {
  			this._rawPanBy(offset);
  			this.fire('move').fire('moveend');
  		}

  		return this;
  	},

  	// @method flyTo(latlng: LatLng, zoom?: Number, options?: Zoom/pan options): this
  	// Sets the view of the map (geographical center and zoom) performing a smooth
  	// pan-zoom animation.
  	flyTo: function (targetCenter, targetZoom, options) {

  		options = options || {};
  		if (options.animate === false || !Browser.any3d) {
  			return this.setView(targetCenter, targetZoom, options);
  		}

  		this._stop();

  		var from = this.project(this.getCenter()),
  		    to = this.project(targetCenter),
  		    size = this.getSize(),
  		    startZoom = this._zoom;

  		targetCenter = toLatLng(targetCenter);
  		targetZoom = targetZoom === undefined ? startZoom : targetZoom;

  		var w0 = Math.max(size.x, size.y),
  		    w1 = w0 * this.getZoomScale(startZoom, targetZoom),
  		    u1 = (to.distanceTo(from)) || 1,
  		    rho = 1.42,
  		    rho2 = rho * rho;

  		function r(i) {
  			var s1 = i ? -1 : 1,
  			    s2 = i ? w1 : w0,
  			    t1 = w1 * w1 - w0 * w0 + s1 * rho2 * rho2 * u1 * u1,
  			    b1 = 2 * s2 * rho2 * u1,
  			    b = t1 / b1,
  			    sq = Math.sqrt(b * b + 1) - b;

  			    // workaround for floating point precision bug when sq = 0, log = -Infinite,
  			    // thus triggering an infinite loop in flyTo
  			    var log = sq < 0.000000001 ? -18 : Math.log(sq);

  			return log;
  		}

  		function sinh(n) { return (Math.exp(n) - Math.exp(-n)) / 2; }
  		function cosh(n) { return (Math.exp(n) + Math.exp(-n)) / 2; }
  		function tanh(n) { return sinh(n) / cosh(n); }

  		var r0 = r(0);

  		function w(s) { return w0 * (cosh(r0) / cosh(r0 + rho * s)); }
  		function u(s) { return w0 * (cosh(r0) * tanh(r0 + rho * s) - sinh(r0)) / rho2; }

  		function easeOut(t) { return 1 - Math.pow(1 - t, 1.5); }

  		var start = Date.now(),
  		    S = (r(1) - r0) / rho,
  		    duration = options.duration ? 1000 * options.duration : 1000 * S * 0.8;

  		function frame() {
  			var t = (Date.now() - start) / duration,
  			    s = easeOut(t) * S;

  			if (t <= 1) {
  				this._flyToFrame = requestAnimFrame(frame, this);

  				this._move(
  					this.unproject(from.add(to.subtract(from).multiplyBy(u(s) / u1)), startZoom),
  					this.getScaleZoom(w0 / w(s), startZoom),
  					{flyTo: true});

  			} else {
  				this
  					._move(targetCenter, targetZoom)
  					._moveEnd(true);
  			}
  		}

  		this._moveStart(true, options.noMoveStart);

  		frame.call(this);
  		return this;
  	},

  	// @method flyToBounds(bounds: LatLngBounds, options?: fitBounds options): this
  	// Sets the view of the map with a smooth animation like [`flyTo`](#map-flyto),
  	// but takes a bounds parameter like [`fitBounds`](#map-fitbounds).
  	flyToBounds: function (bounds, options) {
  		var target = this._getBoundsCenterZoom(bounds, options);
  		return this.flyTo(target.center, target.zoom, options);
  	},

  	// @method setMaxBounds(bounds: LatLngBounds): this
  	// Restricts the map view to the given bounds (see the [maxBounds](#map-maxbounds) option).
  	setMaxBounds: function (bounds) {
  		bounds = toLatLngBounds(bounds);

  		if (this.listens('moveend', this._panInsideMaxBounds)) {
  			this.off('moveend', this._panInsideMaxBounds);
  		}

  		if (!bounds.isValid()) {
  			this.options.maxBounds = null;
  			return this;
  		}

  		this.options.maxBounds = bounds;

  		if (this._loaded) {
  			this._panInsideMaxBounds();
  		}

  		return this.on('moveend', this._panInsideMaxBounds);
  	},

  	// @method setMinZoom(zoom: Number): this
  	// Sets the lower limit for the available zoom levels (see the [minZoom](#map-minzoom) option).
  	setMinZoom: function (zoom) {
  		var oldZoom = this.options.minZoom;
  		this.options.minZoom = zoom;

  		if (this._loaded && oldZoom !== zoom) {
  			this.fire('zoomlevelschange');

  			if (this.getZoom() < this.options.minZoom) {
  				return this.setZoom(zoom);
  			}
  		}

  		return this;
  	},

  	// @method setMaxZoom(zoom: Number): this
  	// Sets the upper limit for the available zoom levels (see the [maxZoom](#map-maxzoom) option).
  	setMaxZoom: function (zoom) {
  		var oldZoom = this.options.maxZoom;
  		this.options.maxZoom = zoom;

  		if (this._loaded && oldZoom !== zoom) {
  			this.fire('zoomlevelschange');

  			if (this.getZoom() > this.options.maxZoom) {
  				return this.setZoom(zoom);
  			}
  		}

  		return this;
  	},

  	// @method panInsideBounds(bounds: LatLngBounds, options?: Pan options): this
  	// Pans the map to the closest view that would lie inside the given bounds (if it's not already), controlling the animation using the options specific, if any.
  	panInsideBounds: function (bounds, options) {
  		this._enforcingBounds = true;
  		var center = this.getCenter(),
  		    newCenter = this._limitCenter(center, this._zoom, toLatLngBounds(bounds));

  		if (!center.equals(newCenter)) {
  			this.panTo(newCenter, options);
  		}

  		this._enforcingBounds = false;
  		return this;
  	},

  	// @method panInside(latlng: LatLng, options?: padding options): this
  	// Pans the map the minimum amount to make the `latlng` visible. Use
  	// padding options to fit the display to more restricted bounds.
  	// If `latlng` is already within the (optionally padded) display bounds,
  	// the map will not be panned.
  	panInside: function (latlng, options) {
  		options = options || {};

  		var paddingTL = toPoint(options.paddingTopLeft || options.padding || [0, 0]),
  		    paddingBR = toPoint(options.paddingBottomRight || options.padding || [0, 0]),
  		    pixelCenter = this.project(this.getCenter()),
  		    pixelPoint = this.project(latlng),
  		    pixelBounds = this.getPixelBounds(),
  		    paddedBounds = toBounds([pixelBounds.min.add(paddingTL), pixelBounds.max.subtract(paddingBR)]),
  		    paddedSize = paddedBounds.getSize();

  		if (!paddedBounds.contains(pixelPoint)) {
  			this._enforcingBounds = true;
  			var centerOffset = pixelPoint.subtract(paddedBounds.getCenter());
  			var offset = paddedBounds.extend(pixelPoint).getSize().subtract(paddedSize);
  			pixelCenter.x += centerOffset.x < 0 ? -offset.x : offset.x;
  			pixelCenter.y += centerOffset.y < 0 ? -offset.y : offset.y;
  			this.panTo(this.unproject(pixelCenter), options);
  			this._enforcingBounds = false;
  		}
  		return this;
  	},

  	// @method invalidateSize(options: Zoom/pan options): this
  	// Checks if the map container size changed and updates the map if so —
  	// call it after you've changed the map size dynamically, also animating
  	// pan by default. If `options.pan` is `false`, panning will not occur.
  	// If `options.debounceMoveend` is `true`, it will delay `moveend` event so
  	// that it doesn't happen often even if the method is called many
  	// times in a row.

  	// @alternative
  	// @method invalidateSize(animate: Boolean): this
  	// Checks if the map container size changed and updates the map if so —
  	// call it after you've changed the map size dynamically, also animating
  	// pan by default.
  	invalidateSize: function (options) {
  		if (!this._loaded) { return this; }

  		options = extend({
  			animate: false,
  			pan: true
  		}, options === true ? {animate: true} : options);

  		var oldSize = this.getSize();
  		this._sizeChanged = true;
  		this._lastCenter = null;

  		var newSize = this.getSize(),
  		    oldCenter = oldSize.divideBy(2).round(),
  		    newCenter = newSize.divideBy(2).round(),
  		    offset = oldCenter.subtract(newCenter);

  		if (!offset.x && !offset.y) { return this; }

  		if (options.animate && options.pan) {
  			this.panBy(offset);

  		} else {
  			if (options.pan) {
  				this._rawPanBy(offset);
  			}

  			this.fire('move');

  			if (options.debounceMoveend) {
  				clearTimeout(this._sizeTimer);
  				this._sizeTimer = setTimeout(bind(this.fire, this, 'moveend'), 200);
  			} else {
  				this.fire('moveend');
  			}
  		}

  		// @section Map state change events
  		// @event resize: ResizeEvent
  		// Fired when the map is resized.
  		return this.fire('resize', {
  			oldSize: oldSize,
  			newSize: newSize
  		});
  	},

  	// @section Methods for modifying map state
  	// @method stop(): this
  	// Stops the currently running `panTo` or `flyTo` animation, if any.
  	stop: function () {
  		this.setZoom(this._limitZoom(this._zoom));
  		if (!this.options.zoomSnap) {
  			this.fire('viewreset');
  		}
  		return this._stop();
  	},

  	// @section Geolocation methods
  	// @method locate(options?: Locate options): this
  	// Tries to locate the user using the Geolocation API, firing a [`locationfound`](#map-locationfound)
  	// event with location data on success or a [`locationerror`](#map-locationerror) event on failure,
  	// and optionally sets the map view to the user's location with respect to
  	// detection accuracy (or to the world view if geolocation failed).
  	// Note that, if your page doesn't use HTTPS, this method will fail in
  	// modern browsers ([Chrome 50 and newer](https://sites.google.com/a/chromium.org/dev/Home/chromium-security/deprecating-powerful-features-on-insecure-origins))
  	// See `Locate options` for more details.
  	locate: function (options) {

  		options = this._locateOptions = extend({
  			timeout: 10000,
  			watch: false
  			// setView: false
  			// maxZoom: <Number>
  			// maximumAge: 0
  			// enableHighAccuracy: false
  		}, options);

  		if (!('geolocation' in navigator)) {
  			this._handleGeolocationError({
  				code: 0,
  				message: 'Geolocation not supported.'
  			});
  			return this;
  		}

  		var onResponse = bind(this._handleGeolocationResponse, this),
  		    onError = bind(this._handleGeolocationError, this);

  		if (options.watch) {
  			this._locationWatchId =
  			        navigator.geolocation.watchPosition(onResponse, onError, options);
  		} else {
  			navigator.geolocation.getCurrentPosition(onResponse, onError, options);
  		}
  		return this;
  	},

  	// @method stopLocate(): this
  	// Stops watching location previously initiated by `map.locate({watch: true})`
  	// and aborts resetting the map view if map.locate was called with
  	// `{setView: true}`.
  	stopLocate: function () {
  		if (navigator.geolocation && navigator.geolocation.clearWatch) {
  			navigator.geolocation.clearWatch(this._locationWatchId);
  		}
  		if (this._locateOptions) {
  			this._locateOptions.setView = false;
  		}
  		return this;
  	},

  	_handleGeolocationError: function (error) {
  		if (!this._container._leaflet_id) { return; }

  		var c = error.code,
  		    message = error.message ||
  		            (c === 1 ? 'permission denied' :
  		            (c === 2 ? 'position unavailable' : 'timeout'));

  		if (this._locateOptions.setView && !this._loaded) {
  			this.fitWorld();
  		}

  		// @section Location events
  		// @event locationerror: ErrorEvent
  		// Fired when geolocation (using the [`locate`](#map-locate) method) failed.
  		this.fire('locationerror', {
  			code: c,
  			message: 'Geolocation error: ' + message + '.'
  		});
  	},

  	_handleGeolocationResponse: function (pos) {
  		if (!this._container._leaflet_id) { return; }

  		var lat = pos.coords.latitude,
  		    lng = pos.coords.longitude,
  		    latlng = new LatLng(lat, lng),
  		    bounds = latlng.toBounds(pos.coords.accuracy * 2),
  		    options = this._locateOptions;

  		if (options.setView) {
  			var zoom = this.getBoundsZoom(bounds);
  			this.setView(latlng, options.maxZoom ? Math.min(zoom, options.maxZoom) : zoom);
  		}

  		var data = {
  			latlng: latlng,
  			bounds: bounds,
  			timestamp: pos.timestamp
  		};

  		for (var i in pos.coords) {
  			if (typeof pos.coords[i] === 'number') {
  				data[i] = pos.coords[i];
  			}
  		}

  		// @event locationfound: LocationEvent
  		// Fired when geolocation (using the [`locate`](#map-locate) method)
  		// went successfully.
  		this.fire('locationfound', data);
  	},

  	// TODO Appropriate docs section?
  	// @section Other Methods
  	// @method addHandler(name: String, HandlerClass: Function): this
  	// Adds a new `Handler` to the map, given its name and constructor function.
  	addHandler: function (name, HandlerClass) {
  		if (!HandlerClass) { return this; }

  		var handler = this[name] = new HandlerClass(this);

  		this._handlers.push(handler);

  		if (this.options[name]) {
  			handler.enable();
  		}

  		return this;
  	},

  	// @method remove(): this
  	// Destroys the map and clears all related event listeners.
  	remove: function () {

  		this._initEvents(true);
  		if (this.options.maxBounds) { this.off('moveend', this._panInsideMaxBounds); }

  		if (this._containerId !== this._container._leaflet_id) {
  			throw new Error('Map container is being reused by another instance');
  		}

  		try {
  			// throws error in IE6-8
  			delete this._container._leaflet_id;
  			delete this._containerId;
  		} catch (e) {
  			/*eslint-disable */
  			this._container._leaflet_id = undefined;
  			/* eslint-enable */
  			this._containerId = undefined;
  		}

  		if (this._locationWatchId !== undefined) {
  			this.stopLocate();
  		}

  		this._stop();

  		remove(this._mapPane);

  		if (this._clearControlPos) {
  			this._clearControlPos();
  		}
  		if (this._resizeRequest) {
  			cancelAnimFrame(this._resizeRequest);
  			this._resizeRequest = null;
  		}

  		this._clearHandlers();

  		if (this._loaded) {
  			// @section Map state change events
  			// @event unload: Event
  			// Fired when the map is destroyed with [remove](#map-remove) method.
  			this.fire('unload');
  		}

  		var i;
  		for (i in this._layers) {
  			this._layers[i].remove();
  		}
  		for (i in this._panes) {
  			remove(this._panes[i]);
  		}

  		this._layers = [];
  		this._panes = [];
  		delete this._mapPane;
  		delete this._renderer;

  		return this;
  	},

  	// @section Other Methods
  	// @method createPane(name: String, container?: HTMLElement): HTMLElement
  	// Creates a new [map pane](#map-pane) with the given name if it doesn't exist already,
  	// then returns it. The pane is created as a child of `container`, or
  	// as a child of the main map pane if not set.
  	createPane: function (name, container) {
  		var className = 'leaflet-pane' + (name ? ' leaflet-' + name.replace('Pane', '') + '-pane' : ''),
  		    pane = create$1('div', className, container || this._mapPane);

  		if (name) {
  			this._panes[name] = pane;
  		}
  		return pane;
  	},

  	// @section Methods for Getting Map State

  	// @method getCenter(): LatLng
  	// Returns the geographical center of the map view
  	getCenter: function () {
  		this._checkIfLoaded();

  		if (this._lastCenter && !this._moved()) {
  			return this._lastCenter.clone();
  		}
  		return this.layerPointToLatLng(this._getCenterLayerPoint());
  	},

  	// @method getZoom(): Number
  	// Returns the current zoom level of the map view
  	getZoom: function () {
  		return this._zoom;
  	},

  	// @method getBounds(): LatLngBounds
  	// Returns the geographical bounds visible in the current map view
  	getBounds: function () {
  		var bounds = this.getPixelBounds(),
  		    sw = this.unproject(bounds.getBottomLeft()),
  		    ne = this.unproject(bounds.getTopRight());

  		return new LatLngBounds(sw, ne);
  	},

  	// @method getMinZoom(): Number
  	// Returns the minimum zoom level of the map (if set in the `minZoom` option of the map or of any layers), or `0` by default.
  	getMinZoom: function () {
  		return this.options.minZoom === undefined ? this._layersMinZoom || 0 : this.options.minZoom;
  	},

  	// @method getMaxZoom(): Number
  	// Returns the maximum zoom level of the map (if set in the `maxZoom` option of the map or of any layers).
  	getMaxZoom: function () {
  		return this.options.maxZoom === undefined ?
  			(this._layersMaxZoom === undefined ? Infinity : this._layersMaxZoom) :
  			this.options.maxZoom;
  	},

  	// @method getBoundsZoom(bounds: LatLngBounds, inside?: Boolean, padding?: Point): Number
  	// Returns the maximum zoom level on which the given bounds fit to the map
  	// view in its entirety. If `inside` (optional) is set to `true`, the method
  	// instead returns the minimum zoom level on which the map view fits into
  	// the given bounds in its entirety.
  	getBoundsZoom: function (bounds, inside, padding) { // (LatLngBounds[, Boolean, Point]) -> Number
  		bounds = toLatLngBounds(bounds);
  		padding = toPoint(padding || [0, 0]);

  		var zoom = this.getZoom() || 0,
  		    min = this.getMinZoom(),
  		    max = this.getMaxZoom(),
  		    nw = bounds.getNorthWest(),
  		    se = bounds.getSouthEast(),
  		    size = this.getSize().subtract(padding),
  		    boundsSize = toBounds(this.project(se, zoom), this.project(nw, zoom)).getSize(),
  		    snap = Browser.any3d ? this.options.zoomSnap : 1,
  		    scalex = size.x / boundsSize.x,
  		    scaley = size.y / boundsSize.y,
  		    scale = inside ? Math.max(scalex, scaley) : Math.min(scalex, scaley);

  		zoom = this.getScaleZoom(scale, zoom);

  		if (snap) {
  			zoom = Math.round(zoom / (snap / 100)) * (snap / 100); // don't jump if within 1% of a snap level
  			zoom = inside ? Math.ceil(zoom / snap) * snap : Math.floor(zoom / snap) * snap;
  		}

  		return Math.max(min, Math.min(max, zoom));
  	},

  	// @method getSize(): Point
  	// Returns the current size of the map container (in pixels).
  	getSize: function () {
  		if (!this._size || this._sizeChanged) {
  			this._size = new Point(
  				this._container.clientWidth || 0,
  				this._container.clientHeight || 0);

  			this._sizeChanged = false;
  		}
  		return this._size.clone();
  	},

  	// @method getPixelBounds(): Bounds
  	// Returns the bounds of the current map view in projected pixel
  	// coordinates (sometimes useful in layer and overlay implementations).
  	getPixelBounds: function (center, zoom) {
  		var topLeftPoint = this._getTopLeftPoint(center, zoom);
  		return new Bounds(topLeftPoint, topLeftPoint.add(this.getSize()));
  	},

  	// TODO: Check semantics - isn't the pixel origin the 0,0 coord relative to
  	// the map pane? "left point of the map layer" can be confusing, specially
  	// since there can be negative offsets.
  	// @method getPixelOrigin(): Point
  	// Returns the projected pixel coordinates of the top left point of
  	// the map layer (useful in custom layer and overlay implementations).
  	getPixelOrigin: function () {
  		this._checkIfLoaded();
  		return this._pixelOrigin;
  	},

  	// @method getPixelWorldBounds(zoom?: Number): Bounds
  	// Returns the world's bounds in pixel coordinates for zoom level `zoom`.
  	// If `zoom` is omitted, the map's current zoom level is used.
  	getPixelWorldBounds: function (zoom) {
  		return this.options.crs.getProjectedBounds(zoom === undefined ? this.getZoom() : zoom);
  	},

  	// @section Other Methods

  	// @method getPane(pane: String|HTMLElement): HTMLElement
  	// Returns a [map pane](#map-pane), given its name or its HTML element (its identity).
  	getPane: function (pane) {
  		return typeof pane === 'string' ? this._panes[pane] : pane;
  	},

  	// @method getPanes(): Object
  	// Returns a plain object containing the names of all [panes](#map-pane) as keys and
  	// the panes as values.
  	getPanes: function () {
  		return this._panes;
  	},

  	// @method getContainer: HTMLElement
  	// Returns the HTML element that contains the map.
  	getContainer: function () {
  		return this._container;
  	},


  	// @section Conversion Methods

  	// @method getZoomScale(toZoom: Number, fromZoom: Number): Number
  	// Returns the scale factor to be applied to a map transition from zoom level
  	// `fromZoom` to `toZoom`. Used internally to help with zoom animations.
  	getZoomScale: function (toZoom, fromZoom) {
  		// TODO replace with universal implementation after refactoring projections
  		var crs = this.options.crs;
  		fromZoom = fromZoom === undefined ? this._zoom : fromZoom;
  		return crs.scale(toZoom) / crs.scale(fromZoom);
  	},

  	// @method getScaleZoom(scale: Number, fromZoom: Number): Number
  	// Returns the zoom level that the map would end up at, if it is at `fromZoom`
  	// level and everything is scaled by a factor of `scale`. Inverse of
  	// [`getZoomScale`](#map-getZoomScale).
  	getScaleZoom: function (scale, fromZoom) {
  		var crs = this.options.crs;
  		fromZoom = fromZoom === undefined ? this._zoom : fromZoom;
  		var zoom = crs.zoom(scale * crs.scale(fromZoom));
  		return isNaN(zoom) ? Infinity : zoom;
  	},

  	// @method project(latlng: LatLng, zoom: Number): Point
  	// Projects a geographical coordinate `LatLng` according to the projection
  	// of the map's CRS, then scales it according to `zoom` and the CRS's
  	// `Transformation`. The result is pixel coordinate relative to
  	// the CRS origin.
  	project: function (latlng, zoom) {
  		zoom = zoom === undefined ? this._zoom : zoom;
  		return this.options.crs.latLngToPoint(toLatLng(latlng), zoom);
  	},

  	// @method unproject(point: Point, zoom: Number): LatLng
  	// Inverse of [`project`](#map-project).
  	unproject: function (point, zoom) {
  		zoom = zoom === undefined ? this._zoom : zoom;
  		return this.options.crs.pointToLatLng(toPoint(point), zoom);
  	},

  	// @method layerPointToLatLng(point: Point): LatLng
  	// Given a pixel coordinate relative to the [origin pixel](#map-getpixelorigin),
  	// returns the corresponding geographical coordinate (for the current zoom level).
  	layerPointToLatLng: function (point) {
  		var projectedPoint = toPoint(point).add(this.getPixelOrigin());
  		return this.unproject(projectedPoint);
  	},

  	// @method latLngToLayerPoint(latlng: LatLng): Point
  	// Given a geographical coordinate, returns the corresponding pixel coordinate
  	// relative to the [origin pixel](#map-getpixelorigin).
  	latLngToLayerPoint: function (latlng) {
  		var projectedPoint = this.project(toLatLng(latlng))._round();
  		return projectedPoint._subtract(this.getPixelOrigin());
  	},

  	// @method wrapLatLng(latlng: LatLng): LatLng
  	// Returns a `LatLng` where `lat` and `lng` has been wrapped according to the
  	// map's CRS's `wrapLat` and `wrapLng` properties, if they are outside the
  	// CRS's bounds.
  	// By default this means longitude is wrapped around the dateline so its
  	// value is between -180 and +180 degrees.
  	wrapLatLng: function (latlng) {
  		return this.options.crs.wrapLatLng(toLatLng(latlng));
  	},

  	// @method wrapLatLngBounds(bounds: LatLngBounds): LatLngBounds
  	// Returns a `LatLngBounds` with the same size as the given one, ensuring that
  	// its center is within the CRS's bounds.
  	// By default this means the center longitude is wrapped around the dateline so its
  	// value is between -180 and +180 degrees, and the majority of the bounds
  	// overlaps the CRS's bounds.
  	wrapLatLngBounds: function (latlng) {
  		return this.options.crs.wrapLatLngBounds(toLatLngBounds(latlng));
  	},

  	// @method distance(latlng1: LatLng, latlng2: LatLng): Number
  	// Returns the distance between two geographical coordinates according to
  	// the map's CRS. By default this measures distance in meters.
  	distance: function (latlng1, latlng2) {
  		return this.options.crs.distance(toLatLng(latlng1), toLatLng(latlng2));
  	},

  	// @method containerPointToLayerPoint(point: Point): Point
  	// Given a pixel coordinate relative to the map container, returns the corresponding
  	// pixel coordinate relative to the [origin pixel](#map-getpixelorigin).
  	containerPointToLayerPoint: function (point) { // (Point)
  		return toPoint(point).subtract(this._getMapPanePos());
  	},

  	// @method layerPointToContainerPoint(point: Point): Point
  	// Given a pixel coordinate relative to the [origin pixel](#map-getpixelorigin),
  	// returns the corresponding pixel coordinate relative to the map container.
  	layerPointToContainerPoint: function (point) { // (Point)
  		return toPoint(point).add(this._getMapPanePos());
  	},

  	// @method containerPointToLatLng(point: Point): LatLng
  	// Given a pixel coordinate relative to the map container, returns
  	// the corresponding geographical coordinate (for the current zoom level).
  	containerPointToLatLng: function (point) {
  		var layerPoint = this.containerPointToLayerPoint(toPoint(point));
  		return this.layerPointToLatLng(layerPoint);
  	},

  	// @method latLngToContainerPoint(latlng: LatLng): Point
  	// Given a geographical coordinate, returns the corresponding pixel coordinate
  	// relative to the map container.
  	latLngToContainerPoint: function (latlng) {
  		return this.layerPointToContainerPoint(this.latLngToLayerPoint(toLatLng(latlng)));
  	},

  	// @method mouseEventToContainerPoint(ev: MouseEvent): Point
  	// Given a MouseEvent object, returns the pixel coordinate relative to the
  	// map container where the event took place.
  	mouseEventToContainerPoint: function (e) {
  		return getMousePosition(e, this._container);
  	},

  	// @method mouseEventToLayerPoint(ev: MouseEvent): Point
  	// Given a MouseEvent object, returns the pixel coordinate relative to
  	// the [origin pixel](#map-getpixelorigin) where the event took place.
  	mouseEventToLayerPoint: function (e) {
  		return this.containerPointToLayerPoint(this.mouseEventToContainerPoint(e));
  	},

  	// @method mouseEventToLatLng(ev: MouseEvent): LatLng
  	// Given a MouseEvent object, returns geographical coordinate where the
  	// event took place.
  	mouseEventToLatLng: function (e) { // (MouseEvent)
  		return this.layerPointToLatLng(this.mouseEventToLayerPoint(e));
  	},


  	// map initialization methods

  	_initContainer: function (id) {
  		var container = this._container = get(id);

  		if (!container) {
  			throw new Error('Map container not found.');
  		} else if (container._leaflet_id) {
  			throw new Error('Map container is already initialized.');
  		}

  		on(container, 'scroll', this._onScroll, this);
  		this._containerId = stamp(container);
  	},

  	_initLayout: function () {
  		var container = this._container;

  		this._fadeAnimated = this.options.fadeAnimation && Browser.any3d;

  		addClass(container, 'leaflet-container' +
  			(Browser.touch ? ' leaflet-touch' : '') +
  			(Browser.retina ? ' leaflet-retina' : '') +
  			(Browser.ielt9 ? ' leaflet-oldie' : '') +
  			(Browser.safari ? ' leaflet-safari' : '') +
  			(this._fadeAnimated ? ' leaflet-fade-anim' : ''));

  		var position = getStyle(container, 'position');

  		if (position !== 'absolute' && position !== 'relative' && position !== 'fixed' && position !== 'sticky') {
  			container.style.position = 'relative';
  		}

  		this._initPanes();

  		if (this._initControlPos) {
  			this._initControlPos();
  		}
  	},

  	_initPanes: function () {
  		var panes = this._panes = {};
  		this._paneRenderers = {};

  		// @section
  		//
  		// Panes are DOM elements used to control the ordering of layers on the map. You
  		// can access panes with [`map.getPane`](#map-getpane) or
  		// [`map.getPanes`](#map-getpanes) methods. New panes can be created with the
  		// [`map.createPane`](#map-createpane) method.
  		//
  		// Every map has the following default panes that differ only in zIndex.
  		//
  		// @pane mapPane: HTMLElement = 'auto'
  		// Pane that contains all other map panes

  		this._mapPane = this.createPane('mapPane', this._container);
  		setPosition(this._mapPane, new Point(0, 0));

  		// @pane tilePane: HTMLElement = 200
  		// Pane for `GridLayer`s and `TileLayer`s
  		this.createPane('tilePane');
  		// @pane overlayPane: HTMLElement = 400
  		// Pane for vectors (`Path`s, like `Polyline`s and `Polygon`s), `ImageOverlay`s and `VideoOverlay`s
  		this.createPane('overlayPane');
  		// @pane shadowPane: HTMLElement = 500
  		// Pane for overlay shadows (e.g. `Marker` shadows)
  		this.createPane('shadowPane');
  		// @pane markerPane: HTMLElement = 600
  		// Pane for `Icon`s of `Marker`s
  		this.createPane('markerPane');
  		// @pane tooltipPane: HTMLElement = 650
  		// Pane for `Tooltip`s.
  		this.createPane('tooltipPane');
  		// @pane popupPane: HTMLElement = 700
  		// Pane for `Popup`s.
  		this.createPane('popupPane');

  		if (!this.options.markerZoomAnimation) {
  			addClass(panes.markerPane, 'leaflet-zoom-hide');
  			addClass(panes.shadowPane, 'leaflet-zoom-hide');
  		}
  	},


  	// private methods that modify map state

  	// @section Map state change events
  	_resetView: function (center, zoom, noMoveStart) {
  		setPosition(this._mapPane, new Point(0, 0));

  		var loading = !this._loaded;
  		this._loaded = true;
  		zoom = this._limitZoom(zoom);

  		this.fire('viewprereset');

  		var zoomChanged = this._zoom !== zoom;
  		this
  			._moveStart(zoomChanged, noMoveStart)
  			._move(center, zoom)
  			._moveEnd(zoomChanged);

  		// @event viewreset: Event
  		// Fired when the map needs to redraw its content (this usually happens
  		// on map zoom or load). Very useful for creating custom overlays.
  		this.fire('viewreset');

  		// @event load: Event
  		// Fired when the map is initialized (when its center and zoom are set
  		// for the first time).
  		if (loading) {
  			this.fire('load');
  		}
  	},

  	_moveStart: function (zoomChanged, noMoveStart) {
  		// @event zoomstart: Event
  		// Fired when the map zoom is about to change (e.g. before zoom animation).
  		// @event movestart: Event
  		// Fired when the view of the map starts changing (e.g. user starts dragging the map).
  		if (zoomChanged) {
  			this.fire('zoomstart');
  		}
  		if (!noMoveStart) {
  			this.fire('movestart');
  		}
  		return this;
  	},

  	_move: function (center, zoom, data, supressEvent) {
  		if (zoom === undefined) {
  			zoom = this._zoom;
  		}
  		var zoomChanged = this._zoom !== zoom;

  		this._zoom = zoom;
  		this._lastCenter = center;
  		this._pixelOrigin = this._getNewPixelOrigin(center);

  		if (!supressEvent) {
  			// @event zoom: Event
  			// Fired repeatedly during any change in zoom level,
  			// including zoom and fly animations.
  			if (zoomChanged || (data && data.pinch)) {	// Always fire 'zoom' if pinching because #3530
  				this.fire('zoom', data);
  			}

  			// @event move: Event
  			// Fired repeatedly during any movement of the map,
  			// including pan and fly animations.
  			this.fire('move', data);
  		} else if (data && data.pinch) {	// Always fire 'zoom' if pinching because #3530
  			this.fire('zoom', data);
  		}
  		return this;
  	},

  	_moveEnd: function (zoomChanged) {
  		// @event zoomend: Event
  		// Fired when the map zoom changed, after any animations.
  		if (zoomChanged) {
  			this.fire('zoomend');
  		}

  		// @event moveend: Event
  		// Fired when the center of the map stops changing
  		// (e.g. user stopped dragging the map or after non-centered zoom).
  		return this.fire('moveend');
  	},

  	_stop: function () {
  		cancelAnimFrame(this._flyToFrame);
  		if (this._panAnim) {
  			this._panAnim.stop();
  		}
  		return this;
  	},

  	_rawPanBy: function (offset) {
  		setPosition(this._mapPane, this._getMapPanePos().subtract(offset));
  	},

  	_getZoomSpan: function () {
  		return this.getMaxZoom() - this.getMinZoom();
  	},

  	_panInsideMaxBounds: function () {
  		if (!this._enforcingBounds) {
  			this.panInsideBounds(this.options.maxBounds);
  		}
  	},

  	_checkIfLoaded: function () {
  		if (!this._loaded) {
  			throw new Error('Set map center and zoom first.');
  		}
  	},

  	// DOM event handling

  	// @section Interaction events
  	_initEvents: function (remove) {
  		this._targets = {};
  		this._targets[stamp(this._container)] = this;

  		var onOff = remove ? off : on;

  		// @event click: MouseEvent
  		// Fired when the user clicks (or taps) the map.
  		// @event dblclick: MouseEvent
  		// Fired when the user double-clicks (or double-taps) the map.
  		// @event mousedown: MouseEvent
  		// Fired when the user pushes the mouse button on the map.
  		// @event mouseup: MouseEvent
  		// Fired when the user releases the mouse button on the map.
  		// @event mouseover: MouseEvent
  		// Fired when the mouse enters the map.
  		// @event mouseout: MouseEvent
  		// Fired when the mouse leaves the map.
  		// @event mousemove: MouseEvent
  		// Fired while the mouse moves over the map.
  		// @event contextmenu: MouseEvent
  		// Fired when the user pushes the right mouse button on the map, prevents
  		// default browser context menu from showing if there are listeners on
  		// this event. Also fired on mobile when the user holds a single touch
  		// for a second (also called long press).
  		// @event keypress: KeyboardEvent
  		// Fired when the user presses a key from the keyboard that produces a character value while the map is focused.
  		// @event keydown: KeyboardEvent
  		// Fired when the user presses a key from the keyboard while the map is focused. Unlike the `keypress` event,
  		// the `keydown` event is fired for keys that produce a character value and for keys
  		// that do not produce a character value.
  		// @event keyup: KeyboardEvent
  		// Fired when the user releases a key from the keyboard while the map is focused.
  		onOff(this._container, 'click dblclick mousedown mouseup ' +
  			'mouseover mouseout mousemove contextmenu keypress keydown keyup', this._handleDOMEvent, this);

  		if (this.options.trackResize) {
  			onOff(window, 'resize', this._onResize, this);
  		}

  		if (Browser.any3d && this.options.transform3DLimit) {
  			(remove ? this.off : this.on).call(this, 'moveend', this._onMoveEnd);
  		}
  	},

  	_onResize: function () {
  		cancelAnimFrame(this._resizeRequest);
  		this._resizeRequest = requestAnimFrame(
  		        function () { this.invalidateSize({debounceMoveend: true}); }, this);
  	},

  	_onScroll: function () {
  		this._container.scrollTop  = 0;
  		this._container.scrollLeft = 0;
  	},

  	_onMoveEnd: function () {
  		var pos = this._getMapPanePos();
  		if (Math.max(Math.abs(pos.x), Math.abs(pos.y)) >= this.options.transform3DLimit) {
  			// https://bugzilla.mozilla.org/show_bug.cgi?id=1203873 but Webkit also have
  			// a pixel offset on very high values, see: https://jsfiddle.net/dg6r5hhb/
  			this._resetView(this.getCenter(), this.getZoom());
  		}
  	},

  	_findEventTargets: function (e, type) {
  		var targets = [],
  		    target,
  		    isHover = type === 'mouseout' || type === 'mouseover',
  		    src = e.target || e.srcElement,
  		    dragging = false;

  		while (src) {
  			target = this._targets[stamp(src)];
  			if (target && (type === 'click' || type === 'preclick') && this._draggableMoved(target)) {
  				// Prevent firing click after you just dragged an object.
  				dragging = true;
  				break;
  			}
  			if (target && target.listens(type, true)) {
  				if (isHover && !isExternalTarget(src, e)) { break; }
  				targets.push(target);
  				if (isHover) { break; }
  			}
  			if (src === this._container) { break; }
  			src = src.parentNode;
  		}
  		if (!targets.length && !dragging && !isHover && this.listens(type, true)) {
  			targets = [this];
  		}
  		return targets;
  	},

  	_isClickDisabled: function (el) {
  		while (el && el !== this._container) {
  			if (el['_leaflet_disable_click']) { return true; }
  			el = el.parentNode;
  		}
  	},

  	_handleDOMEvent: function (e) {
  		var el = (e.target || e.srcElement);
  		if (!this._loaded || el['_leaflet_disable_events'] || e.type === 'click' && this._isClickDisabled(el)) {
  			return;
  		}

  		var type = e.type;

  		if (type === 'mousedown') {
  			// prevents outline when clicking on keyboard-focusable element
  			preventOutline(el);
  		}

  		this._fireDOMEvent(e, type);
  	},

  	_mouseEvents: ['click', 'dblclick', 'mouseover', 'mouseout', 'contextmenu'],

  	_fireDOMEvent: function (e, type, canvasTargets) {

  		if (e.type === 'click') {
  			// Fire a synthetic 'preclick' event which propagates up (mainly for closing popups).
  			// @event preclick: MouseEvent
  			// Fired before mouse click on the map (sometimes useful when you
  			// want something to happen on click before any existing click
  			// handlers start running).
  			var synth = extend({}, e);
  			synth.type = 'preclick';
  			this._fireDOMEvent(synth, synth.type, canvasTargets);
  		}

  		// Find the layer the event is propagating from and its parents.
  		var targets = this._findEventTargets(e, type);

  		if (canvasTargets) {
  			var filtered = []; // pick only targets with listeners
  			for (var i = 0; i < canvasTargets.length; i++) {
  				if (canvasTargets[i].listens(type, true)) {
  					filtered.push(canvasTargets[i]);
  				}
  			}
  			targets = filtered.concat(targets);
  		}

  		if (!targets.length) { return; }

  		if (type === 'contextmenu') {
  			preventDefault(e);
  		}

  		var target = targets[0];
  		var data = {
  			originalEvent: e
  		};

  		if (e.type !== 'keypress' && e.type !== 'keydown' && e.type !== 'keyup') {
  			var isMarker = target.getLatLng && (!target._radius || target._radius <= 10);
  			data.containerPoint = isMarker ?
  				this.latLngToContainerPoint(target.getLatLng()) : this.mouseEventToContainerPoint(e);
  			data.layerPoint = this.containerPointToLayerPoint(data.containerPoint);
  			data.latlng = isMarker ? target.getLatLng() : this.layerPointToLatLng(data.layerPoint);
  		}

  		for (i = 0; i < targets.length; i++) {
  			targets[i].fire(type, data, true);
  			if (data.originalEvent._stopped ||
  				(targets[i].options.bubblingMouseEvents === false && indexOf(this._mouseEvents, type) !== -1)) { return; }
  		}
  	},

  	_draggableMoved: function (obj) {
  		obj = obj.dragging && obj.dragging.enabled() ? obj : this;
  		return (obj.dragging && obj.dragging.moved()) || (this.boxZoom && this.boxZoom.moved());
  	},

  	_clearHandlers: function () {
  		for (var i = 0, len = this._handlers.length; i < len; i++) {
  			this._handlers[i].disable();
  		}
  	},

  	// @section Other Methods

  	// @method whenReady(fn: Function, context?: Object): this
  	// Runs the given function `fn` when the map gets initialized with
  	// a view (center and zoom) and at least one layer, or immediately
  	// if it's already initialized, optionally passing a function context.
  	whenReady: function (callback, context) {
  		if (this._loaded) {
  			callback.call(context || this, {target: this});
  		} else {
  			this.on('load', callback, context);
  		}
  		return this;
  	},


  	// private methods for getting map state

  	_getMapPanePos: function () {
  		return getPosition(this._mapPane) || new Point(0, 0);
  	},

  	_moved: function () {
  		var pos = this._getMapPanePos();
  		return pos && !pos.equals([0, 0]);
  	},

  	_getTopLeftPoint: function (center, zoom) {
  		var pixelOrigin = center && zoom !== undefined ?
  			this._getNewPixelOrigin(center, zoom) :
  			this.getPixelOrigin();
  		return pixelOrigin.subtract(this._getMapPanePos());
  	},

  	_getNewPixelOrigin: function (center, zoom) {
  		var viewHalf = this.getSize()._divideBy(2);
  		return this.project(center, zoom)._subtract(viewHalf)._add(this._getMapPanePos())._round();
  	},

  	_latLngToNewLayerPoint: function (latlng, zoom, center) {
  		var topLeft = this._getNewPixelOrigin(center, zoom);
  		return this.project(latlng, zoom)._subtract(topLeft);
  	},

  	_latLngBoundsToNewLayerBounds: function (latLngBounds, zoom, center) {
  		var topLeft = this._getNewPixelOrigin(center, zoom);
  		return toBounds([
  			this.project(latLngBounds.getSouthWest(), zoom)._subtract(topLeft),
  			this.project(latLngBounds.getNorthWest(), zoom)._subtract(topLeft),
  			this.project(latLngBounds.getSouthEast(), zoom)._subtract(topLeft),
  			this.project(latLngBounds.getNorthEast(), zoom)._subtract(topLeft)
  		]);
  	},

  	// layer point of the current center
  	_getCenterLayerPoint: function () {
  		return this.containerPointToLayerPoint(this.getSize()._divideBy(2));
  	},

  	// offset of the specified place to the current center in pixels
  	_getCenterOffset: function (latlng) {
  		return this.latLngToLayerPoint(latlng).subtract(this._getCenterLayerPoint());
  	},

  	// adjust center for view to get inside bounds
  	_limitCenter: function (center, zoom, bounds) {

  		if (!bounds) { return center; }

  		var centerPoint = this.project(center, zoom),
  		    viewHalf = this.getSize().divideBy(2),
  		    viewBounds = new Bounds(centerPoint.subtract(viewHalf), centerPoint.add(viewHalf)),
  		    offset = this._getBoundsOffset(viewBounds, bounds, zoom);

  		// If offset is less than a pixel, ignore.
  		// This prevents unstable projections from getting into
  		// an infinite loop of tiny offsets.
  		if (Math.abs(offset.x) <= 1 && Math.abs(offset.y) <= 1) {
  			return center;
  		}

  		return this.unproject(centerPoint.add(offset), zoom);
  	},

  	// adjust offset for view to get inside bounds
  	_limitOffset: function (offset, bounds) {
  		if (!bounds) { return offset; }

  		var viewBounds = this.getPixelBounds(),
  		    newBounds = new Bounds(viewBounds.min.add(offset), viewBounds.max.add(offset));

  		return offset.add(this._getBoundsOffset(newBounds, bounds));
  	},

  	// returns offset needed for pxBounds to get inside maxBounds at a specified zoom
  	_getBoundsOffset: function (pxBounds, maxBounds, zoom) {
  		var projectedMaxBounds = toBounds(
  		        this.project(maxBounds.getNorthEast(), zoom),
  		        this.project(maxBounds.getSouthWest(), zoom)
  		    ),
  		    minOffset = projectedMaxBounds.min.subtract(pxBounds.min),
  		    maxOffset = projectedMaxBounds.max.subtract(pxBounds.max),

  		    dx = this._rebound(minOffset.x, -maxOffset.x),
  		    dy = this._rebound(minOffset.y, -maxOffset.y);

  		return new Point(dx, dy);
  	},

  	_rebound: function (left, right) {
  		return left + right > 0 ?
  			Math.round(left - right) / 2 :
  			Math.max(0, Math.ceil(left)) - Math.max(0, Math.floor(right));
  	},

  	_limitZoom: function (zoom) {
  		var min = this.getMinZoom(),
  		    max = this.getMaxZoom(),
  		    snap = Browser.any3d ? this.options.zoomSnap : 1;
  		if (snap) {
  			zoom = Math.round(zoom / snap) * snap;
  		}
  		return Math.max(min, Math.min(max, zoom));
  	},

  	_onPanTransitionStep: function () {
  		this.fire('move');
  	},

  	_onPanTransitionEnd: function () {
  		removeClass(this._mapPane, 'leaflet-pan-anim');
  		this.fire('moveend');
  	},

  	_tryAnimatedPan: function (center, options) {
  		// difference between the new and current centers in pixels
  		var offset = this._getCenterOffset(center)._trunc();

  		// don't animate too far unless animate: true specified in options
  		if ((options && options.animate) !== true && !this.getSize().contains(offset)) { return false; }

  		this.panBy(offset, options);

  		return true;
  	},

  	_createAnimProxy: function () {

  		var proxy = this._proxy = create$1('div', 'leaflet-proxy leaflet-zoom-animated');
  		this._panes.mapPane.appendChild(proxy);

  		this.on('zoomanim', function (e) {
  			var prop = TRANSFORM,
  			    transform = this._proxy.style[prop];

  			setTransform(this._proxy, this.project(e.center, e.zoom), this.getZoomScale(e.zoom, 1));

  			// workaround for case when transform is the same and so transitionend event is not fired
  			if (transform === this._proxy.style[prop] && this._animatingZoom) {
  				this._onZoomTransitionEnd();
  			}
  		}, this);

  		this.on('load moveend', this._animMoveEnd, this);

  		this._on('unload', this._destroyAnimProxy, this);
  	},

  	_destroyAnimProxy: function () {
  		remove(this._proxy);
  		this.off('load moveend', this._animMoveEnd, this);
  		delete this._proxy;
  	},

  	_animMoveEnd: function () {
  		var c = this.getCenter(),
  		    z = this.getZoom();
  		setTransform(this._proxy, this.project(c, z), this.getZoomScale(z, 1));
  	},

  	_catchTransitionEnd: function (e) {
  		if (this._animatingZoom && e.propertyName.indexOf('transform') >= 0) {
  			this._onZoomTransitionEnd();
  		}
  	},

  	_nothingToAnimate: function () {
  		return !this._container.getElementsByClassName('leaflet-zoom-animated').length;
  	},

  	_tryAnimatedZoom: function (center, zoom, options) {

  		if (this._animatingZoom) { return true; }

  		options = options || {};

  		// don't animate if disabled, not supported or zoom difference is too large
  		if (!this._zoomAnimated || options.animate === false || this._nothingToAnimate() ||
  		        Math.abs(zoom - this._zoom) > this.options.zoomAnimationThreshold) { return false; }

  		// offset is the pixel coords of the zoom origin relative to the current center
  		var scale = this.getZoomScale(zoom),
  		    offset = this._getCenterOffset(center)._divideBy(1 - 1 / scale);

  		// don't animate if the zoom origin isn't within one screen from the current center, unless forced
  		if (options.animate !== true && !this.getSize().contains(offset)) { return false; }

  		requestAnimFrame(function () {
  			this
  			    ._moveStart(true, options.noMoveStart || false)
  			    ._animateZoom(center, zoom, true);
  		}, this);

  		return true;
  	},

  	_animateZoom: function (center, zoom, startAnim, noUpdate) {
  		if (!this._mapPane) { return; }

  		if (startAnim) {
  			this._animatingZoom = true;

  			// remember what center/zoom to set after animation
  			this._animateToCenter = center;
  			this._animateToZoom = zoom;

  			addClass(this._mapPane, 'leaflet-zoom-anim');
  		}

  		// @section Other Events
  		// @event zoomanim: ZoomAnimEvent
  		// Fired at least once per zoom animation. For continuous zoom, like pinch zooming, fired once per frame during zoom.
  		this.fire('zoomanim', {
  			center: center,
  			zoom: zoom,
  			noUpdate: noUpdate
  		});

  		if (!this._tempFireZoomEvent) {
  			this._tempFireZoomEvent = this._zoom !== this._animateToZoom;
  		}

  		this._move(this._animateToCenter, this._animateToZoom, undefined, true);

  		// Work around webkit not firing 'transitionend', see https://github.com/Leaflet/Leaflet/issues/3689, 2693
  		setTimeout(bind(this._onZoomTransitionEnd, this), 250);
  	},

  	_onZoomTransitionEnd: function () {
  		if (!this._animatingZoom) { return; }

  		if (this._mapPane) {
  			removeClass(this._mapPane, 'leaflet-zoom-anim');
  		}

  		this._animatingZoom = false;

  		this._move(this._animateToCenter, this._animateToZoom, undefined, true);

  		if (this._tempFireZoomEvent) {
  			this.fire('zoom');
  		}
  		delete this._tempFireZoomEvent;

  		this.fire('move');

  		this._moveEnd(true);
  	}
  });

  // @section

  // @factory L.map(id: String, options?: Map options)
  // Instantiates a map object given the DOM ID of a `<div>` element
  // and optionally an object literal with `Map options`.
  //
  // @alternative
  // @factory L.map(el: HTMLElement, options?: Map options)
  // Instantiates a map object given an instance of a `<div>` HTML element
  // and optionally an object literal with `Map options`.
  function createMap(id, options) {
  	return new Map(id, options);
  }

  /*
   * @class Control
   * @aka L.Control
   * @inherits Class
   *
   * L.Control is a base class for implementing map controls. Handles positioning.
   * All other controls extend from this class.
   */

  var Control = Class.extend({
  	// @section
  	// @aka Control Options
  	options: {
  		// @option position: String = 'topright'
  		// The position of the control (one of the map corners). Possible values are `'topleft'`,
  		// `'topright'`, `'bottomleft'` or `'bottomright'`
  		position: 'topright'
  	},

  	initialize: function (options) {
  		setOptions(this, options);
  	},

  	/* @section
  	 * Classes extending L.Control will inherit the following methods:
  	 *
  	 * @method getPosition: string
  	 * Returns the position of the control.
  	 */
  	getPosition: function () {
  		return this.options.position;
  	},

  	// @method setPosition(position: string): this
  	// Sets the position of the control.
  	setPosition: function (position) {
  		var map = this._map;

  		if (map) {
  			map.removeControl(this);
  		}

  		this.options.position = position;

  		if (map) {
  			map.addControl(this);
  		}

  		return this;
  	},

  	// @method getContainer: HTMLElement
  	// Returns the HTMLElement that contains the control.
  	getContainer: function () {
  		return this._container;
  	},

  	// @method addTo(map: Map): this
  	// Adds the control to the given map.
  	addTo: function (map) {
  		this.remove();
  		this._map = map;

  		var container = this._container = this.onAdd(map),
  		    pos = this.getPosition(),
  		    corner = map._controlCorners[pos];

  		addClass(container, 'leaflet-control');

  		if (pos.indexOf('bottom') !== -1) {
  			corner.insertBefore(container, corner.firstChild);
  		} else {
  			corner.appendChild(container);
  		}

  		this._map.on('unload', this.remove, this);

  		return this;
  	},

  	// @method remove: this
  	// Removes the control from the map it is currently active on.
  	remove: function () {
  		if (!this._map) {
  			return this;
  		}

  		remove(this._container);

  		if (this.onRemove) {
  			this.onRemove(this._map);
  		}

  		this._map.off('unload', this.remove, this);
  		this._map = null;

  		return this;
  	},

  	_refocusOnMap: function (e) {
  		// if map exists and event is not a keyboard event
  		if (this._map && e && e.screenX > 0 && e.screenY > 0) {
  			this._map.getContainer().focus();
  		}
  	}
  });

  var control = function (options) {
  	return new Control(options);
  };

  /* @section Extension methods
   * @uninheritable
   *
   * Every control should extend from `L.Control` and (re-)implement the following methods.
   *
   * @method onAdd(map: Map): HTMLElement
   * Should return the container DOM element for the control and add listeners on relevant map events. Called on [`control.addTo(map)`](#control-addTo).
   *
   * @method onRemove(map: Map)
   * Optional method. Should contain all clean up code that removes the listeners previously added in [`onAdd`](#control-onadd). Called on [`control.remove()`](#control-remove).
   */

  /* @namespace Map
   * @section Methods for Layers and Controls
   */
  Map.include({
  	// @method addControl(control: Control): this
  	// Adds the given control to the map
  	addControl: function (control) {
  		control.addTo(this);
  		return this;
  	},

  	// @method removeControl(control: Control): this
  	// Removes the given control from the map
  	removeControl: function (control) {
  		control.remove();
  		return this;
  	},

  	_initControlPos: function () {
  		var corners = this._controlCorners = {},
  		    l = 'leaflet-',
  		    container = this._controlContainer =
  		            create$1('div', l + 'control-container', this._container);

  		function createCorner(vSide, hSide) {
  			var className = l + vSide + ' ' + l + hSide;

  			corners[vSide + hSide] = create$1('div', className, container);
  		}

  		createCorner('top', 'left');
  		createCorner('top', 'right');
  		createCorner('bottom', 'left');
  		createCorner('bottom', 'right');
  	},

  	_clearControlPos: function () {
  		for (var i in this._controlCorners) {
  			remove(this._controlCorners[i]);
  		}
  		remove(this._controlContainer);
  		delete this._controlCorners;
  		delete this._controlContainer;
  	}
  });

  /*
   * @class Control.Layers
   * @aka L.Control.Layers
   * @inherits Control
   *
   * The layers control gives users the ability to switch between different base layers and switch overlays on/off (check out the [detailed example](https://leafletjs.com/examples/layers-control/)). Extends `Control`.
   *
   * @example
   *
   * ```js
   * var baseLayers = {
   * 	"Mapbox": mapbox,
   * 	"OpenStreetMap": osm
   * };
   *
   * var overlays = {
   * 	"Marker": marker,
   * 	"Roads": roadsLayer
   * };
   *
   * L.control.layers(baseLayers, overlays).addTo(map);
   * ```
   *
   * The `baseLayers` and `overlays` parameters are object literals with layer names as keys and `Layer` objects as values:
   *
   * ```js
   * {
   *     "<someName1>": layer1,
   *     "<someName2>": layer2
   * }
   * ```
   *
   * The layer names can contain HTML, which allows you to add additional styling to the items:
   *
   * ```js
   * {"<img src='my-layer-icon' /> <span class='my-layer-item'>My Layer</span>": myLayer}
   * ```
   */

  var Layers = Control.extend({
  	// @section
  	// @aka Control.Layers options
  	options: {
  		// @option collapsed: Boolean = true
  		// If `true`, the control will be collapsed into an icon and expanded on mouse hover, touch, or keyboard activation.
  		collapsed: true,
  		position: 'topright',

  		// @option autoZIndex: Boolean = true
  		// If `true`, the control will assign zIndexes in increasing order to all of its layers so that the order is preserved when switching them on/off.
  		autoZIndex: true,

  		// @option hideSingleBase: Boolean = false
  		// If `true`, the base layers in the control will be hidden when there is only one.
  		hideSingleBase: false,

  		// @option sortLayers: Boolean = false
  		// Whether to sort the layers. When `false`, layers will keep the order
  		// in which they were added to the control.
  		sortLayers: false,

  		// @option sortFunction: Function = *
  		// A [compare function](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Array/sort)
  		// that will be used for sorting the layers, when `sortLayers` is `true`.
  		// The function receives both the `L.Layer` instances and their names, as in
  		// `sortFunction(layerA, layerB, nameA, nameB)`.
  		// By default, it sorts layers alphabetically by their name.
  		sortFunction: function (layerA, layerB, nameA, nameB) {
  			return nameA < nameB ? -1 : (nameB < nameA ? 1 : 0);
  		}
  	},

  	initialize: function (baseLayers, overlays, options) {
  		setOptions(this, options);

  		this._layerControlInputs = [];
  		this._layers = [];
  		this._lastZIndex = 0;
  		this._handlingClick = false;
  		this._preventClick = false;

  		for (var i in baseLayers) {
  			this._addLayer(baseLayers[i], i);
  		}

  		for (i in overlays) {
  			this._addLayer(overlays[i], i, true);
  		}
  	},

  	onAdd: function (map) {
  		this._initLayout();
  		this._update();

  		this._map = map;
  		map.on('zoomend', this._checkDisabledLayers, this);

  		for (var i = 0; i < this._layers.length; i++) {
  			this._layers[i].layer.on('add remove', this._onLayerChange, this);
  		}

  		return this._container;
  	},

  	addTo: function (map) {
  		Control.prototype.addTo.call(this, map);
  		// Trigger expand after Layers Control has been inserted into DOM so that is now has an actual height.
  		return this._expandIfNotCollapsed();
  	},

  	onRemove: function () {
  		this._map.off('zoomend', this._checkDisabledLayers, this);

  		for (var i = 0; i < this._layers.length; i++) {
  			this._layers[i].layer.off('add remove', this._onLayerChange, this);
  		}
  	},

  	// @method addBaseLayer(layer: Layer, name: String): this
  	// Adds a base layer (radio button entry) with the given name to the control.
  	addBaseLayer: function (layer, name) {
  		this._addLayer(layer, name);
  		return (this._map) ? this._update() : this;
  	},

  	// @method addOverlay(layer: Layer, name: String): this
  	// Adds an overlay (checkbox entry) with the given name to the control.
  	addOverlay: function (layer, name) {
  		this._addLayer(layer, name, true);
  		return (this._map) ? this._update() : this;
  	},

  	// @method removeLayer(layer: Layer): this
  	// Remove the given layer from the control.
  	removeLayer: function (layer) {
  		layer.off('add remove', this._onLayerChange, this);

  		var obj = this._getLayer(stamp(layer));
  		if (obj) {
  			this._layers.splice(this._layers.indexOf(obj), 1);
  		}
  		return (this._map) ? this._update() : this;
  	},

  	// @method expand(): this
  	// Expand the control container if collapsed.
  	expand: function () {
  		addClass(this._container, 'leaflet-control-layers-expanded');
  		this._section.style.height = null;
  		var acceptableHeight = this._map.getSize().y - (this._container.offsetTop + 50);
  		if (acceptableHeight < this._section.clientHeight) {
  			addClass(this._section, 'leaflet-control-layers-scrollbar');
  			this._section.style.height = acceptableHeight + 'px';
  		} else {
  			removeClass(this._section, 'leaflet-control-layers-scrollbar');
  		}
  		this._checkDisabledLayers();
  		return this;
  	},

  	// @method collapse(): this
  	// Collapse the control container if expanded.
  	collapse: function () {
  		removeClass(this._container, 'leaflet-control-layers-expanded');
  		return this;
  	},

  	_initLayout: function () {
  		var className = 'leaflet-control-layers',
  		    container = this._container = create$1('div', className),
  		    collapsed = this.options.collapsed;

  		// makes this work on IE touch devices by stopping it from firing a mouseout event when the touch is released
  		container.setAttribute('aria-haspopup', true);

  		disableClickPropagation(container);
  		disableScrollPropagation(container);

  		var section = this._section = create$1('section', className + '-list');

  		if (collapsed) {
  			this._map.on('click', this.collapse, this);

  			on(container, {
  				mouseenter: this._expandSafely,
  				mouseleave: this.collapse
  			}, this);
  		}

  		var link = this._layersLink = create$1('a', className + '-toggle', container);
  		link.href = '#';
  		link.title = 'Layers';
  		link.setAttribute('role', 'button');

  		on(link, {
  			keydown: function (e) {
  				if (e.keyCode === 13) {
  					this._expandSafely();
  				}
  			},
  			// Certain screen readers intercept the key event and instead send a click event
  			click: function (e) {
  				preventDefault(e);
  				this._expandSafely();
  			}
  		}, this);

  		if (!collapsed) {
  			this.expand();
  		}

  		this._baseLayersList = create$1('div', className + '-base', section);
  		this._separator = create$1('div', className + '-separator', section);
  		this._overlaysList = create$1('div', className + '-overlays', section);

  		container.appendChild(section);
  	},

  	_getLayer: function (id) {
  		for (var i = 0; i < this._layers.length; i++) {

  			if (this._layers[i] && stamp(this._layers[i].layer) === id) {
  				return this._layers[i];
  			}
  		}
  	},

  	_addLayer: function (layer, name, overlay) {
  		if (this._map) {
  			layer.on('add remove', this._onLayerChange, this);
  		}

  		this._layers.push({
  			layer: layer,
  			name: name,
  			overlay: overlay
  		});

  		if (this.options.sortLayers) {
  			this._layers.sort(bind(function (a, b) {
  				return this.options.sortFunction(a.layer, b.layer, a.name, b.name);
  			}, this));
  		}

  		if (this.options.autoZIndex && layer.setZIndex) {
  			this._lastZIndex++;
  			layer.setZIndex(this._lastZIndex);
  		}

  		this._expandIfNotCollapsed();
  	},

  	_update: function () {
  		if (!this._container) { return this; }

  		empty(this._baseLayersList);
  		empty(this._overlaysList);

  		this._layerControlInputs = [];
  		var baseLayersPresent, overlaysPresent, i, obj, baseLayersCount = 0;

  		for (i = 0; i < this._layers.length; i++) {
  			obj = this._layers[i];
  			this._addItem(obj);
  			overlaysPresent = overlaysPresent || obj.overlay;
  			baseLayersPresent = baseLayersPresent || !obj.overlay;
  			baseLayersCount += !obj.overlay ? 1 : 0;
  		}

  		// Hide base layers section if there's only one layer.
  		if (this.options.hideSingleBase) {
  			baseLayersPresent = baseLayersPresent && baseLayersCount > 1;
  			this._baseLayersList.style.display = baseLayersPresent ? '' : 'none';
  		}

  		this._separator.style.display = overlaysPresent && baseLayersPresent ? '' : 'none';

  		return this;
  	},

  	_onLayerChange: function (e) {
  		if (!this._handlingClick) {
  			this._update();
  		}

  		var obj = this._getLayer(stamp(e.target));

  		// @namespace Map
  		// @section Layer events
  		// @event baselayerchange: LayersControlEvent
  		// Fired when the base layer is changed through the [layers control](#control-layers).
  		// @event overlayadd: LayersControlEvent
  		// Fired when an overlay is selected through the [layers control](#control-layers).
  		// @event overlayremove: LayersControlEvent
  		// Fired when an overlay is deselected through the [layers control](#control-layers).
  		// @namespace Control.Layers
  		var type = obj.overlay ?
  			(e.type === 'add' ? 'overlayadd' : 'overlayremove') :
  			(e.type === 'add' ? 'baselayerchange' : null);

  		if (type) {
  			this._map.fire(type, obj);
  		}
  	},

  	// IE7 bugs out if you create a radio dynamically, so you have to do it this hacky way (see https://stackoverflow.com/a/119079)
  	_createRadioElement: function (name, checked) {

  		var radioHtml = '<input type="radio" class="leaflet-control-layers-selector" name="' +
  				name + '"' + (checked ? ' checked="checked"' : '') + '/>';

  		var radioFragment = document.createElement('div');
  		radioFragment.innerHTML = radioHtml;

  		return radioFragment.firstChild;
  	},

  	_addItem: function (obj) {
  		var label = document.createElement('label'),
  		    checked = this._map.hasLayer(obj.layer),
  		    input;

  		if (obj.overlay) {
  			input = document.createElement('input');
  			input.type = 'checkbox';
  			input.className = 'leaflet-control-layers-selector';
  			input.defaultChecked = checked;
  		} else {
  			input = this._createRadioElement('leaflet-base-layers_' + stamp(this), checked);
  		}

  		this._layerControlInputs.push(input);
  		input.layerId = stamp(obj.layer);

  		on(input, 'click', this._onInputClick, this);

  		var name = document.createElement('span');
  		name.innerHTML = ' ' + obj.name;

  		// Helps from preventing layer control flicker when checkboxes are disabled
  		// https://github.com/Leaflet/Leaflet/issues/2771
  		var holder = document.createElement('span');

  		label.appendChild(holder);
  		holder.appendChild(input);
  		holder.appendChild(name);

  		var container = obj.overlay ? this._overlaysList : this._baseLayersList;
  		container.appendChild(label);

  		this._checkDisabledLayers();
  		return label;
  	},

  	_onInputClick: function () {
  		// expanding the control on mobile with a click can cause adding a layer - we don't want this
  		if (this._preventClick) {
  			return;
  		}

  		var inputs = this._layerControlInputs,
  		    input, layer;
  		var addedLayers = [],
  		    removedLayers = [];

  		this._handlingClick = true;

  		for (var i = inputs.length - 1; i >= 0; i--) {
  			input = inputs[i];
  			layer = this._getLayer(input.layerId).layer;

  			if (input.checked) {
  				addedLayers.push(layer);
  			} else if (!input.checked) {
  				removedLayers.push(layer);
  			}
  		}

  		// Bugfix issue 2318: Should remove all old layers before readding new ones
  		for (i = 0; i < removedLayers.length; i++) {
  			if (this._map.hasLayer(removedLayers[i])) {
  				this._map.removeLayer(removedLayers[i]);
  			}
  		}
  		for (i = 0; i < addedLayers.length; i++) {
  			if (!this._map.hasLayer(addedLayers[i])) {
  				this._map.addLayer(addedLayers[i]);
  			}
  		}

  		this._handlingClick = false;

  		this._refocusOnMap();
  	},

  	_checkDisabledLayers: function () {
  		var inputs = this._layerControlInputs,
  		    input,
  		    layer,
  		    zoom = this._map.getZoom();

  		for (var i = inputs.length - 1; i >= 0; i--) {
  			input = inputs[i];
  			layer = this._getLayer(input.layerId).layer;
  			input.disabled = (layer.options.minZoom !== undefined && zoom < layer.options.minZoom) ||
  			                 (layer.options.maxZoom !== undefined && zoom > layer.options.maxZoom);

  		}
  	},

  	_expandIfNotCollapsed: function () {
  		if (this._map && !this.options.collapsed) {
  			this.expand();
  		}
  		return this;
  	},

  	_expandSafely: function () {
  		var section = this._section;
  		this._preventClick = true;
  		on(section, 'click', preventDefault);
  		this.expand();
  		var that = this;
  		setTimeout(function () {
  			off(section, 'click', preventDefault);
  			that._preventClick = false;
  		});
  	}

  });


  // @factory L.control.layers(baselayers?: Object, overlays?: Object, options?: Control.Layers options)
  // Creates a layers control with the given layers. Base layers will be switched with radio buttons, while overlays will be switched with checkboxes. Note that all base layers should be passed in the base layers object, but only one should be added to the map during map instantiation.
  var layers = function (baseLayers, overlays, options) {
  	return new Layers(baseLayers, overlays, options);
  };

  /*
   * @class Control.Zoom
   * @aka L.Control.Zoom
   * @inherits Control
   *
   * A basic zoom control with two buttons (zoom in and zoom out). It is put on the map by default unless you set its [`zoomControl` option](#map-zoomcontrol) to `false`. Extends `Control`.
   */

  var Zoom = Control.extend({
  	// @section
  	// @aka Control.Zoom options
  	options: {
  		position: 'topleft',

  		// @option zoomInText: String = '<span aria-hidden="true">+</span>'
  		// The text set on the 'zoom in' button.
  		zoomInText: '<span aria-hidden="true">+</span>',

  		// @option zoomInTitle: String = 'Zoom in'
  		// The title set on the 'zoom in' button.
  		zoomInTitle: 'Zoom in',

  		// @option zoomOutText: String = '<span aria-hidden="true">&#x2212;</span>'
  		// The text set on the 'zoom out' button.
  		zoomOutText: '<span aria-hidden="true">&#x2212;</span>',

  		// @option zoomOutTitle: String = 'Zoom out'
  		// The title set on the 'zoom out' button.
  		zoomOutTitle: 'Zoom out'
  	},

  	onAdd: function (map) {
  		var zoomName = 'leaflet-control-zoom',
  		    container = create$1('div', zoomName + ' leaflet-bar'),
  		    options = this.options;

  		this._zoomInButton  = this._createButton(options.zoomInText, options.zoomInTitle,
  		        zoomName + '-in',  container, this._zoomIn);
  		this._zoomOutButton = this._createButton(options.zoomOutText, options.zoomOutTitle,
  		        zoomName + '-out', container, this._zoomOut);

  		this._updateDisabled();
  		map.on('zoomend zoomlevelschange', this._updateDisabled, this);

  		return container;
  	},

  	onRemove: function (map) {
  		map.off('zoomend zoomlevelschange', this._updateDisabled, this);
  	},

  	disable: function () {
  		this._disabled = true;
  		this._updateDisabled();
  		return this;
  	},

  	enable: function () {
  		this._disabled = false;
  		this._updateDisabled();
  		return this;
  	},

  	_zoomIn: function (e) {
  		if (!this._disabled && this._map._zoom < this._map.getMaxZoom()) {
  			this._map.zoomIn(this._map.options.zoomDelta * (e.shiftKey ? 3 : 1));
  		}
  	},

  	_zoomOut: function (e) {
  		if (!this._disabled && this._map._zoom > this._map.getMinZoom()) {
  			this._map.zoomOut(this._map.options.zoomDelta * (e.shiftKey ? 3 : 1));
  		}
  	},

  	_createButton: function (html, title, className, container, fn) {
  		var link = create$1('a', className, container);
  		link.innerHTML = html;
  		link.href = '#';
  		link.title = title;

  		/*
  		 * Will force screen readers like VoiceOver to read this as "Zoom in - button"
  		 */
  		link.setAttribute('role', 'button');
  		link.setAttribute('aria-label', title);

  		disableClickPropagation(link);
  		on(link, 'click', stop);
  		on(link, 'click', fn, this);
  		on(link, 'click', this._refocusOnMap, this);

  		return link;
  	},

  	_updateDisabled: function () {
  		var map = this._map,
  		    className = 'leaflet-disabled';

  		removeClass(this._zoomInButton, className);
  		removeClass(this._zoomOutButton, className);
  		this._zoomInButton.setAttribute('aria-disabled', 'false');
  		this._zoomOutButton.setAttribute('aria-disabled', 'false');

  		if (this._disabled || map._zoom === map.getMinZoom()) {
  			addClass(this._zoomOutButton, className);
  			this._zoomOutButton.setAttribute('aria-disabled', 'true');
  		}
  		if (this._disabled || map._zoom === map.getMaxZoom()) {
  			addClass(this._zoomInButton, className);
  			this._zoomInButton.setAttribute('aria-disabled', 'true');
  		}
  	}
  });

  // @namespace Map
  // @section Control options
  // @option zoomControl: Boolean = true
  // Whether a [zoom control](#control-zoom) is added to the map by default.
  Map.mergeOptions({
  	zoomControl: true
  });

  Map.addInitHook(function () {
  	if (this.options.zoomControl) {
  		// @section Controls
  		// @property zoomControl: Control.Zoom
  		// The default zoom control (only available if the
  		// [`zoomControl` option](#map-zoomcontrol) was `true` when creating the map).
  		this.zoomControl = new Zoom();
  		this.addControl(this.zoomControl);
  	}
  });

  // @namespace Control.Zoom
  // @factory L.control.zoom(options: Control.Zoom options)
  // Creates a zoom control
  var zoom = function (options) {
  	return new Zoom(options);
  };

  /*
   * @class Control.Scale
   * @aka L.Control.Scale
   * @inherits Control
   *
   * A simple scale control that shows the scale of the current center of screen in metric (m/km) and imperial (mi/ft) systems. Extends `Control`.
   *
   * @example
   *
   * ```js
   * L.control.scale().addTo(map);
   * ```
   */

  var Scale = Control.extend({
  	// @section
  	// @aka Control.Scale options
  	options: {
  		position: 'bottomleft',

  		// @option maxWidth: Number = 100
  		// Maximum width of the control in pixels. The width is set dynamically to show round values (e.g. 100, 200, 500).
  		maxWidth: 100,

  		// @option metric: Boolean = True
  		// Whether to show the metric scale line (m/km).
  		metric: true,

  		// @option imperial: Boolean = True
  		// Whether to show the imperial scale line (mi/ft).
  		imperial: true

  		// @option updateWhenIdle: Boolean = false
  		// If `true`, the control is updated on [`moveend`](#map-moveend), otherwise it's always up-to-date (updated on [`move`](#map-move)).
  	},

  	onAdd: function (map) {
  		var className = 'leaflet-control-scale',
  		    container = create$1('div', className),
  		    options = this.options;

  		this._addScales(options, className + '-line', container);

  		map.on(options.updateWhenIdle ? 'moveend' : 'move', this._update, this);
  		map.whenReady(this._update, this);

  		return container;
  	},

  	onRemove: function (map) {
  		map.off(this.options.updateWhenIdle ? 'moveend' : 'move', this._update, this);
  	},

  	_addScales: function (options, className, container) {
  		if (options.metric) {
  			this._mScale = create$1('div', className, container);
  		}
  		if (options.imperial) {
  			this._iScale = create$1('div', className, container);
  		}
  	},

  	_update: function () {
  		var map = this._map,
  		    y = map.getSize().y / 2;

  		var maxMeters = map.distance(
  			map.containerPointToLatLng([0, y]),
  			map.containerPointToLatLng([this.options.maxWidth, y]));

  		this._updateScales(maxMeters);
  	},

  	_updateScales: function (maxMeters) {
  		if (this.options.metric && maxMeters) {
  			this._updateMetric(maxMeters);
  		}
  		if (this.options.imperial && maxMeters) {
  			this._updateImperial(maxMeters);
  		}
  	},

  	_updateMetric: function (maxMeters) {
  		var meters = this._getRoundNum(maxMeters),
  		    label = meters < 1000 ? meters + ' m' : (meters / 1000) + ' km';

  		this._updateScale(this._mScale, label, meters / maxMeters);
  	},

  	_updateImperial: function (maxMeters) {
  		var maxFeet = maxMeters * 3.2808399,
  		    maxMiles, miles, feet;

  		if (maxFeet > 5280) {
  			maxMiles = maxFeet / 5280;
  			miles = this._getRoundNum(maxMiles);
  			this._updateScale(this._iScale, miles + ' mi', miles / maxMiles);

  		} else {
  			feet = this._getRoundNum(maxFeet);
  			this._updateScale(this._iScale, feet + ' ft', feet / maxFeet);
  		}
  	},

  	_updateScale: function (scale, text, ratio) {
  		scale.style.width = Math.round(this.options.maxWidth * ratio) + 'px';
  		scale.innerHTML = text;
  	},

  	_getRoundNum: function (num) {
  		var pow10 = Math.pow(10, (Math.floor(num) + '').length - 1),
  		    d = num / pow10;

  		d = d >= 10 ? 10 :
  		    d >= 5 ? 5 :
  		    d >= 3 ? 3 :
  		    d >= 2 ? 2 : 1;

  		return pow10 * d;
  	}
  });


  // @factory L.control.scale(options?: Control.Scale options)
  // Creates an scale control with the given options.
  var scale = function (options) {
  	return new Scale(options);
  };

  var ukrainianFlag = '<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="12" height="8" viewBox="0 0 12 8" class="leaflet-attribution-flag"><path fill="#4C7BE1" d="M0 0h12v4H0z"/><path fill="#FFD500" d="M0 4h12v3H0z"/><path fill="#E0BC00" d="M0 7h12v1H0z"/></svg>';


  /*
   * @class Control.Attribution
   * @aka L.Control.Attribution
   * @inherits Control
   *
   * The attribution control allows you to display attribution data in a small text box on a map. It is put on the map by default unless you set its [`attributionControl` option](#map-attributioncontrol) to `false`, and it fetches attribution texts from layers with the [`getAttribution` method](#layer-getattribution) automatically. Extends Control.
   */

  var Attribution = Control.extend({
  	// @section
  	// @aka Control.Attribution options
  	options: {
  		position: 'bottomright',

  		// @option prefix: String|false = 'Leaflet'
  		// The HTML text shown before the attributions. Pass `false` to disable.
  		prefix: '<a href="https://leafletjs.com" title="A JavaScript library for interactive maps">' + (Browser.inlineSvg ? ukrainianFlag + ' ' : '') + 'Leaflet</a>'
  	},

  	initialize: function (options) {
  		setOptions(this, options);

  		this._attributions = {};
  	},

  	onAdd: function (map) {
  		map.attributionControl = this;
  		this._container = create$1('div', 'leaflet-control-attribution');
  		disableClickPropagation(this._container);

  		// TODO ugly, refactor
  		for (var i in map._layers) {
  			if (map._layers[i].getAttribution) {
  				this.addAttribution(map._layers[i].getAttribution());
  			}
  		}

  		this._update();

  		map.on('layeradd', this._addAttribution, this);

  		return this._container;
  	},

  	onRemove: function (map) {
  		map.off('layeradd', this._addAttribution, this);
  	},

  	_addAttribution: function (ev) {
  		if (ev.layer.getAttribution) {
  			this.addAttribution(ev.layer.getAttribution());
  			ev.layer.once('remove', function () {
  				this.removeAttribution(ev.layer.getAttribution());
  			}, this);
  		}
  	},

  	// @method setPrefix(prefix: String|false): this
  	// The HTML text shown before the attributions. Pass `false` to disable.
  	setPrefix: function (prefix) {
  		this.options.prefix = prefix;
  		this._update();
  		return this;
  	},

  	// @method addAttribution(text: String): this
  	// Adds an attribution text (e.g. `'&copy; OpenStreetMap contributors'`).
  	addAttribution: function (text) {
  		if (!text) { return this; }

  		if (!this._attributions[text]) {
  			this._attributions[text] = 0;
  		}
  		this._attributions[text]++;

  		this._update();

  		return this;
  	},

  	// @method removeAttribution(text: String): this
  	// Removes an attribution text.
  	removeAttribution: function (text) {
  		if (!text) { return this; }

  		if (this._attributions[text]) {
  			this._attributions[text]--;
  			this._update();
  		}

  		return this;
  	},

  	_update: function () {
  		if (!this._map) { return; }

  		var attribs = [];

  		for (var i in this._attributions) {
  			if (this._attributions[i]) {
  				attribs.push(i);
  			}
  		}

  		var prefixAndAttribs = [];

  		if (this.options.prefix) {
  			prefixAndAttribs.push(this.options.prefix);
  		}
  		if (attribs.length) {
  			prefixAndAttribs.push(attribs.join(', '));
  		}

  		this._container.innerHTML = prefixAndAttribs.join(' <span aria-hidden="true">|</span> ');
  	}
  });

  // @namespace Map
  // @section Control options
  // @option attributionControl: Boolean = true
  // Whether a [attribution control](#control-attribution) is added to the map by default.
  Map.mergeOptions({
  	attributionControl: true
  });

  Map.addInitHook(function () {
  	if (this.options.attributionControl) {
  		new Attribution().addTo(this);
  	}
  });

  // @namespace Control.Attribution
  // @factory L.control.attribution(options: Control.Attribution options)
  // Creates an attribution control.
  var attribution = function (options) {
  	return new Attribution(options);
  };

  Control.Layers = Layers;
  Control.Zoom = Zoom;
  Control.Scale = Scale;
  Control.Attribution = Attribution;

  control.layers = layers;
  control.zoom = zoom;
  control.scale = scale;
  control.attribution = attribution;

  /*
  	L.Handler is a base class for handler classes that are used internally to inject
  	interaction features like dragging to classes like Map and Marker.
  */

  // @class Handler
  // @aka L.Handler
  // Abstract class for map interaction handlers

  var Handler = Class.extend({
  	initialize: function (map) {
  		this._map = map;
  	},

  	// @method enable(): this
  	// Enables the handler
  	enable: function () {
  		if (this._enabled) { return this; }

  		this._enabled = true;
  		this.addHooks();
  		return this;
  	},

  	// @method disable(): this
  	// Disables the handler
  	disable: function () {
  		if (!this._enabled) { return this; }

  		this._enabled = false;
  		this.removeHooks();
  		return this;
  	},

  	// @method enabled(): Boolean
  	// Returns `true` if the handler is enabled
  	enabled: function () {
  		return !!this._enabled;
  	}

  	// @section Extension methods
  	// Classes inheriting from `Handler` must implement the two following methods:
  	// @method addHooks()
  	// Called when the handler is enabled, should add event hooks.
  	// @method removeHooks()
  	// Called when the handler is disabled, should remove the event hooks added previously.
  });

  // @section There is static function which can be called without instantiating L.Handler:
  // @function addTo(map: Map, name: String): this
  // Adds a new Handler to the given map with the given name.
  Handler.addTo = function (map, name) {
  	map.addHandler(name, this);
  	return this;
  };

  var Mixin = {Events: Events};

  /*
   * @class Draggable
   * @aka L.Draggable
   * @inherits Evented
   *
   * A class for making DOM elements draggable (including touch support).
   * Used internally for map and marker dragging. Only works for elements
   * that were positioned with [`L.DomUtil.setPosition`](#domutil-setposition).
   *
   * @example
   * ```js
   * var draggable = new L.Draggable(elementToDrag);
   * draggable.enable();
   * ```
   */

  var START = Browser.touch ? 'touchstart mousedown' : 'mousedown';

  var Draggable = Evented.extend({

  	options: {
  		// @section
  		// @aka Draggable options
  		// @option clickTolerance: Number = 3
  		// The max number of pixels a user can shift the mouse pointer during a click
  		// for it to be considered a valid click (as opposed to a mouse drag).
  		clickTolerance: 3
  	},

  	// @constructor L.Draggable(el: HTMLElement, dragHandle?: HTMLElement, preventOutline?: Boolean, options?: Draggable options)
  	// Creates a `Draggable` object for moving `el` when you start dragging the `dragHandle` element (equals `el` itself by default).
  	initialize: function (element, dragStartTarget, preventOutline, options) {
  		setOptions(this, options);

  		this._element = element;
  		this._dragStartTarget = dragStartTarget || element;
  		this._preventOutline = preventOutline;
  	},

  	// @method enable()
  	// Enables the dragging ability
  	enable: function () {
  		if (this._enabled) { return; }

  		on(this._dragStartTarget, START, this._onDown, this);

  		this._enabled = true;
  	},

  	// @method disable()
  	// Disables the dragging ability
  	disable: function () {
  		if (!this._enabled) { return; }

  		// If we're currently dragging this draggable,
  		// disabling it counts as first ending the drag.
  		if (Draggable._dragging === this) {
  			this.finishDrag(true);
  		}

  		off(this._dragStartTarget, START, this._onDown, this);

  		this._enabled = false;
  		this._moved = false;
  	},

  	_onDown: function (e) {
  		// Ignore the event if disabled; this happens in IE11
  		// under some circumstances, see #3666.
  		if (!this._enabled) { return; }

  		this._moved = false;

  		if (hasClass(this._element, 'leaflet-zoom-anim')) { return; }

  		if (e.touches && e.touches.length !== 1) {
  			// Finish dragging to avoid conflict with touchZoom
  			if (Draggable._dragging === this) {
  				this.finishDrag();
  			}
  			return;
  		}

  		if (Draggable._dragging || e.shiftKey || ((e.which !== 1) && (e.button !== 1) && !e.touches)) { return; }
  		Draggable._dragging = this;  // Prevent dragging multiple objects at once.

  		if (this._preventOutline) {
  			preventOutline(this._element);
  		}

  		disableImageDrag();
  		disableTextSelection();

  		if (this._moving) { return; }

  		// @event down: Event
  		// Fired when a drag is about to start.
  		this.fire('down');

  		var first = e.touches ? e.touches[0] : e,
  		    sizedParent = getSizedParentNode(this._element);

  		this._startPoint = new Point(first.clientX, first.clientY);
  		this._startPos = getPosition(this._element);

  		// Cache the scale, so that we can continuously compensate for it during drag (_onMove).
  		this._parentScale = getScale(sizedParent);

  		var mouseevent = e.type === 'mousedown';
  		on(document, mouseevent ? 'mousemove' : 'touchmove', this._onMove, this);
  		on(document, mouseevent ? 'mouseup' : 'touchend touchcancel', this._onUp, this);
  	},

  	_onMove: function (e) {
  		// Ignore the event if disabled; this happens in IE11
  		// under some circumstances, see #3666.
  		if (!this._enabled) { return; }

  		if (e.touches && e.touches.length > 1) {
  			this._moved = true;
  			return;
  		}

  		var first = (e.touches && e.touches.length === 1 ? e.touches[0] : e),
  		    offset = new Point(first.clientX, first.clientY)._subtract(this._startPoint);

  		if (!offset.x && !offset.y) { return; }
  		if (Math.abs(offset.x) + Math.abs(offset.y) < this.options.clickTolerance) { return; }

  		// We assume that the parent container's position, border and scale do not change for the duration of the drag.
  		// Therefore there is no need to account for the position and border (they are eliminated by the subtraction)
  		// and we can use the cached value for the scale.
  		offset.x /= this._parentScale.x;
  		offset.y /= this._parentScale.y;

  		preventDefault(e);

  		if (!this._moved) {
  			// @event dragstart: Event
  			// Fired when a drag starts
  			this.fire('dragstart');

  			this._moved = true;

  			addClass(document.body, 'leaflet-dragging');

  			this._lastTarget = e.target || e.srcElement;
  			// IE and Edge do not give the <use> element, so fetch it
  			// if necessary
  			if (window.SVGElementInstance && this._lastTarget instanceof window.SVGElementInstance) {
  				this._lastTarget = this._lastTarget.correspondingUseElement;
  			}
  			addClass(this._lastTarget, 'leaflet-drag-target');
  		}

  		this._newPos = this._startPos.add(offset);
  		this._moving = true;

  		this._lastEvent = e;
  		this._updatePosition();
  	},

  	_updatePosition: function () {
  		var e = {originalEvent: this._lastEvent};

  		// @event predrag: Event
  		// Fired continuously during dragging *before* each corresponding
  		// update of the element's position.
  		this.fire('predrag', e);
  		setPosition(this._element, this._newPos);

  		// @event drag: Event
  		// Fired continuously during dragging.
  		this.fire('drag', e);
  	},

  	_onUp: function () {
  		// Ignore the event if disabled; this happens in IE11
  		// under some circumstances, see #3666.
  		if (!this._enabled) { return; }
  		this.finishDrag();
  	},

  	finishDrag: function (noInertia) {
  		removeClass(document.body, 'leaflet-dragging');

  		if (this._lastTarget) {
  			removeClass(this._lastTarget, 'leaflet-drag-target');
  			this._lastTarget = null;
  		}

  		off(document, 'mousemove touchmove', this._onMove, this);
  		off(document, 'mouseup touchend touchcancel', this._onUp, this);

  		enableImageDrag();
  		enableTextSelection();

  		var fireDragend = this._moved && this._moving;

  		this._moving = false;
  		Draggable._dragging = false;

  		if (fireDragend) {
  			// @event dragend: DragEndEvent
  			// Fired when the drag ends.
  			this.fire('dragend', {
  				noInertia: noInertia,
  				distance: this._newPos.distanceTo(this._startPos)
  			});
  		}
  	}

  });

  /*
   * @namespace PolyUtil
   * Various utility functions for polygon geometries.
   */

  /* @function clipPolygon(points: Point[], bounds: Bounds, round?: Boolean): Point[]
   * Clips the polygon geometry defined by the given `points` by the given bounds (using the [Sutherland-Hodgman algorithm](https://en.wikipedia.org/wiki/Sutherland%E2%80%93Hodgman_algorithm)).
   * Used by Leaflet to only show polygon points that are on the screen or near, increasing
   * performance. Note that polygon points needs different algorithm for clipping
   * than polyline, so there's a separate method for it.
   */
  function clipPolygon(points, bounds, round) {
  	var clippedPoints,
  	    edges = [1, 4, 2, 8],
  	    i, j, k,
  	    a, b,
  	    len, edge, p;

  	for (i = 0, len = points.length; i < len; i++) {
  		points[i]._code = _getBitCode(points[i], bounds);
  	}

  	// for each edge (left, bottom, right, top)
  	for (k = 0; k < 4; k++) {
  		edge = edges[k];
  		clippedPoints = [];

  		for (i = 0, len = points.length, j = len - 1; i < len; j = i++) {
  			a = points[i];
  			b = points[j];

  			// if a is inside the clip window
  			if (!(a._code & edge)) {
  				// if b is outside the clip window (a->b goes out of screen)
  				if (b._code & edge) {
  					p = _getEdgeIntersection(b, a, edge, bounds, round);
  					p._code = _getBitCode(p, bounds);
  					clippedPoints.push(p);
  				}
  				clippedPoints.push(a);

  			// else if b is inside the clip window (a->b enters the screen)
  			} else if (!(b._code & edge)) {
  				p = _getEdgeIntersection(b, a, edge, bounds, round);
  				p._code = _getBitCode(p, bounds);
  				clippedPoints.push(p);
  			}
  		}
  		points = clippedPoints;
  	}

  	return points;
  }

  /* @function polygonCenter(latlngs: LatLng[], crs: CRS): LatLng
   * Returns the center ([centroid](http://en.wikipedia.org/wiki/Centroid)) of the passed LatLngs (first ring) from a polygon.
   */
  function polygonCenter(latlngs, crs) {
  	var i, j, p1, p2, f, area, x, y, center;

  	if (!latlngs || latlngs.length === 0) {
  		throw new Error('latlngs not passed');
  	}

  	if (!isFlat(latlngs)) {
  		console.warn('latlngs are not flat! Only the first ring will be used');
  		latlngs = latlngs[0];
  	}

  	var centroidLatLng = toLatLng([0, 0]);

  	var bounds = toLatLngBounds(latlngs);
  	var areaBounds = bounds.getNorthWest().distanceTo(bounds.getSouthWest()) * bounds.getNorthEast().distanceTo(bounds.getNorthWest());
  	// tests showed that below 1700 rounding errors are happening
  	if (areaBounds < 1700) {
  		// getting a inexact center, to move the latlngs near to [0, 0] to prevent rounding errors
  		centroidLatLng = centroid(latlngs);
  	}

  	var len = latlngs.length;
  	var points = [];
  	for (i = 0; i < len; i++) {
  		var latlng = toLatLng(latlngs[i]);
  		points.push(crs.project(toLatLng([latlng.lat - centroidLatLng.lat, latlng.lng - centroidLatLng.lng])));
  	}

  	area = x = y = 0;

  	// polygon centroid algorithm;
  	for (i = 0, j = len - 1; i < len; j = i++) {
  		p1 = points[i];
  		p2 = points[j];

  		f = p1.y * p2.x - p2.y * p1.x;
  		x += (p1.x + p2.x) * f;
  		y += (p1.y + p2.y) * f;
  		area += f * 3;
  	}

  	if (area === 0) {
  		// Polygon is so small that all points are on same pixel.
  		center = points[0];
  	} else {
  		center = [x / area, y / area];
  	}

  	var latlngCenter = crs.unproject(toPoint(center));
  	return toLatLng([latlngCenter.lat + centroidLatLng.lat, latlngCenter.lng + centroidLatLng.lng]);
  }

  /* @function centroid(latlngs: LatLng[]): LatLng
   * Returns the 'center of mass' of the passed LatLngs.
   */
  function centroid(coords) {
  	var latSum = 0;
  	var lngSum = 0;
  	var len = 0;
  	for (var i = 0; i < coords.length; i++) {
  		var latlng = toLatLng(coords[i]);
  		latSum += latlng.lat;
  		lngSum += latlng.lng;
  		len++;
  	}
  	return toLatLng([latSum / len, lngSum / len]);
  }

  var PolyUtil = {
    __proto__: null,
    clipPolygon: clipPolygon,
    polygonCenter: polygonCenter,
    centroid: centroid
  };

  /*
   * @namespace LineUtil
   *
   * Various utility functions for polyline points processing, used by Leaflet internally to make polylines lightning-fast.
   */

  // Simplify polyline with vertex reduction and Douglas-Peucker simplification.
  // Improves rendering performance dramatically by lessening the number of points to draw.

  // @function simplify(points: Point[], tolerance: Number): Point[]
  // Dramatically reduces the number of points in a polyline while retaining
  // its shape and returns a new array of simplified points, using the
  // [Ramer-Douglas-Peucker algorithm](https://en.wikipedia.org/wiki/Ramer-Douglas-Peucker_algorithm).
  // Used for a huge performance boost when processing/displaying Leaflet polylines for
  // each zoom level and also reducing visual noise. tolerance affects the amount of
  // simplification (lesser value means higher quality but slower and with more points).
  // Also released as a separated micro-library [Simplify.js](https://mourner.github.io/simplify-js/).
  function simplify(points, tolerance) {
  	if (!tolerance || !points.length) {
  		return points.slice();
  	}

  	var sqTolerance = tolerance * tolerance;

  	    // stage 1: vertex reduction
  	    points = _reducePoints(points, sqTolerance);

  	    // stage 2: Douglas-Peucker simplification
  	    points = _simplifyDP(points, sqTolerance);

  	return points;
  }

  // @function pointToSegmentDistance(p: Point, p1: Point, p2: Point): Number
  // Returns the distance between point `p` and segment `p1` to `p2`.
  function pointToSegmentDistance(p, p1, p2) {
  	return Math.sqrt(_sqClosestPointOnSegment(p, p1, p2, true));
  }

  // @function closestPointOnSegment(p: Point, p1: Point, p2: Point): Number
  // Returns the closest point from a point `p` on a segment `p1` to `p2`.
  function closestPointOnSegment(p, p1, p2) {
  	return _sqClosestPointOnSegment(p, p1, p2);
  }

  // Ramer-Douglas-Peucker simplification, see https://en.wikipedia.org/wiki/Ramer-Douglas-Peucker_algorithm
  function _simplifyDP(points, sqTolerance) {

  	var len = points.length,
  	    ArrayConstructor = typeof Uint8Array !== undefined + '' ? Uint8Array : Array,
  	    markers = new ArrayConstructor(len);

  	    markers[0] = markers[len - 1] = 1;

  	_simplifyDPStep(points, markers, sqTolerance, 0, len - 1);

  	var i,
  	    newPoints = [];

  	for (i = 0; i < len; i++) {
  		if (markers[i]) {
  			newPoints.push(points[i]);
  		}
  	}

  	return newPoints;
  }

  function _simplifyDPStep(points, markers, sqTolerance, first, last) {

  	var maxSqDist = 0,
  	index, i, sqDist;

  	for (i = first + 1; i <= last - 1; i++) {
  		sqDist = _sqClosestPointOnSegment(points[i], points[first], points[last], true);

  		if (sqDist > maxSqDist) {
  			index = i;
  			maxSqDist = sqDist;
  		}
  	}

  	if (maxSqDist > sqTolerance) {
  		markers[index] = 1;

  		_simplifyDPStep(points, markers, sqTolerance, first, index);
  		_simplifyDPStep(points, markers, sqTolerance, index, last);
  	}
  }

  // reduce points that are too close to each other to a single point
  function _reducePoints(points, sqTolerance) {
  	var reducedPoints = [points[0]];

  	for (var i = 1, prev = 0, len = points.length; i < len; i++) {
  		if (_sqDist(points[i], points[prev]) > sqTolerance) {
  			reducedPoints.push(points[i]);
  			prev = i;
  		}
  	}
  	if (prev < len - 1) {
  		reducedPoints.push(points[len - 1]);
  	}
  	return reducedPoints;
  }

  var _lastCode;

  // @function clipSegment(a: Point, b: Point, bounds: Bounds, useLastCode?: Boolean, round?: Boolean): Point[]|Boolean
  // Clips the segment a to b by rectangular bounds with the
  // [Cohen-Sutherland algorithm](https://en.wikipedia.org/wiki/Cohen%E2%80%93Sutherland_algorithm)
  // (modifying the segment points directly!). Used by Leaflet to only show polyline
  // points that are on the screen or near, increasing performance.
  function clipSegment(a, b, bounds, useLastCode, round) {
  	var codeA = useLastCode ? _lastCode : _getBitCode(a, bounds),
  	    codeB = _getBitCode(b, bounds),

  	    codeOut, p, newCode;

  	    // save 2nd code to avoid calculating it on the next segment
  	    _lastCode = codeB;

  	while (true) {
  		// if a,b is inside the clip window (trivial accept)
  		if (!(codeA | codeB)) {
  			return [a, b];
  		}

  		// if a,b is outside the clip window (trivial reject)
  		if (codeA & codeB) {
  			return false;
  		}

  		// other cases
  		codeOut = codeA || codeB;
  		p = _getEdgeIntersection(a, b, codeOut, bounds, round);
  		newCode = _getBitCode(p, bounds);

  		if (codeOut === codeA) {
  			a = p;
  			codeA = newCode;
  		} else {
  			b = p;
  			codeB = newCode;
  		}
  	}
  }

  function _getEdgeIntersection(a, b, code, bounds, round) {
  	var dx = b.x - a.x,
  	    dy = b.y - a.y,
  	    min = bounds.min,
  	    max = bounds.max,
  	    x, y;

  	if (code & 8) { // top
  		x = a.x + dx * (max.y - a.y) / dy;
  		y = max.y;

  	} else if (code & 4) { // bottom
  		x = a.x + dx * (min.y - a.y) / dy;
  		y = min.y;

  	} else if (code & 2) { // right
  		x = max.x;
  		y = a.y + dy * (max.x - a.x) / dx;

  	} else if (code & 1) { // left
  		x = min.x;
  		y = a.y + dy * (min.x - a.x) / dx;
  	}

  	return new Point(x, y, round);
  }

  function _getBitCode(p, bounds) {
  	var code = 0;

  	if (p.x < bounds.min.x) { // left
  		code |= 1;
  	} else if (p.x > bounds.max.x) { // right
  		code |= 2;
  	}

  	if (p.y < bounds.min.y) { // bottom
  		code |= 4;
  	} else if (p.y > bounds.max.y) { // top
  		code |= 8;
  	}

  	return code;
  }

  // square distance (to avoid unnecessary Math.sqrt calls)
  function _sqDist(p1, p2) {
  	var dx = p2.x - p1.x,
  	    dy = p2.y - p1.y;
  	return dx * dx + dy * dy;
  }

  // return closest point on segment or distance to that point
  function _sqClosestPointOnSegment(p, p1, p2, sqDist) {
  	var x = p1.x,
  	    y = p1.y,
  	    dx = p2.x - x,
  	    dy = p2.y - y,
  	    dot = dx * dx + dy * dy,
  	    t;

  	if (dot > 0) {
  		t = ((p.x - x) * dx + (p.y - y) * dy) / dot;

  		if (t > 1) {
  			x = p2.x;
  			y = p2.y;
  		} else if (t > 0) {
  			x += dx * t;
  			y += dy * t;
  		}
  	}

  	dx = p.x - x;
  	dy = p.y - y;

  	return sqDist ? dx * dx + dy * dy : new Point(x, y);
  }


  // @function isFlat(latlngs: LatLng[]): Boolean
  // Returns true if `latlngs` is a flat array, false is nested.
  function isFlat(latlngs) {
  	return !isArray(latlngs[0]) || (typeof latlngs[0][0] !== 'object' && typeof latlngs[0][0] !== 'undefined');
  }

  function _flat(latlngs) {
  	console.warn('Deprecated use of _flat, please use L.LineUtil.isFlat instead.');
  	return isFlat(latlngs);
  }

  /* @function polylineCenter(latlngs: LatLng[], crs: CRS): LatLng
   * Returns the center ([centroid](http://en.wikipedia.org/wiki/Centroid)) of the passed LatLngs (first ring) from a polyline.
   */
  function polylineCenter(latlngs, crs) {
  	var i, halfDist, segDist, dist, p1, p2, ratio, center;

  	if (!latlngs || latlngs.length === 0) {
  		throw new Error('latlngs not passed');
  	}

  	if (!isFlat(latlngs)) {
  		console.warn('latlngs are not flat! Only the first ring will be used');
  		latlngs = latlngs[0];
  	}

  	var centroidLatLng = toLatLng([0, 0]);

  	var bounds = toLatLngBounds(latlngs);
  	var areaBounds = bounds.getNorthWest().distanceTo(bounds.getSouthWest()) * bounds.getNorthEast().distanceTo(bounds.getNorthWest());
  	// tests showed that below 1700 rounding errors are happening
  	if (areaBounds < 1700) {
  		// getting a inexact center, to move the latlngs near to [0, 0] to prevent rounding errors
  		centroidLatLng = centroid(latlngs);
  	}

  	var len = latlngs.length;
  	var points = [];
  	for (i = 0; i < len; i++) {
  		var latlng = toLatLng(latlngs[i]);
  		points.push(crs.project(toLatLng([latlng.lat - centroidLatLng.lat, latlng.lng - centroidLatLng.lng])));
  	}

  	for (i = 0, halfDist = 0; i < len - 1; i++) {
  		halfDist += points[i].distanceTo(points[i + 1]) / 2;
  	}

  	// The line is so small in the current view that all points are on the same pixel.
  	if (halfDist === 0) {
  		center = points[0];
  	} else {
  		for (i = 0, dist = 0; i < len - 1; i++) {
  			p1 = points[i];
  			p2 = points[i + 1];
  			segDist = p1.distanceTo(p2);
  			dist += segDist;

  			if (dist > halfDist) {
  				ratio = (dist - halfDist) / segDist;
  				center = [
  					p2.x - ratio * (p2.x - p1.x),
  					p2.y - ratio * (p2.y - p1.y)
  				];
  				break;
  			}
  		}
  	}

  	var latlngCenter = crs.unproject(toPoint(center));
  	return toLatLng([latlngCenter.lat + centroidLatLng.lat, latlngCenter.lng + centroidLatLng.lng]);
  }

  var LineUtil = {
    __proto__: null,
    simplify: simplify,
    pointToSegmentDistance: pointToSegmentDistance,
    closestPointOnSegment: closestPointOnSegment,
    clipSegment: clipSegment,
    _getEdgeIntersection: _getEdgeIntersection,
    _getBitCode: _getBitCode,
    _sqClosestPointOnSegment: _sqClosestPointOnSegment,
    isFlat: isFlat,
    _flat: _flat,
    polylineCenter: polylineCenter
  };

  /*
   * @namespace Projection
   * @section
   * Leaflet comes with a set of already defined Projections out of the box:
   *
   * @projection L.Projection.LonLat
   *
   * Equirectangular, or Plate Carree projection — the most simple projection,
   * mostly used by GIS enthusiasts. Directly maps `x` as longitude, and `y` as
   * latitude. Also suitable for flat worlds, e.g. game maps. Used by the
   * `EPSG:4326` and `Simple` CRS.
   */

  var LonLat = {
  	project: function (latlng) {
  		return new Point(latlng.lng, latlng.lat);
  	},

  	unproject: function (point) {
  		return new LatLng(point.y, point.x);
  	},

  	bounds: new Bounds([-180, -90], [180, 90])
  };

  /*
   * @namespace Projection
   * @projection L.Projection.Mercator
   *
   * Elliptical Mercator projection — more complex than Spherical Mercator. Assumes that Earth is an ellipsoid. Used by the EPSG:3395 CRS.
   */

  var Mercator = {
  	R: 6378137,
  	R_MINOR: 6356752.314245179,

  	bounds: new Bounds([-20037508.34279, -15496570.73972], [20037508.34279, 18764656.23138]),

  	project: function (latlng) {
  		var d = Math.PI / 180,
  		    r = this.R,
  		    y = latlng.lat * d,
  		    tmp = this.R_MINOR / r,
  		    e = Math.sqrt(1 - tmp * tmp),
  		    con = e * Math.sin(y);

  		var ts = Math.tan(Math.PI / 4 - y / 2) / Math.pow((1 - con) / (1 + con), e / 2);
  		y = -r * Math.log(Math.max(ts, 1E-10));

  		return new Point(latlng.lng * d * r, y);
  	},

  	unproject: function (point) {
  		var d = 180 / Math.PI,
  		    r = this.R,
  		    tmp = this.R_MINOR / r,
  		    e = Math.sqrt(1 - tmp * tmp),
  		    ts = Math.exp(-point.y / r),
  		    phi = Math.PI / 2 - 2 * Math.atan(ts);

  		for (var i = 0, dphi = 0.1, con; i < 15 && Math.abs(dphi) > 1e-7; i++) {
  			con = e * Math.sin(phi);
  			con = Math.pow((1 - con) / (1 + con), e / 2);
  			dphi = Math.PI / 2 - 2 * Math.atan(ts * con) - phi;
  			phi += dphi;
  		}

  		return new LatLng(phi * d, point.x * d / r);
  	}
  };

  /*
   * @class Projection

   * An object with methods for projecting geographical coordinates of the world onto
   * a flat surface (and back). See [Map projection](https://en.wikipedia.org/wiki/Map_projection).

   * @property bounds: Bounds
   * The bounds (specified in CRS units) where the projection is valid

   * @method project(latlng: LatLng): Point
   * Projects geographical coordinates into a 2D point.
   * Only accepts actual `L.LatLng` instances, not arrays.

   * @method unproject(point: Point): LatLng
   * The inverse of `project`. Projects a 2D point into a geographical location.
   * Only accepts actual `L.Point` instances, not arrays.

   * Note that the projection instances do not inherit from Leaflet's `Class` object,
   * and can't be instantiated. Also, new classes can't inherit from them,
   * and methods can't be added to them with the `include` function.

   */

  var index = {
    __proto__: null,
    LonLat: LonLat,
    Mercator: Mercator,
    SphericalMercator: SphericalMercator
  };

  /*
   * @namespace CRS
   * @crs L.CRS.EPSG3395
   *
   * Rarely used by some commercial tile providers. Uses Elliptical Mercator projection.
   */
  var EPSG3395 = extend({}, Earth, {
  	code: 'EPSG:3395',
  	projection: Mercator,

  	transformation: (function () {
  		var scale = 0.5 / (Math.PI * Mercator.R);
  		return toTransformation(scale, 0.5, -scale, 0.5);
  	}())
  });

  /*
   * @namespace CRS
   * @crs L.CRS.EPSG4326
   *
   * A common CRS among GIS enthusiasts. Uses simple Equirectangular projection.
   *
   * Leaflet 1.0.x complies with the [TMS coordinate scheme for EPSG:4326](https://wiki.osgeo.org/wiki/Tile_Map_Service_Specification#global-geodetic),
   * which is a breaking change from 0.7.x behaviour.  If you are using a `TileLayer`
   * with this CRS, ensure that there are two 256x256 pixel tiles covering the
   * whole earth at zoom level zero, and that the tile coordinate origin is (-180,+90),
   * or (-180,-90) for `TileLayer`s with [the `tms` option](#tilelayer-tms) set.
   */

  var EPSG4326 = extend({}, Earth, {
  	code: 'EPSG:4326',
  	projection: LonLat,
  	transformation: toTransformation(1 / 180, 1, -1 / 180, 0.5)
  });

  /*
   * @namespace CRS
   * @crs L.CRS.Simple
   *
   * A simple CRS that maps longitude and latitude into `x` and `y` directly.
   * May be used for maps of flat surfaces (e.g. game maps). Note that the `y`
   * axis should still be inverted (going from bottom to top). `distance()` returns
   * simple euclidean distance.
   */

  var Simple = extend({}, CRS, {
  	projection: LonLat,
  	transformation: toTransformation(1, 0, -1, 0),

  	scale: function (zoom) {
  		return Math.pow(2, zoom);
  	},

  	zoom: function (scale) {
  		return Math.log(scale) / Math.LN2;
  	},

  	distance: function (latlng1, latlng2) {
  		var dx = latlng2.lng - latlng1.lng,
  		    dy = latlng2.lat - latlng1.lat;

  		return Math.sqrt(dx * dx + dy * dy);
  	},

  	infinite: true
  });

  CRS.Earth = Earth;
  CRS.EPSG3395 = EPSG3395;
  CRS.EPSG3857 = EPSG3857;
  CRS.EPSG900913 = EPSG900913;
  CRS.EPSG4326 = EPSG4326;
  CRS.Simple = Simple;

  /*
   * @class Layer
   * @inherits Evented
   * @aka L.Layer
   * @aka ILayer
   *
   * A set of methods from the Layer base class that all Leaflet layers use.
   * Inherits all methods, options and events from `L.Evented`.
   *
   * @example
   *
   * ```js
   * var layer = L.marker(latlng).addTo(map);
   * layer.addTo(map);
   * layer.remove();
   * ```
   *
   * @event add: Event
   * Fired after the layer is added to a map
   *
   * @event remove: Event
   * Fired after the layer is removed from a map
   */


  var Layer = Evented.extend({

  	// Classes extending `L.Layer` will inherit the following options:
  	options: {
  		// @option pane: String = 'overlayPane'
  		// By default the layer will be added to the map's [overlay pane](#map-overlaypane). Overriding this option will cause the layer to be placed on another pane by default.
  		pane: 'overlayPane',

  		// @option attribution: String = null
  		// String to be shown in the attribution control, e.g. "© OpenStreetMap contributors". It describes the layer data and is often a legal obligation towards copyright holders and tile providers.
  		attribution: null,

  		bubblingMouseEvents: true
  	},

  	/* @section
  	 * Classes extending `L.Layer` will inherit the following methods:
  	 *
  	 * @method addTo(map: Map|LayerGroup): this
  	 * Adds the layer to the given map or layer group.
  	 */
  	addTo: function (map) {
  		map.addLayer(this);
  		return this;
  	},

  	// @method remove: this
  	// Removes the layer from the map it is currently active on.
  	remove: function () {
  		return this.removeFrom(this._map || this._mapToAdd);
  	},

  	// @method removeFrom(map: Map): this
  	// Removes the layer from the given map
  	//
  	// @alternative
  	// @method removeFrom(group: LayerGroup): this
  	// Removes the layer from the given `LayerGroup`
  	removeFrom: function (obj) {
  		if (obj) {
  			obj.removeLayer(this);
  		}
  		return this;
  	},

  	// @method getPane(name? : String): HTMLElement
  	// Returns the `HTMLElement` representing the named pane on the map. If `name` is omitted, returns the pane for this layer.
  	getPane: function (name) {
  		return this._map.getPane(name ? (this.options[name] || name) : this.options.pane);
  	},

  	addInteractiveTarget: function (targetEl) {
  		this._map._targets[stamp(targetEl)] = this;
  		return this;
  	},

  	removeInteractiveTarget: function (targetEl) {
  		delete this._map._targets[stamp(targetEl)];
  		return this;
  	},

  	// @method getAttribution: String
  	// Used by the `attribution control`, returns the [attribution option](#gridlayer-attribution).
  	getAttribution: function () {
  		return this.options.attribution;
  	},

  	_layerAdd: function (e) {
  		var map = e.target;

  		// check in case layer gets added and then removed before the map is ready
  		if (!map.hasLayer(this)) { return; }

  		this._map = map;
  		this._zoomAnimated = map._zoomAnimated;

  		if (this.getEvents) {
  			var events = this.getEvents();
  			map.on(events, this);
  			this.once('remove', function () {
  				map.off(events, this);
  			}, this);
  		}

  		this.onAdd(map);

  		this.fire('add');
  		map.fire('layeradd', {layer: this});
  	}
  });

  /* @section Extension methods
   * @uninheritable
   *
   * Every layer should extend from `L.Layer` and (re-)implement the following methods.
   *
   * @method onAdd(map: Map): this
   * Should contain code that creates DOM elements for the layer, adds them to `map panes` where they should belong and puts listeners on relevant map events. Called on [`map.addLayer(layer)`](#map-addlayer).
   *
   * @method onRemove(map: Map): this
   * Should contain all clean up code that removes the layer's elements from the DOM and removes listeners previously added in [`onAdd`](#layer-onadd). Called on [`map.removeLayer(layer)`](#map-removelayer).
   *
   * @method getEvents(): Object
   * This optional method should return an object like `{ viewreset: this._reset }` for [`addEventListener`](#evented-addeventlistener). The event handlers in this object will be automatically added and removed from the map with your layer.
   *
   * @method getAttribution(): String
   * This optional method should return a string containing HTML to be shown on the `Attribution control` whenever the layer is visible.
   *
   * @method beforeAdd(map: Map): this
   * Optional method. Called on [`map.addLayer(layer)`](#map-addlayer), before the layer is added to the map, before events are initialized, without waiting until the map is in a usable state. Use for early initialization only.
   */


  /* @namespace Map
   * @section Layer events
   *
   * @event layeradd: LayerEvent
   * Fired when a new layer is added to the map.
   *
   * @event layerremove: LayerEvent
   * Fired when some layer is removed from the map
   *
   * @section Methods for Layers and Controls
   */
  Map.include({
  	// @method addLayer(layer: Layer): this
  	// Adds the given layer to the map
  	addLayer: function (layer) {
  		if (!layer._layerAdd) {
  			throw new Error('The provided object is not a Layer.');
  		}

  		var id = stamp(layer);
  		if (this._layers[id]) { return this; }
  		this._layers[id] = layer;

  		layer._mapToAdd = this;

  		if (layer.beforeAdd) {
  			layer.beforeAdd(this);
  		}

  		this.whenReady(layer._layerAdd, layer);

  		return this;
  	},

  	// @method removeLayer(layer: Layer): this
  	// Removes the given layer from the map.
  	removeLayer: function (layer) {
  		var id = stamp(layer);

  		if (!this._layers[id]) { return this; }

  		if (this._loaded) {
  			layer.onRemove(this);
  		}

  		delete this._layers[id];

  		if (this._loaded) {
  			this.fire('layerremove', {layer: layer});
  			layer.fire('remove');
  		}

  		layer._map = layer._mapToAdd = null;

  		return this;
  	},

  	// @method hasLayer(layer: Layer): Boolean
  	// Returns `true` if the given layer is currently added to the map
  	hasLayer: function (layer) {
  		return stamp(layer) in this._layers;
  	},

  	/* @method eachLayer(fn: Function, context?: Object): this
  	 * Iterates over the layers of the map, optionally specifying context of the iterator function.
  	 * ```
  	 * map.eachLayer(function(layer){
  	 *     layer.bindPopup('Hello');
  	 * });
  	 * ```
  	 */
  	eachLayer: function (method, context) {
  		for (var i in this._layers) {
  			method.call(context, this._layers[i]);
  		}
  		return this;
  	},

  	_addLayers: function (layers) {
  		layers = layers ? (isArray(layers) ? layers : [layers]) : [];

  		for (var i = 0, len = layers.length; i < len; i++) {
  			this.addLayer(layers[i]);
  		}
  	},

  	_addZoomLimit: function (layer) {
  		if (!isNaN(layer.options.maxZoom) || !isNaN(layer.options.minZoom)) {
  			this._zoomBoundLayers[stamp(layer)] = layer;
  			this._updateZoomLevels();
  		}
  	},

  	_removeZoomLimit: function (layer) {
  		var id = stamp(layer);

  		if (this._zoomBoundLayers[id]) {
  			delete this._zoomBoundLayers[id];
  			this._updateZoomLevels();
  		}
  	},

  	_updateZoomLevels: function () {
  		var minZoom = Infinity,
  		    maxZoom = -Infinity,
  		    oldZoomSpan = this._getZoomSpan();

  		for (var i in this._zoomBoundLayers) {
  			var options = this._zoomBoundLayers[i].options;

  			minZoom = options.minZoom === undefined ? minZoom : Math.min(minZoom, options.minZoom);
  			maxZoom = options.maxZoom === undefined ? maxZoom : Math.max(maxZoom, options.maxZoom);
  		}

  		this._layersMaxZoom = maxZoom === -Infinity ? undefined : maxZoom;
  		this._layersMinZoom = minZoom === Infinity ? undefined : minZoom;

  		// @section Map state change events
  		// @event zoomlevelschange: Event
  		// Fired when the number of zoomlevels on the map is changed due
  		// to adding or removing a layer.
  		if (oldZoomSpan !== this._getZoomSpan()) {
  			this.fire('zoomlevelschange');
  		}

  		if (this.options.maxZoom === undefined && this._layersMaxZoom && this.getZoom() > this._layersMaxZoom) {
  			this.setZoom(this._layersMaxZoom);
  		}
  		if (this.options.minZoom === undefined && this._layersMinZoom && this.getZoom() < this._layersMinZoom) {
  			this.setZoom(this._layersMinZoom);
  		}
  	}
  });

  /*
   * @class LayerGroup
   * @aka L.LayerGroup
   * @inherits Interactive layer
   *
   * Used to group several layers and handle them as one. If you add it to the map,
   * any layers added or removed from the group will be added/removed on the map as
   * well. Extends `Layer`.
   *
   * @example
   *
   * ```js
   * L.layerGroup([marker1, marker2])
   * 	.addLayer(polyline)
   * 	.addTo(map);
   * ```
   */

  var LayerGroup = Layer.extend({

  	initialize: function (layers, options) {
  		setOptions(this, options);

  		this._layers = {};

  		var i, len;

  		if (layers) {
  			for (i = 0, len = layers.length; i < len; i++) {
  				this.addLayer(layers[i]);
  			}
  		}
  	},

  	// @method addLayer(layer: Layer): this
  	// Adds the given layer to the group.
  	addLayer: function (layer) {
  		var id = this.getLayerId(layer);

  		this._layers[id] = layer;

  		if (this._map) {
  			this._map.addLayer(layer);
  		}

  		return this;
  	},

  	// @method removeLayer(layer: Layer): this
  	// Removes the given layer from the group.
  	// @alternative
  	// @method removeLayer(id: Number): this
  	// Removes the layer with the given internal ID from the group.
  	removeLayer: function (layer) {
  		var id = layer in this._layers ? layer : this.getLayerId(layer);

  		if (this._map && this._layers[id]) {
  			this._map.removeLayer(this._layers[id]);
  		}

  		delete this._layers[id];

  		return this;
  	},

  	// @method hasLayer(layer: Layer): Boolean
  	// Returns `true` if the given layer is currently added to the group.
  	// @alternative
  	// @method hasLayer(id: Number): Boolean
  	// Returns `true` if the given internal ID is currently added to the group.
  	hasLayer: function (layer) {
  		var layerId = typeof layer === 'number' ? layer : this.getLayerId(layer);
  		return layerId in this._layers;
  	},

  	// @method clearLayers(): this
  	// Removes all the layers from the group.
  	clearLayers: function () {
  		return this.eachLayer(this.removeLayer, this);
  	},

  	// @method invoke(methodName: String, …): this
  	// Calls `methodName` on every layer contained in this group, passing any
  	// additional parameters. Has no effect if the layers contained do not
  	// implement `methodName`.
  	invoke: function (methodName) {
  		var args = Array.prototype.slice.call(arguments, 1),
  		    i, layer;

  		for (i in this._layers) {
  			layer = this._layers[i];

  			if (layer[methodName]) {
  				layer[methodName].apply(layer, args);
  			}
  		}

  		return this;
  	},

  	onAdd: function (map) {
  		this.eachLayer(map.addLayer, map);
  	},

  	onRemove: function (map) {
  		this.eachLayer(map.removeLayer, map);
  	},

  	// @method eachLayer(fn: Function, context?: Object): this
  	// Iterates over the layers of the group, optionally specifying context of the iterator function.
  	// ```js
  	// group.eachLayer(function (layer) {
  	// 	layer.bindPopup('Hello');
  	// });
  	// ```
  	eachLayer: function (method, context) {
  		for (var i in this._layers) {
  			method.call(context, this._layers[i]);
  		}
  		return this;
  	},

  	// @method getLayer(id: Number): Layer
  	// Returns the layer with the given internal ID.
  	getLayer: function (id) {
  		return this._layers[id];
  	},

  	// @method getLayers(): Layer[]
  	// Returns an array of all the layers added to the group.
  	getLayers: function () {
  		var layers = [];
  		this.eachLayer(layers.push, layers);
  		return layers;
  	},

  	// @method setZIndex(zIndex: Number): this
  	// Calls `setZIndex` on every layer contained in this group, passing the z-index.
  	setZIndex: function (zIndex) {
  		return this.invoke('setZIndex', zIndex);
  	},

  	// @method getLayerId(layer: Layer): Number
  	// Returns the internal ID for a layer
  	getLayerId: function (layer) {
  		return stamp(layer);
  	}
  });


  // @factory L.layerGroup(layers?: Layer[], options?: Object)
  // Create a layer group, optionally given an initial set of layers and an `options` object.
  var layerGroup = function (layers, options) {
  	return new LayerGroup(layers, options);
  };

  /*
   * @class FeatureGroup
   * @aka L.FeatureGroup
   * @inherits LayerGroup
   *
   * Extended `LayerGroup` that makes it easier to do the same thing to all its member layers:
   *  * [`bindPopup`](#layer-bindpopup) binds a popup to all of the layers at once (likewise with [`bindTooltip`](#layer-bindtooltip))
   *  * Events are propagated to the `FeatureGroup`, so if the group has an event
   * handler, it will handle events from any of the layers. This includes mouse events
   * and custom events.
   *  * Has `layeradd` and `layerremove` events
   *
   * @example
   *
   * ```js
   * L.featureGroup([marker1, marker2, polyline])
   * 	.bindPopup('Hello world!')
   * 	.on('click', function() { alert('Clicked on a member of the group!'); })
   * 	.addTo(map);
   * ```
   */

  var FeatureGroup = LayerGroup.extend({

  	addLayer: function (layer) {
  		if (this.hasLayer(layer)) {
  			return this;
  		}

  		layer.addEventParent(this);

  		LayerGroup.prototype.addLayer.call(this, layer);

  		// @event layeradd: LayerEvent
  		// Fired when a layer is added to this `FeatureGroup`
  		return this.fire('layeradd', {layer: layer});
  	},

  	removeLayer: function (layer) {
  		if (!this.hasLayer(layer)) {
  			return this;
  		}
  		if (layer in this._layers) {
  			layer = this._layers[layer];
  		}

  		layer.removeEventParent(this);

  		LayerGroup.prototype.removeLayer.call(this, layer);

  		// @event layerremove: LayerEvent
  		// Fired when a layer is removed from this `FeatureGroup`
  		return this.fire('layerremove', {layer: layer});
  	},

  	// @method setStyle(style: Path options): this
  	// Sets the given path options to each layer of the group that has a `setStyle` method.
  	setStyle: function (style) {
  		return this.invoke('setStyle', style);
  	},

  	// @method bringToFront(): this
  	// Brings the layer group to the top of all other layers
  	bringToFront: function () {
  		return this.invoke('bringToFront');
  	},

  	// @method bringToBack(): this
  	// Brings the layer group to the back of all other layers
  	bringToBack: function () {
  		return this.invoke('bringToBack');
  	},

  	// @method getBounds(): LatLngBounds
  	// Returns the LatLngBounds of the Feature Group (created from bounds and coordinates of its children).
  	getBounds: function () {
  		var bounds = new LatLngBounds();

  		for (var id in this._layers) {
  			var layer = this._layers[id];
  			bounds.extend(layer.getBounds ? layer.getBounds() : layer.getLatLng());
  		}
  		return bounds;
  	}
  });

  // @factory L.featureGroup(layers?: Layer[], options?: Object)
  // Create a feature group, optionally given an initial set of layers and an `options` object.
  var featureGroup = function (layers, options) {
  	return new FeatureGroup(layers, options);
  };

  /*
   * @class Icon
   * @aka L.Icon
   *
   * Represents an icon to provide when creating a marker.
   *
   * @example
   *
   * ```js
   * var myIcon = L.icon({
   *     iconUrl: 'my-icon.png',
   *     iconRetinaUrl: 'my-icon@2x.png',
   *     iconSize: [38, 95],
   *     iconAnchor: [22, 94],
   *     popupAnchor: [-3, -76],
   *     shadowUrl: 'my-icon-shadow.png',
   *     shadowRetinaUrl: 'my-icon-shadow@2x.png',
   *     shadowSize: [68, 95],
   *     shadowAnchor: [22, 94]
   * });
   *
   * L.marker([50.505, 30.57], {icon: myIcon}).addTo(map);
   * ```
   *
   * `L.Icon.Default` extends `L.Icon` and is the blue icon Leaflet uses for markers by default.
   *
   */

  var Icon = Class.extend({

  	/* @section
  	 * @aka Icon options
  	 *
  	 * @option iconUrl: String = null
  	 * **(required)** The URL to the icon image (absolute or relative to your script path).
  	 *
  	 * @option iconRetinaUrl: String = null
  	 * The URL to a retina sized version of the icon image (absolute or relative to your
  	 * script path). Used for Retina screen devices.
  	 *
  	 * @option iconSize: Point = null
  	 * Size of the icon image in pixels.
  	 *
  	 * @option iconAnchor: Point = null
  	 * The coordinates of the "tip" of the icon (relative to its top left corner). The icon
  	 * will be aligned so that this point is at the marker's geographical location. Centered
  	 * by default if size is specified, also can be set in CSS with negative margins.
  	 *
  	 * @option popupAnchor: Point = [0, 0]
  	 * The coordinates of the point from which popups will "open", relative to the icon anchor.
  	 *
  	 * @option tooltipAnchor: Point = [0, 0]
  	 * The coordinates of the point from which tooltips will "open", relative to the icon anchor.
  	 *
  	 * @option shadowUrl: String = null
  	 * The URL to the icon shadow image. If not specified, no shadow image will be created.
  	 *
  	 * @option shadowRetinaUrl: String = null
  	 *
  	 * @option shadowSize: Point = null
  	 * Size of the shadow image in pixels.
  	 *
  	 * @option shadowAnchor: Point = null
  	 * The coordinates of the "tip" of the shadow (relative to its top left corner) (the same
  	 * as iconAnchor if not specified).
  	 *
  	 * @option className: String = ''
  	 * A custom class name to assign to both icon and shadow images. Empty by default.
  	 */

  	options: {
  		popupAnchor: [0, 0],
  		tooltipAnchor: [0, 0],

  		// @option crossOrigin: Boolean|String = false
  		// Whether the crossOrigin attribute will be added to the tiles.
  		// If a String is provided, all tiles will have their crossOrigin attribute set to the String provided. This is needed if you want to access tile pixel data.
  		// Refer to [CORS Settings](https://developer.mozilla.org/en-US/docs/Web/HTML/CORS_settings_attributes) for valid String values.
  		crossOrigin: false
  	},

  	initialize: function (options) {
  		setOptions(this, options);
  	},

  	// @method createIcon(oldIcon?: HTMLElement): HTMLElement
  	// Called internally when the icon has to be shown, returns a `<img>` HTML element
  	// styled according to the options.
  	createIcon: function (oldIcon) {
  		return this._createIcon('icon', oldIcon);
  	},

  	// @method createShadow(oldIcon?: HTMLElement): HTMLElement
  	// As `createIcon`, but for the shadow beneath it.
  	createShadow: function (oldIcon) {
  		return this._createIcon('shadow', oldIcon);
  	},

  	_createIcon: function (name, oldIcon) {
  		var src = this._getIconUrl(name);

  		if (!src) {
  			if (name === 'icon') {
  				throw new Error('iconUrl not set in Icon options (see the docs).');
  			}
  			return null;
  		}

  		var img = this._createImg(src, oldIcon && oldIcon.tagName === 'IMG' ? oldIcon : null);
  		this._setIconStyles(img, name);

  		if (this.options.crossOrigin || this.options.crossOrigin === '') {
  			img.crossOrigin = this.options.crossOrigin === true ? '' : this.options.crossOrigin;
  		}

  		return img;
  	},

  	_setIconStyles: function (img, name) {
  		var options = this.options;
  		var sizeOption = options[name + 'Size'];

  		if (typeof sizeOption === 'number') {
  			sizeOption = [sizeOption, sizeOption];
  		}

  		var size = toPoint(sizeOption),
  		    anchor = toPoint(name === 'shadow' && options.shadowAnchor || options.iconAnchor ||
  		            size && size.divideBy(2, true));

  		img.className = 'leaflet-marker-' + name + ' ' + (options.className || '');

  		if (anchor) {
  			img.style.marginLeft = (-anchor.x) + 'px';
  			img.style.marginTop  = (-anchor.y) + 'px';
  		}

  		if (size) {
  			img.style.width  = size.x + 'px';
  			img.style.height = size.y + 'px';
  		}
  	},

  	_createImg: function (src, el) {
  		el = el || document.createElement('img');
  		el.src = src;
  		return el;
  	},

  	_getIconUrl: function (name) {
  		return Browser.retina && this.options[name + 'RetinaUrl'] || this.options[name + 'Url'];
  	}
  });


  // @factory L.icon(options: Icon options)
  // Creates an icon instance with the given options.
  function icon(options) {
  	return new Icon(options);
  }

  /*
   * @miniclass Icon.Default (Icon)
   * @aka L.Icon.Default
   * @section
   *
   * A trivial subclass of `Icon`, represents the icon to use in `Marker`s when
   * no icon is specified. Points to the blue marker image distributed with Leaflet
   * releases.
   *
   * In order to customize the default icon, just change the properties of `L.Icon.Default.prototype.options`
   * (which is a set of `Icon options`).
   *
   * If you want to _completely_ replace the default icon, override the
   * `L.Marker.prototype.options.icon` with your own icon instead.
   */

  var IconDefault = Icon.extend({

  	options: {
  		iconUrl:       'marker-icon.png',
  		iconRetinaUrl: 'marker-icon-2x.png',
  		shadowUrl:     'marker-shadow.png',
  		iconSize:    [25, 41],
  		iconAnchor:  [12, 41],
  		popupAnchor: [1, -34],
  		tooltipAnchor: [16, -28],
  		shadowSize:  [41, 41]
  	},

  	_getIconUrl: function (name) {
  		if (typeof IconDefault.imagePath !== 'string') {	// Deprecated, backwards-compatibility only
  			IconDefault.imagePath = this._detectIconPath();
  		}

  		// @option imagePath: String
  		// `Icon.Default` will try to auto-detect the location of the
  		// blue icon images. If you are placing these images in a non-standard
  		// way, set this option to point to the right path.
  		return (this.options.imagePath || IconDefault.imagePath) + Icon.prototype._getIconUrl.call(this, name);
  	},

  	_stripUrl: function (path) {	// separate function to use in tests
  		var strip = function (str, re, idx) {
  			var match = re.exec(str);
  			return match && match[idx];
  		};
  		path = strip(path, /^url\((['"])?(.+)\1\)$/, 2);
  		return path && strip(path, /^(.*)marker-icon\.png$/, 1);
  	},

  	_detectIconPath: function () {
  		var el = create$1('div',  'leaflet-default-icon-path', document.body);
  		var path = getStyle(el, 'background-image') ||
  		           getStyle(el, 'backgroundImage');	// IE8

  		document.body.removeChild(el);
  		path = this._stripUrl(path);
  		if (path) { return path; }
  		var link = document.querySelector('link[href$="leaflet.css"]');
  		if (!link) { return ''; }
  		return link.href.substring(0, link.href.length - 'leaflet.css'.length - 1);
  	}
  });

  /*
   * L.Handler.MarkerDrag is used internally by L.Marker to make the markers draggable.
   */


  /* @namespace Marker
   * @section Interaction handlers
   *
   * Interaction handlers are properties of a marker instance that allow you to control interaction behavior in runtime, enabling or disabling certain features such as dragging (see `Handler` methods). Example:
   *
   * ```js
   * marker.dragging.disable();
   * ```
   *
   * @property dragging: Handler
   * Marker dragging handler (by both mouse and touch). Only valid when the marker is on the map (Otherwise set [`marker.options.draggable`](#marker-draggable)).
   */

  var MarkerDrag = Handler.extend({
  	initialize: function (marker) {
  		this._marker = marker;
  	},

  	addHooks: function () {
  		var icon = this._marker._icon;

  		if (!this._draggable) {
  			this._draggable = new Draggable(icon, icon, true);
  		}

  		this._draggable.on({
  			dragstart: this._onDragStart,
  			predrag: this._onPreDrag,
  			drag: this._onDrag,
  			dragend: this._onDragEnd
  		}, this).enable();

  		addClass(icon, 'leaflet-marker-draggable');
  	},

  	removeHooks: function () {
  		this._draggable.off({
  			dragstart: this._onDragStart,
  			predrag: this._onPreDrag,
  			drag: this._onDrag,
  			dragend: this._onDragEnd
  		}, this).disable();

  		if (this._marker._icon) {
  			removeClass(this._marker._icon, 'leaflet-marker-draggable');
  		}
  	},

  	moved: function () {
  		return this._draggable && this._draggable._moved;
  	},

  	_adjustPan: function (e) {
  		var marker = this._marker,
  		    map = marker._map,
  		    speed = this._marker.options.autoPanSpeed,
  		    padding = this._marker.options.autoPanPadding,
  		    iconPos = getPosition(marker._icon),
  		    bounds = map.getPixelBounds(),
  		    origin = map.getPixelOrigin();

  		var panBounds = toBounds(
  			bounds.min._subtract(origin).add(padding),
  			bounds.max._subtract(origin).subtract(padding)
  		);

  		if (!panBounds.contains(iconPos)) {
  			// Compute incremental movement
  			var movement = toPoint(
  				(Math.max(panBounds.max.x, iconPos.x) - panBounds.max.x) / (bounds.max.x - panBounds.max.x) -
  				(Math.min(panBounds.min.x, iconPos.x) - panBounds.min.x) / (bounds.min.x - panBounds.min.x),

  				(Math.max(panBounds.max.y, iconPos.y) - panBounds.max.y) / (bounds.max.y - panBounds.max.y) -
  				(Math.min(panBounds.min.y, iconPos.y) - panBounds.min.y) / (bounds.min.y - panBounds.min.y)
  			).multiplyBy(speed);

  			map.panBy(movement, {animate: false});

  			this._draggable._newPos._add(movement);
  			this._draggable._startPos._add(movement);

  			setPosition(marker._icon, this._draggable._newPos);
  			this._onDrag(e);

  			this._panRequest = requestAnimFrame(this._adjustPan.bind(this, e));
  		}
  	},

  	_onDragStart: function () {
  		// @section Dragging events
  		// @event dragstart: Event
  		// Fired when the user starts dragging the marker.

  		// @event movestart: Event
  		// Fired when the marker starts moving (because of dragging).

  		this._oldLatLng = this._marker.getLatLng();

  		// When using ES6 imports it could not be set when `Popup` was not imported as well
  		this._marker.closePopup && this._marker.closePopup();

  		this._marker
  			.fire('movestart')
  			.fire('dragstart');
  	},

  	_onPreDrag: function (e) {
  		if (this._marker.options.autoPan) {
  			cancelAnimFrame(this._panRequest);
  			this._panRequest = requestAnimFrame(this._adjustPan.bind(this, e));
  		}
  	},

  	_onDrag: function (e) {
  		var marker = this._marker,
  		    shadow = marker._shadow,
  		    iconPos = getPosition(marker._icon),
  		    latlng = marker._map.layerPointToLatLng(iconPos);

  		// update shadow position
  		if (shadow) {
  			setPosition(shadow, iconPos);
  		}

  		marker._latlng = latlng;
  		e.latlng = latlng;
  		e.oldLatLng = this._oldLatLng;

  		// @event drag: Event
  		// Fired repeatedly while the user drags the marker.
  		marker
  		    .fire('move', e)
  		    .fire('drag', e);
  	},

  	_onDragEnd: function (e) {
  		// @event dragend: DragEndEvent
  		// Fired when the user stops dragging the marker.

  		 cancelAnimFrame(this._panRequest);

  		// @event moveend: Event
  		// Fired when the marker stops moving (because of dragging).
  		delete this._oldLatLng;
  		this._marker
  		    .fire('moveend')
  		    .fire('dragend', e);
  	}
  });

  /*
   * @class Marker
   * @inherits Interactive layer
   * @aka L.Marker
   * L.Marker is used to display clickable/draggable icons on the map. Extends `Layer`.
   *
   * @example
   *
   * ```js
   * L.marker([50.5, 30.5]).addTo(map);
   * ```
   */

  var Marker = Layer.extend({

  	// @section
  	// @aka Marker options
  	options: {
  		// @option icon: Icon = *
  		// Icon instance to use for rendering the marker.
  		// See [Icon documentation](#L.Icon) for details on how to customize the marker icon.
  		// If not specified, a common instance of `L.Icon.Default` is used.
  		icon: new IconDefault(),

  		// Option inherited from "Interactive layer" abstract class
  		interactive: true,

  		// @option keyboard: Boolean = true
  		// Whether the marker can be tabbed to with a keyboard and clicked by pressing enter.
  		keyboard: true,

  		// @option title: String = ''
  		// Text for the browser tooltip that appear on marker hover (no tooltip by default).
  		// [Useful for accessibility](https://leafletjs.com/examples/accessibility/#markers-must-be-labelled).
  		title: '',

  		// @option alt: String = 'Marker'
  		// Text for the `alt` attribute of the icon image.
  		// [Useful for accessibility](https://leafletjs.com/examples/accessibility/#markers-must-be-labelled).
  		alt: 'Marker',

  		// @option zIndexOffset: Number = 0
  		// By default, marker images zIndex is set automatically based on its latitude. Use this option if you want to put the marker on top of all others (or below), specifying a high value like `1000` (or high negative value, respectively).
  		zIndexOffset: 0,

  		// @option opacity: Number = 1.0
  		// The opacity of the marker.
  		opacity: 1,

  		// @option riseOnHover: Boolean = false
  		// If `true`, the marker will get on top of others when you hover the mouse over it.
  		riseOnHover: false,

  		// @option riseOffset: Number = 250
  		// The z-index offset used for the `riseOnHover` feature.
  		riseOffset: 250,

  		// @option pane: String = 'markerPane'
  		// `Map pane` where the markers icon will be added.
  		pane: 'markerPane',

  		// @option shadowPane: String = 'shadowPane'
  		// `Map pane` where the markers shadow will be added.
  		shadowPane: 'shadowPane',

  		// @option bubblingMouseEvents: Boolean = false
  		// When `true`, a mouse event on this marker will trigger the same event on the map
  		// (unless [`L.DomEvent.stopPropagation`](#domevent-stoppropagation) is used).
  		bubblingMouseEvents: false,

  		// @option autoPanOnFocus: Boolean = true
  		// When `true`, the map will pan whenever the marker is focused (via
  		// e.g. pressing `tab` on the keyboard) to ensure the marker is
  		// visible within the map's bounds
  		autoPanOnFocus: true,

  		// @section Draggable marker options
  		// @option draggable: Boolean = false
  		// Whether the marker is draggable with mouse/touch or not.
  		draggable: false,

  		// @option autoPan: Boolean = false
  		// Whether to pan the map when dragging this marker near its edge or not.
  		autoPan: false,

  		// @option autoPanPadding: Point = Point(50, 50)
  		// Distance (in pixels to the left/right and to the top/bottom) of the
  		// map edge to start panning the map.
  		autoPanPadding: [50, 50],

  		// @option autoPanSpeed: Number = 10
  		// Number of pixels the map should pan by.
  		autoPanSpeed: 10
  	},

  	/* @section
  	 *
  	 * In addition to [shared layer methods](#Layer) like `addTo()` and `remove()` and [popup methods](#Popup) like bindPopup() you can also use the following methods:
  	 */

  	initialize: function (latlng, options) {
  		setOptions(this, options);
  		this._latlng = toLatLng(latlng);
  	},

  	onAdd: function (map) {
  		this._zoomAnimated = this._zoomAnimated && map.options.markerZoomAnimation;

  		if (this._zoomAnimated) {
  			map.on('zoomanim', this._animateZoom, this);
  		}

  		this._initIcon();
  		this.update();
  	},

  	onRemove: function (map) {
  		if (this.dragging && this.dragging.enabled()) {
  			this.options.draggable = true;
  			this.dragging.removeHooks();
  		}
  		delete this.dragging;

  		if (this._zoomAnimated) {
  			map.off('zoomanim', this._animateZoom, this);
  		}

  		this._removeIcon();
  		this._removeShadow();
  	},

  	getEvents: function () {
  		return {
  			zoom: this.update,
  			viewreset: this.update
  		};
  	},

  	// @method getLatLng: LatLng
  	// Returns the current geographical position of the marker.
  	getLatLng: function () {
  		return this._latlng;
  	},

  	// @method setLatLng(latlng: LatLng): this
  	// Changes the marker position to the given point.
  	setLatLng: function (latlng) {
  		var oldLatLng = this._latlng;
  		this._latlng = toLatLng(latlng);
  		this.update();

  		// @event move: Event
  		// Fired when the marker is moved via [`setLatLng`](#marker-setlatlng) or by [dragging](#marker-dragging). Old and new coordinates are included in event arguments as `oldLatLng`, `latlng`.
  		return this.fire('move', {oldLatLng: oldLatLng, latlng: this._latlng});
  	},

  	// @method setZIndexOffset(offset: Number): this
  	// Changes the [zIndex offset](#marker-zindexoffset) of the marker.
  	setZIndexOffset: function (offset) {
  		this.options.zIndexOffset = offset;
  		return this.update();
  	},

  	// @method getIcon: Icon
  	// Returns the current icon used by the marker
  	getIcon: function () {
  		return this.options.icon;
  	},

  	// @method setIcon(icon: Icon): this
  	// Changes the marker icon.
  	setIcon: function (icon) {

  		this.options.icon = icon;

  		if (this._map) {
  			this._initIcon();
  			this.update();
  		}

  		if (this._popup) {
  			this.bindPopup(this._popup, this._popup.options);
  		}

  		return this;
  	},

  	getElement: function () {
  		return this._icon;
  	},

  	update: function () {

  		if (this._icon && this._map) {
  			var pos = this._map.latLngToLayerPoint(this._latlng).round();
  			this._setPos(pos);
  		}

  		return this;
  	},

  	_initIcon: function () {
  		var options = this.options,
  		    classToAdd = 'leaflet-zoom-' + (this._zoomAnimated ? 'animated' : 'hide');

  		var icon = options.icon.createIcon(this._icon),
  		    addIcon = false;

  		// if we're not reusing the icon, remove the old one and init new one
  		if (icon !== this._icon) {
  			if (this._icon) {
  				this._removeIcon();
  			}
  			addIcon = true;

  			if (options.title) {
  				icon.title = options.title;
  			}

  			if (icon.tagName === 'IMG') {
  				icon.alt = options.alt || '';
  			}
  		}

  		addClass(icon, classToAdd);

  		if (options.keyboard) {
  			icon.tabIndex = '0';
  			icon.setAttribute('role', 'button');
  		}

  		this._icon = icon;

  		if (options.riseOnHover) {
  			this.on({
  				mouseover: this._bringToFront,
  				mouseout: this._resetZIndex
  			});
  		}

  		if (this.options.autoPanOnFocus) {
  			on(icon, 'focus', this._panOnFocus, this);
  		}

  		var newShadow = options.icon.createShadow(this._shadow),
  		    addShadow = false;

  		if (newShadow !== this._shadow) {
  			this._removeShadow();
  			addShadow = true;
  		}

  		if (newShadow) {
  			addClass(newShadow, classToAdd);
  			newShadow.alt = '';
  		}
  		this._shadow = newShadow;


  		if (options.opacity < 1) {
  			this._updateOpacity();
  		}


  		if (addIcon) {
  			this.getPane().appendChild(this._icon);
  		}
  		this._initInteraction();
  		if (newShadow && addShadow) {
  			this.getPane(options.shadowPane).appendChild(this._shadow);
  		}
  	},

  	_removeIcon: function () {
  		if (this.options.riseOnHover) {
  			this.off({
  				mouseover: this._bringToFront,
  				mouseout: this._resetZIndex
  			});
  		}

  		if (this.options.autoPanOnFocus) {
  			off(this._icon, 'focus', this._panOnFocus, this);
  		}

  		remove(this._icon);
  		this.removeInteractiveTarget(this._icon);

  		this._icon = null;
  	},

  	_removeShadow: function () {
  		if (this._shadow) {
  			remove(this._shadow);
  		}
  		this._shadow = null;
  	},

  	_setPos: function (pos) {

  		if (this._icon) {
  			setPosition(this._icon, pos);
  		}

  		if (this._shadow) {
  			setPosition(this._shadow, pos);
  		}

  		this._zIndex = pos.y + this.options.zIndexOffset;

  		this._resetZIndex();
  	},

  	_updateZIndex: function (offset) {
  		if (this._icon) {
  			this._icon.style.zIndex = this._zIndex + offset;
  		}
  	},

  	_animateZoom: function (opt) {
  		var pos = this._map._latLngToNewLayerPoint(this._latlng, opt.zoom, opt.center).round();

  		this._setPos(pos);
  	},

  	_initInteraction: function () {

  		if (!this.options.interactive) { return; }

  		addClass(this._icon, 'leaflet-interactive');

  		this.addInteractiveTarget(this._icon);

  		if (MarkerDrag) {
  			var draggable = this.options.draggable;
  			if (this.dragging) {
  				draggable = this.dragging.enabled();
  				this.dragging.disable();
  			}

  			this.dragging = new MarkerDrag(this);

  			if (draggable) {
  				this.dragging.enable();
  			}
  		}
  	},

  	// @method setOpacity(opacity: Number): this
  	// Changes the opacity of the marker.
  	setOpacity: function (opacity) {
  		this.options.opacity = opacity;
  		if (this._map) {
  			this._updateOpacity();
  		}

  		return this;
  	},

  	_updateOpacity: function () {
  		var opacity = this.options.opacity;

  		if (this._icon) {
  			setOpacity(this._icon, opacity);
  		}

  		if (this._shadow) {
  			setOpacity(this._shadow, opacity);
  		}
  	},

  	_bringToFront: function () {
  		this._updateZIndex(this.options.riseOffset);
  	},

  	_resetZIndex: function () {
  		this._updateZIndex(0);
  	},

  	_panOnFocus: function () {
  		var map = this._map;
  		if (!map) { return; }

  		var iconOpts = this.options.icon.options;
  		var size = iconOpts.iconSize ? toPoint(iconOpts.iconSize) : toPoint(0, 0);
  		var anchor = iconOpts.iconAnchor ? toPoint(iconOpts.iconAnchor) : toPoint(0, 0);

  		map.panInside(this._latlng, {
  			paddingTopLeft: anchor,
  			paddingBottomRight: size.subtract(anchor)
  		});
  	},

  	_getPopupAnchor: function () {
  		return this.options.icon.options.popupAnchor;
  	},

  	_getTooltipAnchor: function () {
  		return this.options.icon.options.tooltipAnchor;
  	}
  });


  // factory L.marker(latlng: LatLng, options? : Marker options)

  // @factory L.marker(latlng: LatLng, options? : Marker options)
  // Instantiates a Marker object given a geographical point and optionally an options object.
  function marker(latlng, options) {
  	return new Marker(latlng, options);
  }

  /*
   * @class Path
   * @aka L.Path
   * @inherits Interactive layer
   *
   * An abstract class that contains options and constants shared between vector
   * overlays (Polygon, Polyline, Circle). Do not use it directly. Extends `Layer`.
   */

  var Path = Layer.extend({

  	// @section
  	// @aka Path options
  	options: {
  		// @option stroke: Boolean = true
  		// Whether to draw stroke along the path. Set it to `false` to disable borders on polygons or circles.
  		stroke: true,

  		// @option color: String = '#3388ff'
  		// Stroke color
  		color: '#3388ff',

  		// @option weight: Number = 3
  		// Stroke width in pixels
  		weight: 3,

  		// @option opacity: Number = 1.0
  		// Stroke opacity
  		opacity: 1,

  		// @option lineCap: String= 'round'
  		// A string that defines [shape to be used at the end](https://developer.mozilla.org/docs/Web/SVG/Attribute/stroke-linecap) of the stroke.
  		lineCap: 'round',

  		// @option lineJoin: String = 'round'
  		// A string that defines [shape to be used at the corners](https://developer.mozilla.org/docs/Web/SVG/Attribute/stroke-linejoin) of the stroke.
  		lineJoin: 'round',

  		// @option dashArray: String = null
  		// A string that defines the stroke [dash pattern](https://developer.mozilla.org/docs/Web/SVG/Attribute/stroke-dasharray). Doesn't work on `Canvas`-powered layers in [some old browsers](https://developer.mozilla.org/docs/Web/API/CanvasRenderingContext2D/setLineDash#Browser_compatibility).
  		dashArray: null,

  		// @option dashOffset: String = null
  		// A string that defines the [distance into the dash pattern to start the dash](https://developer.mozilla.org/docs/Web/SVG/Attribute/stroke-dashoffset). Doesn't work on `Canvas`-powered layers in [some old browsers](https://developer.mozilla.org/docs/Web/API/CanvasRenderingContext2D/setLineDash#Browser_compatibility).
  		dashOffset: null,

  		// @option fill: Boolean = depends
  		// Whether to fill the path with color. Set it to `false` to disable filling on polygons or circles.
  		fill: false,

  		// @option fillColor: String = *
  		// Fill color. Defaults to the value of the [`color`](#path-color) option
  		fillColor: null,

  		// @option fillOpacity: Number = 0.2
  		// Fill opacity.
  		fillOpacity: 0.2,

  		// @option fillRule: String = 'evenodd'
  		// A string that defines [how the inside of a shape](https://developer.mozilla.org/docs/Web/SVG/Attribute/fill-rule) is determined.
  		fillRule: 'evenodd',

  		// className: '',

  		// Option inherited from "Interactive layer" abstract class
  		interactive: true,

  		// @option bubblingMouseEvents: Boolean = true
  		// When `true`, a mouse event on this path will trigger the same event on the map
  		// (unless [`L.DomEvent.stopPropagation`](#domevent-stoppropagation) is used).
  		bubblingMouseEvents: true
  	},

  	beforeAdd: function (map) {
  		// Renderer is set here because we need to call renderer.getEvents
  		// before this.getEvents.
  		this._renderer = map.getRenderer(this);
  	},

  	onAdd: function () {
  		this._renderer._initPath(this);
  		this._reset();
  		this._renderer._addPath(this);
  	},

  	onRemove: function () {
  		this._renderer._removePath(this);
  	},

  	// @method redraw(): this
  	// Redraws the layer. Sometimes useful after you changed the coordinates that the path uses.
  	redraw: function () {
  		if (this._map) {
  			this._renderer._updatePath(this);
  		}
  		return this;
  	},

  	// @method setStyle(style: Path options): this
  	// Changes the appearance of a Path based on the options in the `Path options` object.
  	setStyle: function (style) {
  		setOptions(this, style);
  		if (this._renderer) {
  			this._renderer._updateStyle(this);
  			if (this.options.stroke && style && Object.prototype.hasOwnProperty.call(style, 'weight')) {
  				this._updateBounds();
  			}
  		}
  		return this;
  	},

  	// @method bringToFront(): this
  	// Brings the layer to the top of all path layers.
  	bringToFront: function () {
  		if (this._renderer) {
  			this._renderer._bringToFront(this);
  		}
  		return this;
  	},

  	// @method bringToBack(): this
  	// Brings the layer to the bottom of all path layers.
  	bringToBack: function () {
  		if (this._renderer) {
  			this._renderer._bringToBack(this);
  		}
  		return this;
  	},

  	getElement: function () {
  		return this._path;
  	},

  	_reset: function () {
  		// defined in child classes
  		this._project();
  		this._update();
  	},

  	_clickTolerance: function () {
  		// used when doing hit detection for Canvas layers
  		return (this.options.stroke ? this.options.weight / 2 : 0) +
  		  (this._renderer.options.tolerance || 0);
  	}
  });

  /*
   * @class CircleMarker
   * @aka L.CircleMarker
   * @inherits Path
   *
   * A circle of a fixed size with radius specified in pixels. Extends `Path`.
   */

  var CircleMarker = Path.extend({

  	// @section
  	// @aka CircleMarker options
  	options: {
  		fill: true,

  		// @option radius: Number = 10
  		// Radius of the circle marker, in pixels
  		radius: 10
  	},

  	initialize: function (latlng, options) {
  		setOptions(this, options);
  		this._latlng = toLatLng(latlng);
  		this._radius = this.options.radius;
  	},

  	// @method setLatLng(latLng: LatLng): this
  	// Sets the position of a circle marker to a new location.
  	setLatLng: function (latlng) {
  		var oldLatLng = this._latlng;
  		this._latlng = toLatLng(latlng);
  		this.redraw();

  		// @event move: Event
  		// Fired when the marker is moved via [`setLatLng`](#circlemarker-setlatlng). Old and new coordinates are included in event arguments as `oldLatLng`, `latlng`.
  		return this.fire('move', {oldLatLng: oldLatLng, latlng: this._latlng});
  	},

  	// @method getLatLng(): LatLng
  	// Returns the current geographical position of the circle marker
  	getLatLng: function () {
  		return this._latlng;
  	},

  	// @method setRadius(radius: Number): this
  	// Sets the radius of a circle marker. Units are in pixels.
  	setRadius: function (radius) {
  		this.options.radius = this._radius = radius;
  		return this.redraw();
  	},

  	// @method getRadius(): Number
  	// Returns the current radius of the circle
  	getRadius: function () {
  		return this._radius;
  	},

  	setStyle : function (options) {
  		var radius = options && options.radius || this._radius;
  		Path.prototype.setStyle.call(this, options);
  		this.setRadius(radius);
  		return this;
  	},

  	_project: function () {
  		this._point = this._map.latLngToLayerPoint(this._latlng);
  		this._updateBounds();
  	},

  	_updateBounds: function () {
  		var r = this._radius,
  		    r2 = this._radiusY || r,
  		    w = this._clickTolerance(),
  		    p = [r + w, r2 + w];
  		this._pxBounds = new Bounds(this._point.subtract(p), this._point.add(p));
  	},

  	_update: function () {
  		if (this._map) {
  			this._updatePath();
  		}
  	},

  	_updatePath: function () {
  		this._renderer._updateCircle(this);
  	},

  	_empty: function () {
  		return this._radius && !this._renderer._bounds.intersects(this._pxBounds);
  	},

  	// Needed by the `Canvas` renderer for interactivity
  	_containsPoint: function (p) {
  		return p.distanceTo(this._point) <= this._radius + this._clickTolerance();
  	}
  });


  // @factory L.circleMarker(latlng: LatLng, options?: CircleMarker options)
  // Instantiates a circle marker object given a geographical point, and an optional options object.
  function circleMarker(latlng, options) {
  	return new CircleMarker(latlng, options);
  }

  /*
   * @class Circle
   * @aka L.Circle
   * @inherits CircleMarker
   *
   * A class for drawing circle overlays on a map. Extends `CircleMarker`.
   *
   * It's an approximation and starts to diverge from a real circle closer to poles (due to projection distortion).
   *
   * @example
   *
   * ```js
   * L.circle([50.5, 30.5], {radius: 200}).addTo(map);
   * ```
   */

  var Circle = CircleMarker.extend({

  	initialize: function (latlng, options, legacyOptions) {
  		if (typeof options === 'number') {
  			// Backwards compatibility with 0.7.x factory (latlng, radius, options?)
  			options = extend({}, legacyOptions, {radius: options});
  		}
  		setOptions(this, options);
  		this._latlng = toLatLng(latlng);

  		if (isNaN(this.options.radius)) { throw new Error('Circle radius cannot be NaN'); }

  		// @section
  		// @aka Circle options
  		// @option radius: Number; Radius of the circle, in meters.
  		this._mRadius = this.options.radius;
  	},

  	// @method setRadius(radius: Number): this
  	// Sets the radius of a circle. Units are in meters.
  	setRadius: function (radius) {
  		this._mRadius = radius;
  		return this.redraw();
  	},

  	// @method getRadius(): Number
  	// Returns the current radius of a circle. Units are in meters.
  	getRadius: function () {
  		return this._mRadius;
  	},

  	// @method getBounds(): LatLngBounds
  	// Returns the `LatLngBounds` of the path.
  	getBounds: function () {
  		var half = [this._radius, this._radiusY || this._radius];

  		return new LatLngBounds(
  			this._map.layerPointToLatLng(this._point.subtract(half)),
  			this._map.layerPointToLatLng(this._point.add(half)));
  	},

  	setStyle: Path.prototype.setStyle,

  	_project: function () {

  		var lng = this._latlng.lng,
  		    lat = this._latlng.lat,
  		    map = this._map,
  		    crs = map.options.crs;

  		if (crs.distance === Earth.distance) {
  			var d = Math.PI / 180,
  			    latR = (this._mRadius / Earth.R) / d,
  			    top = map.project([lat + latR, lng]),
  			    bottom = map.project([lat - latR, lng]),
  			    p = top.add(bottom).divideBy(2),
  			    lat2 = map.unproject(p).lat,
  			    lngR = Math.acos((Math.cos(latR * d) - Math.sin(lat * d) * Math.sin(lat2 * d)) /
  			            (Math.cos(lat * d) * Math.cos(lat2 * d))) / d;

  			if (isNaN(lngR) || lngR === 0) {
  				lngR = latR / Math.cos(Math.PI / 180 * lat); // Fallback for edge case, #2425
  			}

  			this._point = p.subtract(map.getPixelOrigin());
  			this._radius = isNaN(lngR) ? 0 : p.x - map.project([lat2, lng - lngR]).x;
  			this._radiusY = p.y - top.y;

  		} else {
  			var latlng2 = crs.unproject(crs.project(this._latlng).subtract([this._mRadius, 0]));

  			this._point = map.latLngToLayerPoint(this._latlng);
  			this._radius = this._point.x - map.latLngToLayerPoint(latlng2).x;
  		}

  		this._updateBounds();
  	}
  });

  // @factory L.circle(latlng: LatLng, options?: Circle options)
  // Instantiates a circle object given a geographical point, and an options object
  // which contains the circle radius.
  // @alternative
  // @factory L.circle(latlng: LatLng, radius: Number, options?: Circle options)
  // Obsolete way of instantiating a circle, for compatibility with 0.7.x code.
  // Do not use in new applications or plugins.
  function circle(latlng, options, legacyOptions) {
  	return new Circle(latlng, options, legacyOptions);
  }

  /*
   * @class Polyline
   * @aka L.Polyline
   * @inherits Path
   *
   * A class for drawing polyline overlays on a map. Extends `Path`.
   *
   * @example
   *
   * ```js
   * // create a red polyline from an array of LatLng points
   * var latlngs = [
   * 	[45.51, -122.68],
   * 	[37.77, -122.43],
   * 	[34.04, -118.2]
   * ];
   *
   * var polyline = L.polyline(latlngs, {color: 'red'}).addTo(map);
   *
   * // zoom the map to the polyline
   * map.fitBounds(polyline.getBounds());
   * ```
   *
   * You can also pass a multi-dimensional array to represent a `MultiPolyline` shape:
   *
   * ```js
   * // create a red polyline from an array of arrays of LatLng points
   * var latlngs = [
   * 	[[45.51, -122.68],
   * 	 [37.77, -122.43],
   * 	 [34.04, -118.2]],
   * 	[[40.78, -73.91],
   * 	 [41.83, -87.62],
   * 	 [32.76, -96.72]]
   * ];
   * ```
   */


  var Polyline = Path.extend({

  	// @section
  	// @aka Polyline options
  	options: {
  		// @option smoothFactor: Number = 1.0
  		// How much to simplify the polyline on each zoom level. More means
  		// better performance and smoother look, and less means more accurate representation.
  		smoothFactor: 1.0,

  		// @option noClip: Boolean = false
  		// Disable polyline clipping.
  		noClip: false
  	},

  	initialize: function (latlngs, options) {
  		setOptions(this, options);
  		this._setLatLngs(latlngs);
  	},

  	// @method getLatLngs(): LatLng[]
  	// Returns an array of the points in the path, or nested arrays of points in case of multi-polyline.
  	getLatLngs: function () {
  		return this._latlngs;
  	},

  	// @method setLatLngs(latlngs: LatLng[]): this
  	// Replaces all the points in the polyline with the given array of geographical points.
  	setLatLngs: function (latlngs) {
  		this._setLatLngs(latlngs);
  		return this.redraw();
  	},

  	// @method isEmpty(): Boolean
  	// Returns `true` if the Polyline has no LatLngs.
  	isEmpty: function () {
  		return !this._latlngs.length;
  	},

  	// @method closestLayerPoint(p: Point): Point
  	// Returns the point closest to `p` on the Polyline.
  	closestLayerPoint: function (p) {
  		var minDistance = Infinity,
  		    minPoint = null,
  		    closest = _sqClosestPointOnSegment,
  		    p1, p2;

  		for (var j = 0, jLen = this._parts.length; j < jLen; j++) {
  			var points = this._parts[j];

  			for (var i = 1, len = points.length; i < len; i++) {
  				p1 = points[i - 1];
  				p2 = points[i];

  				var sqDist = closest(p, p1, p2, true);

  				if (sqDist < minDistance) {
  					minDistance = sqDist;
  					minPoint = closest(p, p1, p2);
  				}
  			}
  		}
  		if (minPoint) {
  			minPoint.distance = Math.sqrt(minDistance);
  		}
  		return minPoint;
  	},

  	// @method getCenter(): LatLng
  	// Returns the center ([centroid](https://en.wikipedia.org/wiki/Centroid)) of the polyline.
  	getCenter: function () {
  		// throws error when not yet added to map as this center calculation requires projected coordinates
  		if (!this._map) {
  			throw new Error('Must add layer to map before using getCenter()');
  		}
  		return polylineCenter(this._defaultShape(), this._map.options.crs);
  	},

  	// @method getBounds(): LatLngBounds
  	// Returns the `LatLngBounds` of the path.
  	getBounds: function () {
  		return this._bounds;
  	},

  	// @method addLatLng(latlng: LatLng, latlngs?: LatLng[]): this
  	// Adds a given point to the polyline. By default, adds to the first ring of
  	// the polyline in case of a multi-polyline, but can be overridden by passing
  	// a specific ring as a LatLng array (that you can earlier access with [`getLatLngs`](#polyline-getlatlngs)).
  	addLatLng: function (latlng, latlngs) {
  		latlngs = latlngs || this._defaultShape();
  		latlng = toLatLng(latlng);
  		latlngs.push(latlng);
  		this._bounds.extend(latlng);
  		return this.redraw();
  	},

  	_setLatLngs: function (latlngs) {
  		this._bounds = new LatLngBounds();
  		this._latlngs = this._convertLatLngs(latlngs);
  	},

  	_defaultShape: function () {
  		return isFlat(this._latlngs) ? this._latlngs : this._latlngs[0];
  	},

  	// recursively convert latlngs input into actual LatLng instances; calculate bounds along the way
  	_convertLatLngs: function (latlngs) {
  		var result = [],
  		    flat = isFlat(latlngs);

  		for (var i = 0, len = latlngs.length; i < len; i++) {
  			if (flat) {
  				result[i] = toLatLng(latlngs[i]);
  				this._bounds.extend(result[i]);
  			} else {
  				result[i] = this._convertLatLngs(latlngs[i]);
  			}
  		}

  		return result;
  	},

  	_project: function () {
  		var pxBounds = new Bounds();
  		this._rings = [];
  		this._projectLatlngs(this._latlngs, this._rings, pxBounds);

  		if (this._bounds.isValid() && pxBounds.isValid()) {
  			this._rawPxBounds = pxBounds;
  			this._updateBounds();
  		}
  	},

  	_updateBounds: function () {
  		var w = this._clickTolerance(),
  		    p = new Point(w, w);

  		if (!this._rawPxBounds) {
  			return;
  		}

  		this._pxBounds = new Bounds([
  			this._rawPxBounds.min.subtract(p),
  			this._rawPxBounds.max.add(p)
  		]);
  	},

  	// recursively turns latlngs into a set of rings with projected coordinates
  	_projectLatlngs: function (latlngs, result, projectedBounds) {
  		var flat = latlngs[0] instanceof LatLng,
  		    len = latlngs.length,
  		    i, ring;

  		if (flat) {
  			ring = [];
  			for (i = 0; i < len; i++) {
  				ring[i] = this._map.latLngToLayerPoint(latlngs[i]);
  				projectedBounds.extend(ring[i]);
  			}
  			result.push(ring);
  		} else {
  			for (i = 0; i < len; i++) {
  				this._projectLatlngs(latlngs[i], result, projectedBounds);
  			}
  		}
  	},

  	// clip polyline by renderer bounds so that we have less to render for performance
  	_clipPoints: function () {
  		var bounds = this._renderer._bounds;

  		this._parts = [];
  		if (!this._pxBounds || !this._pxBounds.intersects(bounds)) {
  			return;
  		}

  		if (this.options.noClip) {
  			this._parts = this._rings;
  			return;
  		}

  		var parts = this._parts,
  		    i, j, k, len, len2, segment, points;

  		for (i = 0, k = 0, len = this._rings.length; i < len; i++) {
  			points = this._rings[i];

  			for (j = 0, len2 = points.length; j < len2 - 1; j++) {
  				segment = clipSegment(points[j], points[j + 1], bounds, j, true);

  				if (!segment) { continue; }

  				parts[k] = parts[k] || [];
  				parts[k].push(segment[0]);

  				// if segment goes out of screen, or it's the last one, it's the end of the line part
  				if ((segment[1] !== points[j + 1]) || (j === len2 - 2)) {
  					parts[k].push(segment[1]);
  					k++;
  				}
  			}
  		}
  	},

  	// simplify each clipped part of the polyline for performance
  	_simplifyPoints: function () {
  		var parts = this._parts,
  		    tolerance = this.options.smoothFactor;

  		for (var i = 0, len = parts.length; i < len; i++) {
  			parts[i] = simplify(parts[i], tolerance);
  		}
  	},

  	_update: function () {
  		if (!this._map) { return; }

  		this._clipPoints();
  		this._simplifyPoints();
  		this._updatePath();
  	},

  	_updatePath: function () {
  		this._renderer._updatePoly(this);
  	},

  	// Needed by the `Canvas` renderer for interactivity
  	_containsPoint: function (p, closed) {
  		var i, j, k, len, len2, part,
  		    w = this._clickTolerance();

  		if (!this._pxBounds || !this._pxBounds.contains(p)) { return false; }

  		// hit detection for polylines
  		for (i = 0, len = this._parts.length; i < len; i++) {
  			part = this._parts[i];

  			for (j = 0, len2 = part.length, k = len2 - 1; j < len2; k = j++) {
  				if (!closed && (j === 0)) { continue; }

  				if (pointToSegmentDistance(p, part[k], part[j]) <= w) {
  					return true;
  				}
  			}
  		}
  		return false;
  	}
  });

  // @factory L.polyline(latlngs: LatLng[], options?: Polyline options)
  // Instantiates a polyline object given an array of geographical points and
  // optionally an options object. You can create a `Polyline` object with
  // multiple separate lines (`MultiPolyline`) by passing an array of arrays
  // of geographic points.
  function polyline(latlngs, options) {
  	return new Polyline(latlngs, options);
  }

  // Retrocompat. Allow plugins to support Leaflet versions before and after 1.1.
  Polyline._flat = _flat;

  /*
   * @class Polygon
   * @aka L.Polygon
   * @inherits Polyline
   *
   * A class for drawing polygon overlays on a map. Extends `Polyline`.
   *
   * Note that points you pass when creating a polygon shouldn't have an additional last point equal to the first one — it's better to filter out such points.
   *
   *
   * @example
   *
   * ```js
   * // create a red polygon from an array of LatLng points
   * var latlngs = [[37, -109.05],[41, -109.03],[41, -102.05],[37, -102.04]];
   *
   * var polygon = L.polygon(latlngs, {color: 'red'}).addTo(map);
   *
   * // zoom the map to the polygon
   * map.fitBounds(polygon.getBounds());
   * ```
   *
   * You can also pass an array of arrays of latlngs, with the first array representing the outer shape and the other arrays representing holes in the outer shape:
   *
   * ```js
   * var latlngs = [
   *   [[37, -109.05],[41, -109.03],[41, -102.05],[37, -102.04]], // outer ring
   *   [[37.29, -108.58],[40.71, -108.58],[40.71, -102.50],[37.29, -102.50]] // hole
   * ];
   * ```
   *
   * Additionally, you can pass a multi-dimensional array to represent a MultiPolygon shape.
   *
   * ```js
   * var latlngs = [
   *   [ // first polygon
   *     [[37, -109.05],[41, -109.03],[41, -102.05],[37, -102.04]], // outer ring
   *     [[37.29, -108.58],[40.71, -108.58],[40.71, -102.50],[37.29, -102.50]] // hole
   *   ],
   *   [ // second polygon
   *     [[41, -111.03],[45, -111.04],[45, -104.05],[41, -104.05]]
   *   ]
   * ];
   * ```
   */

  var Polygon = Polyline.extend({

  	options: {
  		fill: true
  	},

  	isEmpty: function () {
  		return !this._latlngs.length || !this._latlngs[0].length;
  	},

  	// @method getCenter(): LatLng
  	// Returns the center ([centroid](http://en.wikipedia.org/wiki/Centroid)) of the Polygon.
  	getCenter: function () {
  		// throws error when not yet added to map as this center calculation requires projected coordinates
  		if (!this._map) {
  			throw new Error('Must add layer to map before using getCenter()');
  		}
  		return polygonCenter(this._defaultShape(), this._map.options.crs);
  	},

  	_convertLatLngs: function (latlngs) {
  		var result = Polyline.prototype._convertLatLngs.call(this, latlngs),
  		    len = result.length;

  		// remove last point if it equals first one
  		if (len >= 2 && result[0] instanceof LatLng && result[0].equals(result[len - 1])) {
  			result.pop();
  		}
  		return result;
  	},

  	_setLatLngs: function (latlngs) {
  		Polyline.prototype._setLatLngs.call(this, latlngs);
  		if (isFlat(this._latlngs)) {
  			this._latlngs = [this._latlngs];
  		}
  	},

  	_defaultShape: function () {
  		return isFlat(this._latlngs[0]) ? this._latlngs[0] : this._latlngs[0][0];
  	},

  	_clipPoints: function () {
  		// polygons need a different clipping algorithm so we redefine that

  		var bounds = this._renderer._bounds,
  		    w = this.options.weight,
  		    p = new Point(w, w);

  		// increase clip padding by stroke width to avoid stroke on clip edges
  		bounds = new Bounds(bounds.min.subtract(p), bounds.max.add(p));

  		this._parts = [];
  		if (!this._pxBounds || !this._pxBounds.intersects(bounds)) {
  			return;
  		}

  		if (this.options.noClip) {
  			this._parts = this._rings;
  			return;
  		}

  		for (var i = 0, len = this._rings.length, clipped; i < len; i++) {
  			clipped = clipPolygon(this._rings[i], bounds, true);
  			if (clipped.length) {
  				this._parts.push(clipped);
  			}
  		}
  	},

  	_updatePath: function () {
  		this._renderer._updatePoly(this, true);
  	},

  	// Needed by the `Canvas` renderer for interactivity
  	_containsPoint: function (p) {
  		var inside = false,
  		    part, p1, p2, i, j, k, len, len2;

  		if (!this._pxBounds || !this._pxBounds.contains(p)) { return false; }

  		// ray casting algorithm for detecting if point is in polygon
  		for (i = 0, len = this._parts.length; i < len; i++) {
  			part = this._parts[i];

  			for (j = 0, len2 = part.length, k = len2 - 1; j < len2; k = j++) {
  				p1 = part[j];
  				p2 = part[k];

  				if (((p1.y > p.y) !== (p2.y > p.y)) && (p.x < (p2.x - p1.x) * (p.y - p1.y) / (p2.y - p1.y) + p1.x)) {
  					inside = !inside;
  				}
  			}
  		}

  		// also check if it's on polygon stroke
  		return inside || Polyline.prototype._containsPoint.call(this, p, true);
  	}

  });


  // @factory L.polygon(latlngs: LatLng[], options?: Polyline options)
  function polygon(latlngs, options) {
  	return new Polygon(latlngs, options);
  }

  /*
   * @class GeoJSON
   * @aka L.GeoJSON
   * @inherits FeatureGroup
   *
   * Represents a GeoJSON object or an array of GeoJSON objects. Allows you to parse
   * GeoJSON data and display it on the map. Extends `FeatureGroup`.
   *
   * @example
   *
   * ```js
   * L.geoJSON(data, {
   * 	style: function (feature) {
   * 		return {color: feature.properties.color};
   * 	}
   * }).bindPopup(function (layer) {
   * 	return layer.feature.properties.description;
   * }).addTo(map);
   * ```
   */

  var GeoJSON = FeatureGroup.extend({

  	/* @section
  	 * @aka GeoJSON options
  	 *
  	 * @option pointToLayer: Function = *
  	 * A `Function` defining how GeoJSON points spawn Leaflet layers. It is internally
  	 * called when data is added, passing the GeoJSON point feature and its `LatLng`.
  	 * The default is to spawn a default `Marker`:
  	 * ```js
  	 * function(geoJsonPoint, latlng) {
  	 * 	return L.marker(latlng);
  	 * }
  	 * ```
  	 *
  	 * @option style: Function = *
  	 * A `Function` defining the `Path options` for styling GeoJSON lines and polygons,
  	 * called internally when data is added.
  	 * The default value is to not override any defaults:
  	 * ```js
  	 * function (geoJsonFeature) {
  	 * 	return {}
  	 * }
  	 * ```
  	 *
  	 * @option onEachFeature: Function = *
  	 * A `Function` that will be called once for each created `Feature`, after it has
  	 * been created and styled. Useful for attaching events and popups to features.
  	 * The default is to do nothing with the newly created layers:
  	 * ```js
  	 * function (feature, layer) {}
  	 * ```
  	 *
  	 * @option filter: Function = *
  	 * A `Function` that will be used to decide whether to include a feature or not.
  	 * The default is to include all features:
  	 * ```js
  	 * function (geoJsonFeature) {
  	 * 	return true;
  	 * }
  	 * ```
  	 * Note: dynamically changing the `filter` option will have effect only on newly
  	 * added data. It will _not_ re-evaluate already included features.
  	 *
  	 * @option coordsToLatLng: Function = *
  	 * A `Function` that will be used for converting GeoJSON coordinates to `LatLng`s.
  	 * The default is the `coordsToLatLng` static method.
  	 *
  	 * @option markersInheritOptions: Boolean = false
  	 * Whether default Markers for "Point" type Features inherit from group options.
  	 */

  	initialize: function (geojson, options) {
  		setOptions(this, options);

  		this._layers = {};

  		if (geojson) {
  			this.addData(geojson);
  		}
  	},

  	// @method addData( <GeoJSON> data ): this
  	// Adds a GeoJSON object to the layer.
  	addData: function (geojson) {
  		var features = isArray(geojson) ? geojson : geojson.features,
  		    i, len, feature;

  		if (features) {
  			for (i = 0, len = features.length; i < len; i++) {
  				// only add this if geometry or geometries are set and not null
  				feature = features[i];
  				if (feature.geometries || feature.geometry || feature.features || feature.coordinates) {
  					this.addData(feature);
  				}
  			}
  			return this;
  		}

  		var options = this.options;

  		if (options.filter && !options.filter(geojson)) { return this; }

  		var layer = geometryToLayer(geojson, options);
  		if (!layer) {
  			return this;
  		}
  		layer.feature = asFeature(geojson);

  		layer.defaultOptions = layer.options;
  		this.resetStyle(layer);

  		if (options.onEachFeature) {
  			options.onEachFeature(geojson, layer);
  		}

  		return this.addLayer(layer);
  	},

  	// @method resetStyle( <Path> layer? ): this
  	// Resets the given vector layer's style to the original GeoJSON style, useful for resetting style after hover events.
  	// If `layer` is omitted, the style of all features in the current layer is reset.
  	resetStyle: function (layer) {
  		if (layer === undefined) {
  			return this.eachLayer(this.resetStyle, this);
  		}
  		// reset any custom styles
  		layer.options = extend({}, layer.defaultOptions);
  		this._setLayerStyle(layer, this.options.style);
  		return this;
  	},

  	// @method setStyle( <Function> style ): this
  	// Changes styles of GeoJSON vector layers with the given style function.
  	setStyle: function (style) {
  		return this.eachLayer(function (layer) {
  			this._setLayerStyle(layer, style);
  		}, this);
  	},

  	_setLayerStyle: function (layer, style) {
  		if (layer.setStyle) {
  			if (typeof style === 'function') {
  				style = style(layer.feature);
  			}
  			layer.setStyle(style);
  		}
  	}
  });

  // @section
  // There are several static functions which can be called without instantiating L.GeoJSON:

  // @function geometryToLayer(featureData: Object, options?: GeoJSON options): Layer
  // Creates a `Layer` from a given GeoJSON feature. Can use a custom
  // [`pointToLayer`](#geojson-pointtolayer) and/or [`coordsToLatLng`](#geojson-coordstolatlng)
  // functions if provided as options.
  function geometryToLayer(geojson, options) {

  	var geometry = geojson.type === 'Feature' ? geojson.geometry : geojson,
  	    coords = geometry ? geometry.coordinates : null,
  	    layers = [],
  	    pointToLayer = options && options.pointToLayer,
  	    _coordsToLatLng = options && options.coordsToLatLng || coordsToLatLng,
  	    latlng, latlngs, i, len;

  	if (!coords && !geometry) {
  		return null;
  	}

  	switch (geometry.type) {
  	case 'Point':
  		latlng = _coordsToLatLng(coords);
  		return _pointToLayer(pointToLayer, geojson, latlng, options);

  	case 'MultiPoint':
  		for (i = 0, len = coords.length; i < len; i++) {
  			latlng = _coordsToLatLng(coords[i]);
  			layers.push(_pointToLayer(pointToLayer, geojson, latlng, options));
  		}
  		return new FeatureGroup(layers);

  	case 'LineString':
  	case 'MultiLineString':
  		latlngs = coordsToLatLngs(coords, geometry.type === 'LineString' ? 0 : 1, _coordsToLatLng);
  		return new Polyline(latlngs, options);

  	case 'Polygon':
  	case 'MultiPolygon':
  		latlngs = coordsToLatLngs(coords, geometry.type === 'Polygon' ? 1 : 2, _coordsToLatLng);
  		return new Polygon(latlngs, options);

  	case 'GeometryCollection':
  		for (i = 0, len = geometry.geometries.length; i < len; i++) {
  			var geoLayer = geometryToLayer({
  				geometry: geometry.geometries[i],
  				type: 'Feature',
  				properties: geojson.properties
  			}, options);

  			if (geoLayer) {
  				layers.push(geoLayer);
  			}
  		}
  		return new FeatureGroup(layers);

  	case 'FeatureCollection':
  		for (i = 0, len = geometry.features.length; i < len; i++) {
  			var featureLayer = geometryToLayer(geometry.features[i], options);

  			if (featureLayer) {
  				layers.push(featureLayer);
  			}
  		}
  		return new FeatureGroup(layers);

  	default:
  		throw new Error('Invalid GeoJSON object.');
  	}
  }

  function _pointToLayer(pointToLayerFn, geojson, latlng, options) {
  	return pointToLayerFn ?
  		pointToLayerFn(geojson, latlng) :
  		new Marker(latlng, options && options.markersInheritOptions && options);
  }

  // @function coordsToLatLng(coords: Array): LatLng
  // Creates a `LatLng` object from an array of 2 numbers (longitude, latitude)
  // or 3 numbers (longitude, latitude, altitude) used in GeoJSON for points.
  function coordsToLatLng(coords) {
  	return new LatLng(coords[1], coords[0], coords[2]);
  }

  // @function coordsToLatLngs(coords: Array, levelsDeep?: Number, coordsToLatLng?: Function): Array
  // Creates a multidimensional array of `LatLng`s from a GeoJSON coordinates array.
  // `levelsDeep` specifies the nesting level (0 is for an array of points, 1 for an array of arrays of points, etc., 0 by default).
  // Can use a custom [`coordsToLatLng`](#geojson-coordstolatlng) function.
  function coordsToLatLngs(coords, levelsDeep, _coordsToLatLng) {
  	var latlngs = [];

  	for (var i = 0, len = coords.length, latlng; i < len; i++) {
  		latlng = levelsDeep ?
  			coordsToLatLngs(coords[i], levelsDeep - 1, _coordsToLatLng) :
  			(_coordsToLatLng || coordsToLatLng)(coords[i]);

  		latlngs.push(latlng);
  	}

  	return latlngs;
  }

  // @function latLngToCoords(latlng: LatLng, precision?: Number|false): Array
  // Reverse of [`coordsToLatLng`](#geojson-coordstolatlng)
  // Coordinates values are rounded with [`formatNum`](#util-formatnum) function.
  function latLngToCoords(latlng, precision) {
  	latlng = toLatLng(latlng);
  	return latlng.alt !== undefined ?
  		[formatNum(latlng.lng, precision), formatNum(latlng.lat, precision), formatNum(latlng.alt, precision)] :
  		[formatNum(latlng.lng, precision), formatNum(latlng.lat, precision)];
  }

  // @function latLngsToCoords(latlngs: Array, levelsDeep?: Number, closed?: Boolean, precision?: Number|false): Array
  // Reverse of [`coordsToLatLngs`](#geojson-coordstolatlngs)
  // `closed` determines whether the first point should be appended to the end of the array to close the feature, only used when `levelsDeep` is 0. False by default.
  // Coordinates values are rounded with [`formatNum`](#util-formatnum) function.
  function latLngsToCoords(latlngs, levelsDeep, closed, precision) {
  	var coords = [];

  	for (var i = 0, len = latlngs.length; i < len; i++) {
  		// Check for flat arrays required to ensure unbalanced arrays are correctly converted in recursion
  		coords.push(levelsDeep ?
  			latLngsToCoords(latlngs[i], isFlat(latlngs[i]) ? 0 : levelsDeep - 1, closed, precision) :
  			latLngToCoords(latlngs[i], precision));
  	}

  	if (!levelsDeep && closed && coords.length > 0) {
  		coords.push(coords[0].slice());
  	}

  	return coords;
  }

  function getFeature(layer, newGeometry) {
  	return layer.feature ?
  		extend({}, layer.feature, {geometry: newGeometry}) :
  		asFeature(newGeometry);
  }

  // @function asFeature(geojson: Object): Object
  // Normalize GeoJSON geometries/features into GeoJSON features.
  function asFeature(geojson) {
  	if (geojson.type === 'Feature' || geojson.type === 'FeatureCollection') {
  		return geojson;
  	}

  	return {
  		type: 'Feature',
  		properties: {},
  		geometry: geojson
  	};
  }

  var PointToGeoJSON = {
  	toGeoJSON: function (precision) {
  		return getFeature(this, {
  			type: 'Point',
  			coordinates: latLngToCoords(this.getLatLng(), precision)
  		});
  	}
  };

  // @namespace Marker
  // @section Other methods
  // @method toGeoJSON(precision?: Number|false): Object
  // Coordinates values are rounded with [`formatNum`](#util-formatnum) function with given `precision`.
  // Returns a [`GeoJSON`](https://en.wikipedia.org/wiki/GeoJSON) representation of the marker (as a GeoJSON `Point` Feature).
  Marker.include(PointToGeoJSON);

  // @namespace CircleMarker
  // @method toGeoJSON(precision?: Number|false): Object
  // Coordinates values are rounded with [`formatNum`](#util-formatnum) function with given `precision`.
  // Returns a [`GeoJSON`](https://en.wikipedia.org/wiki/GeoJSON) representation of the circle marker (as a GeoJSON `Point` Feature).
  Circle.include(PointToGeoJSON);
  CircleMarker.include(PointToGeoJSON);


  // @namespace Polyline
  // @method toGeoJSON(precision?: Number|false): Object
  // Coordinates values are rounded with [`formatNum`](#util-formatnum) function with given `precision`.
  // Returns a [`GeoJSON`](https://en.wikipedia.org/wiki/GeoJSON) representation of the polyline (as a GeoJSON `LineString` or `MultiLineString` Feature).
  Polyline.include({
  	toGeoJSON: function (precision) {
  		var multi = !isFlat(this._latlngs);

  		var coords = latLngsToCoords(this._latlngs, multi ? 1 : 0, false, precision);

  		return getFeature(this, {
  			type: (multi ? 'Multi' : '') + 'LineString',
  			coordinates: coords
  		});
  	}
  });

  // @namespace Polygon
  // @method toGeoJSON(precision?: Number|false): Object
  // Coordinates values are rounded with [`formatNum`](#util-formatnum) function with given `precision`.
  // Returns a [`GeoJSON`](https://en.wikipedia.org/wiki/GeoJSON) representation of the polygon (as a GeoJSON `Polygon` or `MultiPolygon` Feature).
  Polygon.include({
  	toGeoJSON: function (precision) {
  		var holes = !isFlat(this._latlngs),
  		    multi = holes && !isFlat(this._latlngs[0]);

  		var coords = latLngsToCoords(this._latlngs, multi ? 2 : holes ? 1 : 0, true, precision);

  		if (!holes) {
  			coords = [coords];
  		}

  		return getFeature(this, {
  			type: (multi ? 'Multi' : '') + 'Polygon',
  			coordinates: coords
  		});
  	}
  });


  // @namespace LayerGroup
  LayerGroup.include({
  	toMultiPoint: function (precision) {
  		var coords = [];

  		this.eachLayer(function (layer) {
  			coords.push(layer.toGeoJSON(precision).geometry.coordinates);
  		});

  		return getFeature(this, {
  			type: 'MultiPoint',
  			coordinates: coords
  		});
  	},

  	// @method toGeoJSON(precision?: Number|false): Object
  	// Coordinates values are rounded with [`formatNum`](#util-formatnum) function with given `precision`.
  	// Returns a [`GeoJSON`](https://en.wikipedia.org/wiki/GeoJSON) representation of the layer group (as a GeoJSON `FeatureCollection`, `GeometryCollection`, or `MultiPoint`).
  	toGeoJSON: function (precision) {

  		var type = this.feature && this.feature.geometry && this.feature.geometry.type;

  		if (type === 'MultiPoint') {
  			return this.toMultiPoint(precision);
  		}

  		var isGeometryCollection = type === 'GeometryCollection',
  		    jsons = [];

  		this.eachLayer(function (layer) {
  			if (layer.toGeoJSON) {
  				var json = layer.toGeoJSON(precision);
  				if (isGeometryCollection) {
  					jsons.push(json.geometry);
  				} else {
  					var feature = asFeature(json);
  					// Squash nested feature collections
  					if (feature.type === 'FeatureCollection') {
  						jsons.push.apply(jsons, feature.features);
  					} else {
  						jsons.push(feature);
  					}
  				}
  			}
  		});

  		if (isGeometryCollection) {
  			return getFeature(this, {
  				geometries: jsons,
  				type: 'GeometryCollection'
  			});
  		}

  		return {
  			type: 'FeatureCollection',
  			features: jsons
  		};
  	}
  });

  // @namespace GeoJSON
  // @factory L.geoJSON(geojson?: Object, options?: GeoJSON options)
  // Creates a GeoJSON layer. Optionally accepts an object in
  // [GeoJSON format](https://tools.ietf.org/html/rfc7946) to display on the map
  // (you can alternatively add it later with `addData` method) and an `options` object.
  function geoJSON(geojson, options) {
  	return new GeoJSON(geojson, options);
  }

  // Backward compatibility.
  var geoJson = geoJSON;

  /*
   * @class ImageOverlay
   * @aka L.ImageOverlay
   * @inherits Interactive layer
   *
   * Used to load and display a single image over specific bounds of the map. Extends `Layer`.
   *
   * @example
   *
   * ```js
   * var imageUrl = 'https://maps.lib.utexas.edu/maps/historical/newark_nj_1922.jpg',
   * 	imageBounds = [[40.712216, -74.22655], [40.773941, -74.12544]];
   * L.imageOverlay(imageUrl, imageBounds).addTo(map);
   * ```
   */

  var ImageOverlay = Layer.extend({

  	// @section
  	// @aka ImageOverlay options
  	options: {
  		// @option opacity: Number = 1.0
  		// The opacity of the image overlay.
  		opacity: 1,

  		// @option alt: String = ''
  		// Text for the `alt` attribute of the image (useful for accessibility).
  		alt: '',

  		// @option interactive: Boolean = false
  		// If `true`, the image overlay will emit [mouse events](#interactive-layer) when clicked or hovered.
  		interactive: false,

  		// @option crossOrigin: Boolean|String = false
  		// Whether the crossOrigin attribute will be added to the image.
  		// If a String is provided, the image will have its crossOrigin attribute set to the String provided. This is needed if you want to access image pixel data.
  		// Refer to [CORS Settings](https://developer.mozilla.org/en-US/docs/Web/HTML/CORS_settings_attributes) for valid String values.
  		crossOrigin: false,

  		// @option errorOverlayUrl: String = ''
  		// URL to the overlay image to show in place of the overlay that failed to load.
  		errorOverlayUrl: '',

  		// @option zIndex: Number = 1
  		// The explicit [zIndex](https://developer.mozilla.org/docs/Web/CSS/CSS_Positioning/Understanding_z_index) of the overlay layer.
  		zIndex: 1,

  		// @option className: String = ''
  		// A custom class name to assign to the image. Empty by default.
  		className: ''
  	},

  	initialize: function (url, bounds, options) { // (String, LatLngBounds, Object)
  		this._url = url;
  		this._bounds = toLatLngBounds(bounds);

  		setOptions(this, options);
  	},

  	onAdd: function () {
  		if (!this._image) {
  			this._initImage();

  			if (this.options.opacity < 1) {
  				this._updateOpacity();
  			}
  		}

  		if (this.options.interactive) {
  			addClass(this._image, 'leaflet-interactive');
  			this.addInteractiveTarget(this._image);
  		}

  		this.getPane().appendChild(this._image);
  		this._reset();
  	},

  	onRemove: function () {
  		remove(this._image);
  		if (this.options.interactive) {
  			this.removeInteractiveTarget(this._image);
  		}
  	},

  	// @method setOpacity(opacity: Number): this
  	// Sets the opacity of the overlay.
  	setOpacity: function (opacity) {
  		this.options.opacity = opacity;

  		if (this._image) {
  			this._updateOpacity();
  		}
  		return this;
  	},

  	setStyle: function (styleOpts) {
  		if (styleOpts.opacity) {
  			this.setOpacity(styleOpts.opacity);
  		}
  		return this;
  	},

  	// @method bringToFront(): this
  	// Brings the layer to the top of all overlays.
  	bringToFront: function () {
  		if (this._map) {
  			toFront(this._image);
  		}
  		return this;
  	},

  	// @method bringToBack(): this
  	// Brings the layer to the bottom of all overlays.
  	bringToBack: function () {
  		if (this._map) {
  			toBack(this._image);
  		}
  		return this;
  	},

  	// @method setUrl(url: String): this
  	// Changes the URL of the image.
  	setUrl: function (url) {
  		this._url = url;

  		if (this._image) {
  			this._image.src = url;
  		}
  		return this;
  	},

  	// @method setBounds(bounds: LatLngBounds): this
  	// Update the bounds that this ImageOverlay covers
  	setBounds: function (bounds) {
  		this._bounds = toLatLngBounds(bounds);

  		if (this._map) {
  			this._reset();
  		}
  		return this;
  	},

  	getEvents: function () {
  		var events = {
  			zoom: this._reset,
  			viewreset: this._reset
  		};

  		if (this._zoomAnimated) {
  			events.zoomanim = this._animateZoom;
  		}

  		return events;
  	},

  	// @method setZIndex(value: Number): this
  	// Changes the [zIndex](#imageoverlay-zindex) of the image overlay.
  	setZIndex: function (value) {
  		this.options.zIndex = value;
  		this._updateZIndex();
  		return this;
  	},

  	// @method getBounds(): LatLngBounds
  	// Get the bounds that this ImageOverlay covers
  	getBounds: function () {
  		return this._bounds;
  	},

  	// @method getElement(): HTMLElement
  	// Returns the instance of [`HTMLImageElement`](https://developer.mozilla.org/docs/Web/API/HTMLImageElement)
  	// used by this overlay.
  	getElement: function () {
  		return this._image;
  	},

  	_initImage: function () {
  		var wasElementSupplied = this._url.tagName === 'IMG';
  		var img = this._image = wasElementSupplied ? this._url : create$1('img');

  		addClass(img, 'leaflet-image-layer');
  		if (this._zoomAnimated) { addClass(img, 'leaflet-zoom-animated'); }
  		if (this.options.className) { addClass(img, this.options.className); }

  		img.onselectstart = falseFn;
  		img.onmousemove = falseFn;

  		// @event load: Event
  		// Fired when the ImageOverlay layer has loaded its image
  		img.onload = bind(this.fire, this, 'load');
  		img.onerror = bind(this._overlayOnError, this, 'error');

  		if (this.options.crossOrigin || this.options.crossOrigin === '') {
  			img.crossOrigin = this.options.crossOrigin === true ? '' : this.options.crossOrigin;
  		}

  		if (this.options.zIndex) {
  			this._updateZIndex();
  		}

  		if (wasElementSupplied) {
  			this._url = img.src;
  			return;
  		}

  		img.src = this._url;
  		img.alt = this.options.alt;
  	},

  	_animateZoom: function (e) {
  		var scale = this._map.getZoomScale(e.zoom),
  		    offset = this._map._latLngBoundsToNewLayerBounds(this._bounds, e.zoom, e.center).min;

  		setTransform(this._image, offset, scale);
  	},

  	_reset: function () {
  		var image = this._image,
  		    bounds = new Bounds(
  		        this._map.latLngToLayerPoint(this._bounds.getNorthWest()),
  		        this._map.latLngToLayerPoint(this._bounds.getSouthEast())),
  		    size = bounds.getSize();

  		setPosition(image, bounds.min);

  		image.style.width  = size.x + 'px';
  		image.style.height = size.y + 'px';
  	},

  	_updateOpacity: function () {
  		setOpacity(this._image, this.options.opacity);
  	},

  	_updateZIndex: function () {
  		if (this._image && this.options.zIndex !== undefined && this.options.zIndex !== null) {
  			this._image.style.zIndex = this.options.zIndex;
  		}
  	},

  	_overlayOnError: function () {
  		// @event error: Event
  		// Fired when the ImageOverlay layer fails to load its image
  		this.fire('error');

  		var errorUrl = this.options.errorOverlayUrl;
  		if (errorUrl && this._url !== errorUrl) {
  			this._url = errorUrl;
  			this._image.src = errorUrl;
  		}
  	},

  	// @method getCenter(): LatLng
  	// Returns the center of the ImageOverlay.
  	getCenter: function () {
  		return this._bounds.getCenter();
  	}
  });

  // @factory L.imageOverlay(imageUrl: String, bounds: LatLngBounds, options?: ImageOverlay options)
  // Instantiates an image overlay object given the URL of the image and the
  // geographical bounds it is tied to.
  var imageOverlay = function (url, bounds, options) {
  	return new ImageOverlay(url, bounds, options);
  };

  /*
   * @class VideoOverlay
   * @aka L.VideoOverlay
   * @inherits ImageOverlay
   *
   * Used to load and display a video player over specific bounds of the map. Extends `ImageOverlay`.
   *
   * A video overlay uses the [`<video>`](https://developer.mozilla.org/docs/Web/HTML/Element/video)
   * HTML5 element.
   *
   * @example
   *
   * ```js
   * var videoUrl = 'https://www.mapbox.com/bites/00188/patricia_nasa.webm',
   * 	videoBounds = [[ 32, -130], [ 13, -100]];
   * L.videoOverlay(videoUrl, videoBounds ).addTo(map);
   * ```
   */

  var VideoOverlay = ImageOverlay.extend({

  	// @section
  	// @aka VideoOverlay options
  	options: {
  		// @option autoplay: Boolean = true
  		// Whether the video starts playing automatically when loaded.
  		// On some browsers autoplay will only work with `muted: true`
  		autoplay: true,

  		// @option loop: Boolean = true
  		// Whether the video will loop back to the beginning when played.
  		loop: true,

  		// @option keepAspectRatio: Boolean = true
  		// Whether the video will save aspect ratio after the projection.
  		// Relevant for supported browsers. See [browser compatibility](https://developer.mozilla.org/en-US/docs/Web/CSS/object-fit)
  		keepAspectRatio: true,

  		// @option muted: Boolean = false
  		// Whether the video starts on mute when loaded.
  		muted: false,

  		// @option playsInline: Boolean = true
  		// Mobile browsers will play the video right where it is instead of open it up in fullscreen mode.
  		playsInline: true
  	},

  	_initImage: function () {
  		var wasElementSupplied = this._url.tagName === 'VIDEO';
  		var vid = this._image = wasElementSupplied ? this._url : create$1('video');

  		addClass(vid, 'leaflet-image-layer');
  		if (this._zoomAnimated) { addClass(vid, 'leaflet-zoom-animated'); }
  		if (this.options.className) { addClass(vid, this.options.className); }

  		vid.onselectstart = falseFn;
  		vid.onmousemove = falseFn;

  		// @event load: Event
  		// Fired when the video has finished loading the first frame
  		vid.onloadeddata = bind(this.fire, this, 'load');

  		if (wasElementSupplied) {
  			var sourceElements = vid.getElementsByTagName('source');
  			var sources = [];
  			for (var j = 0; j < sourceElements.length; j++) {
  				sources.push(sourceElements[j].src);
  			}

  			this._url = (sourceElements.length > 0) ? sources : [vid.src];
  			return;
  		}

  		if (!isArray(this._url)) { this._url = [this._url]; }

  		if (!this.options.keepAspectRatio && Object.prototype.hasOwnProperty.call(vid.style, 'objectFit')) {
  			vid.style['objectFit'] = 'fill';
  		}
  		vid.autoplay = !!this.options.autoplay;
  		vid.loop = !!this.options.loop;
  		vid.muted = !!this.options.muted;
  		vid.playsInline = !!this.options.playsInline;
  		for (var i = 0; i < this._url.length; i++) {
  			var source = create$1('source');
  			source.src = this._url[i];
  			vid.appendChild(source);
  		}
  	}

  	// @method getElement(): HTMLVideoElement
  	// Returns the instance of [`HTMLVideoElement`](https://developer.mozilla.org/docs/Web/API/HTMLVideoElement)
  	// used by this overlay.
  });


  // @factory L.videoOverlay(video: String|Array|HTMLVideoElement, bounds: LatLngBounds, options?: VideoOverlay options)
  // Instantiates an image overlay object given the URL of the video (or array of URLs, or even a video element) and the
  // geographical bounds it is tied to.

  function videoOverlay(video, bounds, options) {
  	return new VideoOverlay(video, bounds, options);
  }

  /*
   * @class SVGOverlay
   * @aka L.SVGOverlay
   * @inherits ImageOverlay
   *
   * Used to load, display and provide DOM access to an SVG file over specific bounds of the map. Extends `ImageOverlay`.
   *
   * An SVG overlay uses the [`<svg>`](https://developer.mozilla.org/docs/Web/SVG/Element/svg) element.
   *
   * @example
   *
   * ```js
   * var svgElement = document.createElementNS("http://www.w3.org/2000/svg", "svg");
   * svgElement.setAttribute('xmlns', "http://www.w3.org/2000/svg");
   * svgElement.setAttribute('viewBox', "0 0 200 200");
   * svgElement.innerHTML = '<rect width="200" height="200"/><rect x="75" y="23" width="50" height="50" style="fill:red"/><rect x="75" y="123" width="50" height="50" style="fill:#0013ff"/>';
   * var svgElementBounds = [ [ 32, -130 ], [ 13, -100 ] ];
   * L.svgOverlay(svgElement, svgElementBounds).addTo(map);
   * ```
   */

  var SVGOverlay = ImageOverlay.extend({
  	_initImage: function () {
  		var el = this._image = this._url;

  		addClass(el, 'leaflet-image-layer');
  		if (this._zoomAnimated) { addClass(el, 'leaflet-zoom-animated'); }
  		if (this.options.className) { addClass(el, this.options.className); }

  		el.onselectstart = falseFn;
  		el.onmousemove = falseFn;
  	}

  	// @method getElement(): SVGElement
  	// Returns the instance of [`SVGElement`](https://developer.mozilla.org/docs/Web/API/SVGElement)
  	// used by this overlay.
  });


  // @factory L.svgOverlay(svg: String|SVGElement, bounds: LatLngBounds, options?: SVGOverlay options)
  // Instantiates an image overlay object given an SVG element and the geographical bounds it is tied to.
  // A viewBox attribute is required on the SVG element to zoom in and out properly.

  function svgOverlay(el, bounds, options) {
  	return new SVGOverlay(el, bounds, options);
  }

  /*
   * @class DivOverlay
   * @inherits Interactive layer
   * @aka L.DivOverlay
   * Base model for L.Popup and L.Tooltip. Inherit from it for custom overlays like plugins.
   */

  // @namespace DivOverlay
  var DivOverlay = Layer.extend({

  	// @section
  	// @aka DivOverlay options
  	options: {
  		// @option interactive: Boolean = false
  		// If true, the popup/tooltip will listen to the mouse events.
  		interactive: false,

  		// @option offset: Point = Point(0, 0)
  		// The offset of the overlay position.
  		offset: [0, 0],

  		// @option className: String = ''
  		// A custom CSS class name to assign to the overlay.
  		className: '',

  		// @option pane: String = undefined
  		// `Map pane` where the overlay will be added.
  		pane: undefined,

  		// @option content: String|HTMLElement|Function = ''
  		// Sets the HTML content of the overlay while initializing. If a function is passed the source layer will be
  		// passed to the function. The function should return a `String` or `HTMLElement` to be used in the overlay.
  		content: ''
  	},

  	initialize: function (options, source) {
  		if (options && (options instanceof LatLng || isArray(options))) {
  			this._latlng = toLatLng(options);
  			setOptions(this, source);
  		} else {
  			setOptions(this, options);
  			this._source = source;
  		}
  		if (this.options.content) {
  			this._content = this.options.content;
  		}
  	},

  	// @method openOn(map: Map): this
  	// Adds the overlay to the map.
  	// Alternative to `map.openPopup(popup)`/`.openTooltip(tooltip)`.
  	openOn: function (map) {
  		map = arguments.length ? map : this._source._map; // experimental, not the part of public api
  		if (!map.hasLayer(this)) {
  			map.addLayer(this);
  		}
  		return this;
  	},

  	// @method close(): this
  	// Closes the overlay.
  	// Alternative to `map.closePopup(popup)`/`.closeTooltip(tooltip)`
  	// and `layer.closePopup()`/`.closeTooltip()`.
  	close: function () {
  		if (this._map) {
  			this._map.removeLayer(this);
  		}
  		return this;
  	},

  	// @method toggle(layer?: Layer): this
  	// Opens or closes the overlay bound to layer depending on its current state.
  	// Argument may be omitted only for overlay bound to layer.
  	// Alternative to `layer.togglePopup()`/`.toggleTooltip()`.
  	toggle: function (layer) {
  		if (this._map) {
  			this.close();
  		} else {
  			if (arguments.length) {
  				this._source = layer;
  			} else {
  				layer = this._source;
  			}
  			this._prepareOpen();

  			// open the overlay on the map
  			this.openOn(layer._map);
  		}
  		return this;
  	},

  	onAdd: function (map) {
  		this._zoomAnimated = map._zoomAnimated;

  		if (!this._container) {
  			this._initLayout();
  		}

  		if (map._fadeAnimated) {
  			setOpacity(this._container, 0);
  		}

  		clearTimeout(this._removeTimeout);
  		this.getPane().appendChild(this._container);
  		this.update();

  		if (map._fadeAnimated) {
  			setOpacity(this._container, 1);
  		}

  		this.bringToFront();

  		if (this.options.interactive) {
  			addClass(this._container, 'leaflet-interactive');
  			this.addInteractiveTarget(this._container);
  		}
  	},

  	onRemove: function (map) {
  		if (map._fadeAnimated) {
  			setOpacity(this._container, 0);
  			this._removeTimeout = setTimeout(bind(remove, undefined, this._container), 200);
  		} else {
  			remove(this._container);
  		}

  		if (this.options.interactive) {
  			removeClass(this._container, 'leaflet-interactive');
  			this.removeInteractiveTarget(this._container);
  		}
  	},

  	// @namespace DivOverlay
  	// @method getLatLng: LatLng
  	// Returns the geographical point of the overlay.
  	getLatLng: function () {
  		return this._latlng;
  	},

  	// @method setLatLng(latlng: LatLng): this
  	// Sets the geographical point where the overlay will open.
  	setLatLng: function (latlng) {
  		this._latlng = toLatLng(latlng);
  		if (this._map) {
  			this._updatePosition();
  			this._adjustPan();
  		}
  		return this;
  	},

  	// @method getContent: String|HTMLElement
  	// Returns the content of the overlay.
  	getContent: function () {
  		return this._content;
  	},

  	// @method setContent(htmlContent: String|HTMLElement|Function): this
  	// Sets the HTML content of the overlay. If a function is passed the source layer will be passed to the function.
  	// The function should return a `String` or `HTMLElement` to be used in the overlay.
  	setContent: function (content) {
  		this._content = content;
  		this.update();
  		return this;
  	},

  	// @method getElement: String|HTMLElement
  	// Returns the HTML container of the overlay.
  	getElement: function () {
  		return this._container;
  	},

  	// @method update: null
  	// Updates the overlay content, layout and position. Useful for updating the overlay after something inside changed, e.g. image loaded.
  	update: function () {
  		if (!this._map) { return; }

  		this._container.style.visibility = 'hidden';

  		this._updateContent();
  		this._updateLayout();
  		this._updatePosition();

  		this._container.style.visibility = '';

  		this._adjustPan();
  	},

  	getEvents: function () {
  		var events = {
  			zoom: this._updatePosition,
  			viewreset: this._updatePosition
  		};

  		if (this._zoomAnimated) {
  			events.zoomanim = this._animateZoom;
  		}
  		return events;
  	},

  	// @method isOpen: Boolean
  	// Returns `true` when the overlay is visible on the map.
  	isOpen: function () {
  		return !!this._map && this._map.hasLayer(this);
  	},

  	// @method bringToFront: this
  	// Brings this overlay in front of other overlays (in the same map pane).
  	bringToFront: function () {
  		if (this._map) {
  			toFront(this._container);
  		}
  		return this;
  	},

  	// @method bringToBack: this
  	// Brings this overlay to the back of other overlays (in the same map pane).
  	bringToBack: function () {
  		if (this._map) {
  			toBack(this._container);
  		}
  		return this;
  	},

  	// prepare bound overlay to open: update latlng pos / content source (for FeatureGroup)
  	_prepareOpen: function (latlng) {
  		var source = this._source;
  		if (!source._map) { return false; }

  		if (source instanceof FeatureGroup) {
  			source = null;
  			var layers = this._source._layers;
  			for (var id in layers) {
  				if (layers[id]._map) {
  					source = layers[id];
  					break;
  				}
  			}
  			if (!source) { return false; } // Unable to get source layer.

  			// set overlay source to this layer
  			this._source = source;
  		}

  		if (!latlng) {
  			if (source.getCenter) {
  				latlng = source.getCenter();
  			} else if (source.getLatLng) {
  				latlng = source.getLatLng();
  			} else if (source.getBounds) {
  				latlng = source.getBounds().getCenter();
  			} else {
  				throw new Error('Unable to get source layer LatLng.');
  			}
  		}
  		this.setLatLng(latlng);

  		if (this._map) {
  			// update the overlay (content, layout, etc...)
  			this.update();
  		}

  		return true;
  	},

  	_updateContent: function () {
  		if (!this._content) { return; }

  		var node = this._contentNode;
  		var content = (typeof this._content === 'function') ? this._content(this._source || this) : this._content;

  		if (typeof content === 'string') {
  			node.innerHTML = content;
  		} else {
  			while (node.hasChildNodes()) {
  				node.removeChild(node.firstChild);
  			}
  			node.appendChild(content);
  		}

  		// @namespace DivOverlay
  		// @section DivOverlay events
  		// @event contentupdate: Event
  		// Fired when the content of the overlay is updated
  		this.fire('contentupdate');
  	},

  	_updatePosition: function () {
  		if (!this._map) { return; }

  		var pos = this._map.latLngToLayerPoint(this._latlng),
  		    offset = toPoint(this.options.offset),
  		    anchor = this._getAnchor();

  		if (this._zoomAnimated) {
  			setPosition(this._container, pos.add(anchor));
  		} else {
  			offset = offset.add(pos).add(anchor);
  		}

  		var bottom = this._containerBottom = -offset.y,
  		    left = this._containerLeft = -Math.round(this._containerWidth / 2) + offset.x;

  		// bottom position the overlay in case the height of the overlay changes (images loading etc)
  		this._container.style.bottom = bottom + 'px';
  		this._container.style.left = left + 'px';
  	},

  	_getAnchor: function () {
  		return [0, 0];
  	}

  });

  Map.include({
  	_initOverlay: function (OverlayClass, content, latlng, options) {
  		var overlay = content;
  		if (!(overlay instanceof OverlayClass)) {
  			overlay = new OverlayClass(options).setContent(content);
  		}
  		if (latlng) {
  			overlay.setLatLng(latlng);
  		}
  		return overlay;
  	}
  });


  Layer.include({
  	_initOverlay: function (OverlayClass, old, content, options) {
  		var overlay = content;
  		if (overlay instanceof OverlayClass) {
  			setOptions(overlay, options);
  			overlay._source = this;
  		} else {
  			overlay = (old && !options) ? old : new OverlayClass(options, this);
  			overlay.setContent(content);
  		}
  		return overlay;
  	}
  });

  /*
   * @class Popup
   * @inherits DivOverlay
   * @aka L.Popup
   * Used to open popups in certain places of the map. Use [Map.openPopup](#map-openpopup) to
   * open popups while making sure that only one popup is open at one time
   * (recommended for usability), or use [Map.addLayer](#map-addlayer) to open as many as you want.
   *
   * @example
   *
   * If you want to just bind a popup to marker click and then open it, it's really easy:
   *
   * ```js
   * marker.bindPopup(popupContent).openPopup();
   * ```
   * Path overlays like polylines also have a `bindPopup` method.
   *
   * A popup can be also standalone:
   *
   * ```js
   * var popup = L.popup()
   * 	.setLatLng(latlng)
   * 	.setContent('<p>Hello world!<br />This is a nice popup.</p>')
   * 	.openOn(map);
   * ```
   * or
   * ```js
   * var popup = L.popup(latlng, {content: '<p>Hello world!<br />This is a nice popup.</p>')
   * 	.openOn(map);
   * ```
   */


  // @namespace Popup
  var Popup = DivOverlay.extend({

  	// @section
  	// @aka Popup options
  	options: {
  		// @option pane: String = 'popupPane'
  		// `Map pane` where the popup will be added.
  		pane: 'popupPane',

  		// @option offset: Point = Point(0, 7)
  		// The offset of the popup position.
  		offset: [0, 7],

  		// @option maxWidth: Number = 300
  		// Max width of the popup, in pixels.
  		maxWidth: 300,

  		// @option minWidth: Number = 50
  		// Min width of the popup, in pixels.
  		minWidth: 50,

  		// @option maxHeight: Number = null
  		// If set, creates a scrollable container of the given height
  		// inside a popup if its content exceeds it.
  		// The scrollable container can be styled using the
  		// `leaflet-popup-scrolled` CSS class selector.
  		maxHeight: null,

  		// @option autoPan: Boolean = true
  		// Set it to `false` if you don't want the map to do panning animation
  		// to fit the opened popup.
  		autoPan: true,

  		// @option autoPanPaddingTopLeft: Point = null
  		// The margin between the popup and the top left corner of the map
  		// view after autopanning was performed.
  		autoPanPaddingTopLeft: null,

  		// @option autoPanPaddingBottomRight: Point = null
  		// The margin between the popup and the bottom right corner of the map
  		// view after autopanning was performed.
  		autoPanPaddingBottomRight: null,

  		// @option autoPanPadding: Point = Point(5, 5)
  		// Equivalent of setting both top left and bottom right autopan padding to the same value.
  		autoPanPadding: [5, 5],

  		// @option keepInView: Boolean = false
  		// Set it to `true` if you want to prevent users from panning the popup
  		// off of the screen while it is open.
  		keepInView: false,

  		// @option closeButton: Boolean = true
  		// Controls the presence of a close button in the popup.
  		closeButton: true,

  		// @option autoClose: Boolean = true
  		// Set it to `false` if you want to override the default behavior of
  		// the popup closing when another popup is opened.
  		autoClose: true,

  		// @option closeOnEscapeKey: Boolean = true
  		// Set it to `false` if you want to override the default behavior of
  		// the ESC key for closing of the popup.
  		closeOnEscapeKey: true,

  		// @option closeOnClick: Boolean = *
  		// Set it if you want to override the default behavior of the popup closing when user clicks
  		// on the map. Defaults to the map's [`closePopupOnClick`](#map-closepopuponclick) option.

  		// @option className: String = ''
  		// A custom CSS class name to assign to the popup.
  		className: ''
  	},

  	// @namespace Popup
  	// @method openOn(map: Map): this
  	// Alternative to `map.openPopup(popup)`.
  	// Adds the popup to the map and closes the previous one.
  	openOn: function (map) {
  		map = arguments.length ? map : this._source._map; // experimental, not the part of public api

  		if (!map.hasLayer(this) && map._popup && map._popup.options.autoClose) {
  			map.removeLayer(map._popup);
  		}
  		map._popup = this;

  		return DivOverlay.prototype.openOn.call(this, map);
  	},

  	onAdd: function (map) {
  		DivOverlay.prototype.onAdd.call(this, map);

  		// @namespace Map
  		// @section Popup events
  		// @event popupopen: PopupEvent
  		// Fired when a popup is opened in the map
  		map.fire('popupopen', {popup: this});

  		if (this._source) {
  			// @namespace Layer
  			// @section Popup events
  			// @event popupopen: PopupEvent
  			// Fired when a popup bound to this layer is opened
  			this._source.fire('popupopen', {popup: this}, true);
  			// For non-path layers, we toggle the popup when clicking
  			// again the layer, so prevent the map to reopen it.
  			if (!(this._source instanceof Path)) {
  				this._source.on('preclick', stopPropagation);
  			}
  		}
  	},

  	onRemove: function (map) {
  		DivOverlay.prototype.onRemove.call(this, map);

  		// @namespace Map
  		// @section Popup events
  		// @event popupclose: PopupEvent
  		// Fired when a popup in the map is closed
  		map.fire('popupclose', {popup: this});

  		if (this._source) {
  			// @namespace Layer
  			// @section Popup events
  			// @event popupclose: PopupEvent
  			// Fired when a popup bound to this layer is closed
  			this._source.fire('popupclose', {popup: this}, true);
  			if (!(this._source instanceof Path)) {
  				this._source.off('preclick', stopPropagation);
  			}
  		}
  	},

  	getEvents: function () {
  		var events = DivOverlay.prototype.getEvents.call(this);

  		if (this.options.closeOnClick !== undefined ? this.options.closeOnClick : this._map.options.closePopupOnClick) {
  			events.preclick = this.close;
  		}

  		if (this.options.keepInView) {
  			events.moveend = this._adjustPan;
  		}

  		return events;
  	},

  	_initLayout: function () {
  		var prefix = 'leaflet-popup',
  		    container = this._container = create$1('div',
  			prefix + ' ' + (this.options.className || '') +
  			' leaflet-zoom-animated');

  		var wrapper = this._wrapper = create$1('div', prefix + '-content-wrapper', container);
  		this._contentNode = create$1('div', prefix + '-content', wrapper);

  		disableClickPropagation(container);
  		disableScrollPropagation(this._contentNode);
  		on(container, 'contextmenu', stopPropagation);

  		this._tipContainer = create$1('div', prefix + '-tip-container', container);
  		this._tip = create$1('div', prefix + '-tip', this._tipContainer);

  		if (this.options.closeButton) {
  			var closeButton = this._closeButton = create$1('a', prefix + '-close-button', container);
  			closeButton.setAttribute('role', 'button'); // overrides the implicit role=link of <a> elements #7399
  			closeButton.setAttribute('aria-label', 'Close popup');
  			closeButton.href = '#close';
  			closeButton.innerHTML = '<span aria-hidden="true">&#215;</span>';

  			on(closeButton, 'click', function (ev) {
  				preventDefault(ev);
  				this.close();
  			}, this);
  		}
  	},

  	_updateLayout: function () {
  		var container = this._contentNode,
  		    style = container.style;

  		style.width = '';
  		style.whiteSpace = 'nowrap';

  		var width = container.offsetWidth;
  		width = Math.min(width, this.options.maxWidth);
  		width = Math.max(width, this.options.minWidth);

  		style.width = (width + 1) + 'px';
  		style.whiteSpace = '';

  		style.height = '';

  		var height = container.offsetHeight,
  		    maxHeight = this.options.maxHeight,
  		    scrolledClass = 'leaflet-popup-scrolled';

  		if (maxHeight && height > maxHeight) {
  			style.height = maxHeight + 'px';
  			addClass(container, scrolledClass);
  		} else {
  			removeClass(container, scrolledClass);
  		}

  		this._containerWidth = this._container.offsetWidth;
  	},

  	_animateZoom: function (e) {
  		var pos = this._map._latLngToNewLayerPoint(this._latlng, e.zoom, e.center),
  		    anchor = this._getAnchor();
  		setPosition(this._container, pos.add(anchor));
  	},

  	_adjustPan: function () {
  		if (!this.options.autoPan) { return; }
  		if (this._map._panAnim) { this._map._panAnim.stop(); }

  		// We can endlessly recurse if keepInView is set and the view resets.
  		// Let's guard against that by exiting early if we're responding to our own autopan.
  		if (this._autopanning) {
  			this._autopanning = false;
  			return;
  		}

  		var map = this._map,
  		    marginBottom = parseInt(getStyle(this._container, 'marginBottom'), 10) || 0,
  		    containerHeight = this._container.offsetHeight + marginBottom,
  		    containerWidth = this._containerWidth,
  		    layerPos = new Point(this._containerLeft, -containerHeight - this._containerBottom);

  		layerPos._add(getPosition(this._container));

  		var containerPos = map.layerPointToContainerPoint(layerPos),
  		    padding = toPoint(this.options.autoPanPadding),
  		    paddingTL = toPoint(this.options.autoPanPaddingTopLeft || padding),
  		    paddingBR = toPoint(this.options.autoPanPaddingBottomRight || padding),
  		    size = map.getSize(),
  		    dx = 0,
  		    dy = 0;

  		if (containerPos.x + containerWidth + paddingBR.x > size.x) { // right
  			dx = containerPos.x + containerWidth - size.x + paddingBR.x;
  		}
  		if (containerPos.x - dx - paddingTL.x < 0) { // left
  			dx = containerPos.x - paddingTL.x;
  		}
  		if (containerPos.y + containerHeight + paddingBR.y > size.y) { // bottom
  			dy = containerPos.y + containerHeight - size.y + paddingBR.y;
  		}
  		if (containerPos.y - dy - paddingTL.y < 0) { // top
  			dy = containerPos.y - paddingTL.y;
  		}

  		// @namespace Map
  		// @section Popup events
  		// @event autopanstart: Event
  		// Fired when the map starts autopanning when opening a popup.
  		if (dx || dy) {
  			// Track that we're autopanning, as this function will be re-ran on moveend
  			if (this.options.keepInView) {
  				this._autopanning = true;
  			}

  			map
  			    .fire('autopanstart')
  			    .panBy([dx, dy]);
  		}
  	},

  	_getAnchor: function () {
  		// Where should we anchor the popup on the source layer?
  		return toPoint(this._source && this._source._getPopupAnchor ? this._source._getPopupAnchor() : [0, 0]);
  	}

  });

  // @namespace Popup
  // @factory L.popup(options?: Popup options, source?: Layer)
  // Instantiates a `Popup` object given an optional `options` object that describes its appearance and location and an optional `source` object that is used to tag the popup with a reference to the Layer to which it refers.
  // @alternative
  // @factory L.popup(latlng: LatLng, options?: Popup options)
  // Instantiates a `Popup` object given `latlng` where the popup will open and an optional `options` object that describes its appearance and location.
  var popup = function (options, source) {
  	return new Popup(options, source);
  };


  /* @namespace Map
   * @section Interaction Options
   * @option closePopupOnClick: Boolean = true
   * Set it to `false` if you don't want popups to close when user clicks the map.
   */
  Map.mergeOptions({
  	closePopupOnClick: true
  });


  // @namespace Map
  // @section Methods for Layers and Controls
  Map.include({
  	// @method openPopup(popup: Popup): this
  	// Opens the specified popup while closing the previously opened (to make sure only one is opened at one time for usability).
  	// @alternative
  	// @method openPopup(content: String|HTMLElement, latlng: LatLng, options?: Popup options): this
  	// Creates a popup with the specified content and options and opens it in the given point on a map.
  	openPopup: function (popup, latlng, options) {
  		this._initOverlay(Popup, popup, latlng, options)
  		  .openOn(this);

  		return this;
  	},

  	// @method closePopup(popup?: Popup): this
  	// Closes the popup previously opened with [openPopup](#map-openpopup) (or the given one).
  	closePopup: function (popup) {
  		popup = arguments.length ? popup : this._popup;
  		if (popup) {
  			popup.close();
  		}
  		return this;
  	}
  });

  /*
   * @namespace Layer
   * @section Popup methods example
   *
   * All layers share a set of methods convenient for binding popups to it.
   *
   * ```js
   * var layer = L.Polygon(latlngs).bindPopup('Hi There!').addTo(map);
   * layer.openPopup();
   * layer.closePopup();
   * ```
   *
   * Popups will also be automatically opened when the layer is clicked on and closed when the layer is removed from the map or another popup is opened.
   */

  // @section Popup methods
  Layer.include({

  	// @method bindPopup(content: String|HTMLElement|Function|Popup, options?: Popup options): this
  	// Binds a popup to the layer with the passed `content` and sets up the
  	// necessary event listeners. If a `Function` is passed it will receive
  	// the layer as the first argument and should return a `String` or `HTMLElement`.
  	bindPopup: function (content, options) {
  		this._popup = this._initOverlay(Popup, this._popup, content, options);
  		if (!this._popupHandlersAdded) {
  			this.on({
  				click: this._openPopup,
  				keypress: this._onKeyPress,
  				remove: this.closePopup,
  				move: this._movePopup
  			});
  			this._popupHandlersAdded = true;
  		}

  		return this;
  	},

  	// @method unbindPopup(): this
  	// Removes the popup previously bound with `bindPopup`.
  	unbindPopup: function () {
  		if (this._popup) {
  			this.off({
  				click: this._openPopup,
  				keypress: this._onKeyPress,
  				remove: this.closePopup,
  				move: this._movePopup
  			});
  			this._popupHandlersAdded = false;
  			this._popup = null;
  		}
  		return this;
  	},

  	// @method openPopup(latlng?: LatLng): this
  	// Opens the bound popup at the specified `latlng` or at the default popup anchor if no `latlng` is passed.
  	openPopup: function (latlng) {
  		if (this._popup) {
  			if (!(this instanceof FeatureGroup)) {
  				this._popup._source = this;
  			}
  			if (this._popup._prepareOpen(latlng || this._latlng)) {
  				// open the popup on the map
  				this._popup.openOn(this._map);
  			}
  		}
  		return this;
  	},

  	// @method closePopup(): this
  	// Closes the popup bound to this layer if it is open.
  	closePopup: function () {
  		if (this._popup) {
  			this._popup.close();
  		}
  		return this;
  	},

  	// @method togglePopup(): this
  	// Opens or closes the popup bound to this layer depending on its current state.
  	togglePopup: function () {
  		if (this._popup) {
  			this._popup.toggle(this);
  		}
  		return this;
  	},

  	// @method isPopupOpen(): boolean
  	// Returns `true` if the popup bound to this layer is currently open.
  	isPopupOpen: function () {
  		return (this._popup ? this._popup.isOpen() : false);
  	},

  	// @method setPopupContent(content: String|HTMLElement|Popup): this
  	// Sets the content of the popup bound to this layer.
  	setPopupContent: function (content) {
  		if (this._popup) {
  			this._popup.setContent(content);
  		}
  		return this;
  	},

  	// @method getPopup(): Popup
  	// Returns the popup bound to this layer.
  	getPopup: function () {
  		return this._popup;
  	},

  	_openPopup: function (e) {
  		if (!this._popup || !this._map) {
  			return;
  		}
  		// prevent map click
  		stop(e);

  		var target = e.layer || e.target;
  		if (this._popup._source === target && !(target instanceof Path)) {
  			// treat it like a marker and figure out
  			// if we should toggle it open/closed
  			if (this._map.hasLayer(this._popup)) {
  				this.closePopup();
  			} else {
  				this.openPopup(e.latlng);
  			}
  			return;
  		}
  		this._popup._source = target;
  		this.openPopup(e.latlng);
  	},

  	_movePopup: function (e) {
  		this._popup.setLatLng(e.latlng);
  	},

  	_onKeyPress: function (e) {
  		if (e.originalEvent.keyCode === 13) {
  			this._openPopup(e);
  		}
  	}
  });

  /*
   * @class Tooltip
   * @inherits DivOverlay
   * @aka L.Tooltip
   * Used to display small texts on top of map layers.
   *
   * @example
   * If you want to just bind a tooltip to marker:
   *
   * ```js
   * marker.bindTooltip("my tooltip text").openTooltip();
   * ```
   * Path overlays like polylines also have a `bindTooltip` method.
   *
   * A tooltip can be also standalone:
   *
   * ```js
   * var tooltip = L.tooltip()
   * 	.setLatLng(latlng)
   * 	.setContent('Hello world!<br />This is a nice tooltip.')
   * 	.addTo(map);
   * ```
   * or
   * ```js
   * var tooltip = L.tooltip(latlng, {content: 'Hello world!<br />This is a nice tooltip.'})
   * 	.addTo(map);
   * ```
   *
   *
   * Note about tooltip offset. Leaflet takes two options in consideration
   * for computing tooltip offsetting:
   * - the `offset` Tooltip option: it defaults to [0, 0], and it's specific to one tooltip.
   *   Add a positive x offset to move the tooltip to the right, and a positive y offset to
   *   move it to the bottom. Negatives will move to the left and top.
   * - the `tooltipAnchor` Icon option: this will only be considered for Marker. You
   *   should adapt this value if you use a custom icon.
   */


  // @namespace Tooltip
  var Tooltip = DivOverlay.extend({

  	// @section
  	// @aka Tooltip options
  	options: {
  		// @option pane: String = 'tooltipPane'
  		// `Map pane` where the tooltip will be added.
  		pane: 'tooltipPane',

  		// @option offset: Point = Point(0, 0)
  		// Optional offset of the tooltip position.
  		offset: [0, 0],

  		// @option direction: String = 'auto'
  		// Direction where to open the tooltip. Possible values are: `right`, `left`,
  		// `top`, `bottom`, `center`, `auto`.
  		// `auto` will dynamically switch between `right` and `left` according to the tooltip
  		// position on the map.
  		direction: 'auto',

  		// @option permanent: Boolean = false
  		// Whether to open the tooltip permanently or only on mouseover.
  		permanent: false,

  		// @option sticky: Boolean = false
  		// If true, the tooltip will follow the mouse instead of being fixed at the feature center.
  		sticky: false,

  		// @option opacity: Number = 0.9
  		// Tooltip container opacity.
  		opacity: 0.9
  	},

  	onAdd: function (map) {
  		DivOverlay.prototype.onAdd.call(this, map);
  		this.setOpacity(this.options.opacity);

  		// @namespace Map
  		// @section Tooltip events
  		// @event tooltipopen: TooltipEvent
  		// Fired when a tooltip is opened in the map.
  		map.fire('tooltipopen', {tooltip: this});

  		if (this._source) {
  			this.addEventParent(this._source);

  			// @namespace Layer
  			// @section Tooltip events
  			// @event tooltipopen: TooltipEvent
  			// Fired when a tooltip bound to this layer is opened.
  			this._source.fire('tooltipopen', {tooltip: this}, true);
  		}
  	},

  	onRemove: function (map) {
  		DivOverlay.prototype.onRemove.call(this, map);

  		// @namespace Map
  		// @section Tooltip events
  		// @event tooltipclose: TooltipEvent
  		// Fired when a tooltip in the map is closed.
  		map.fire('tooltipclose', {tooltip: this});

  		if (this._source) {
  			this.removeEventParent(this._source);

  			// @namespace Layer
  			// @section Tooltip events
  			// @event tooltipclose: TooltipEvent
  			// Fired when a tooltip bound to this layer is closed.
  			this._source.fire('tooltipclose', {tooltip: this}, true);
  		}
  	},

  	getEvents: function () {
  		var events = DivOverlay.prototype.getEvents.call(this);

  		if (!this.options.permanent) {
  			events.preclick = this.close;
  		}

  		return events;
  	},

  	_initLayout: function () {
  		var prefix = 'leaflet-tooltip',
  		    className = prefix + ' ' + (this.options.className || '') + ' leaflet-zoom-' + (this._zoomAnimated ? 'animated' : 'hide');

  		this._contentNode = this._container = create$1('div', className);

  		this._container.setAttribute('role', 'tooltip');
  		this._container.setAttribute('id', 'leaflet-tooltip-' + stamp(this));
  	},

  	_updateLayout: function () {},

  	_adjustPan: function () {},

  	_setPosition: function (pos) {
  		var subX, subY,
  		    map = this._map,
  		    container = this._container,
  		    centerPoint = map.latLngToContainerPoint(map.getCenter()),
  		    tooltipPoint = map.layerPointToContainerPoint(pos),
  		    direction = this.options.direction,
  		    tooltipWidth = container.offsetWidth,
  		    tooltipHeight = container.offsetHeight,
  		    offset = toPoint(this.options.offset),
  		    anchor = this._getAnchor();

  		if (direction === 'top') {
  			subX = tooltipWidth / 2;
  			subY = tooltipHeight;
  		} else if (direction === 'bottom') {
  			subX = tooltipWidth / 2;
  			subY = 0;
  		} else if (direction === 'center') {
  			subX = tooltipWidth / 2;
  			subY = tooltipHeight / 2;
  		} else if (direction === 'right') {
  			subX = 0;
  			subY = tooltipHeight / 2;
  		} else if (direction === 'left') {
  			subX = tooltipWidth;
  			subY = tooltipHeight / 2;
  		} else if (tooltipPoint.x < centerPoint.x) {
  			direction = 'right';
  			subX = 0;
  			subY = tooltipHeight / 2;
  		} else {
  			direction = 'left';
  			subX = tooltipWidth + (offset.x + anchor.x) * 2;
  			subY = tooltipHeight / 2;
  		}

  		pos = pos.subtract(toPoint(subX, subY, true)).add(offset).add(anchor);

  		removeClass(container, 'leaflet-tooltip-right');
  		removeClass(container, 'leaflet-tooltip-left');
  		removeClass(container, 'leaflet-tooltip-top');
  		removeClass(container, 'leaflet-tooltip-bottom');
  		addClass(container, 'leaflet-tooltip-' + direction);
  		setPosition(container, pos);
  	},

  	_updatePosition: function () {
  		var pos = this._map.latLngToLayerPoint(this._latlng);
  		this._setPosition(pos);
  	},

  	setOpacity: function (opacity) {
  		this.options.opacity = opacity;

  		if (this._container) {
  			setOpacity(this._container, opacity);
  		}
  	},

  	_animateZoom: function (e) {
  		var pos = this._map._latLngToNewLayerPoint(this._latlng, e.zoom, e.center);
  		this._setPosition(pos);
  	},

  	_getAnchor: function () {
  		// Where should we anchor the tooltip on the source layer?
  		return toPoint(this._source && this._source._getTooltipAnchor && !this.options.sticky ? this._source._getTooltipAnchor() : [0, 0]);
  	}

  });

  // @namespace Tooltip
  // @factory L.tooltip(options?: Tooltip options, source?: Layer)
  // Instantiates a `Tooltip` object given an optional `options` object that describes its appearance and location and an optional `source` object that is used to tag the tooltip with a reference to the Layer to which it refers.
  // @alternative
  // @factory L.tooltip(latlng: LatLng, options?: Tooltip options)
  // Instantiates a `Tooltip` object given `latlng` where the tooltip will open and an optional `options` object that describes its appearance and location.
  var tooltip = function (options, source) {
  	return new Tooltip(options, source);
  };

  // @namespace Map
  // @section Methods for Layers and Controls
  Map.include({

  	// @method openTooltip(tooltip: Tooltip): this
  	// Opens the specified tooltip.
  	// @alternative
  	// @method openTooltip(content: String|HTMLElement, latlng: LatLng, options?: Tooltip options): this
  	// Creates a tooltip with the specified content and options and open it.
  	openTooltip: function (tooltip, latlng, options) {
  		this._initOverlay(Tooltip, tooltip, latlng, options)
  		  .openOn(this);

  		return this;
  	},

  	// @method closeTooltip(tooltip: Tooltip): this
  	// Closes the tooltip given as parameter.
  	closeTooltip: function (tooltip) {
  		tooltip.close();
  		return this;
  	}

  });

  /*
   * @namespace Layer
   * @section Tooltip methods example
   *
   * All layers share a set of methods convenient for binding tooltips to it.
   *
   * ```js
   * var layer = L.Polygon(latlngs).bindTooltip('Hi There!').addTo(map);
   * layer.openTooltip();
   * layer.closeTooltip();
   * ```
   */

  // @section Tooltip methods
  Layer.include({

  	// @method bindTooltip(content: String|HTMLElement|Function|Tooltip, options?: Tooltip options): this
  	// Binds a tooltip to the layer with the passed `content` and sets up the
  	// necessary event listeners. If a `Function` is passed it will receive
  	// the layer as the first argument and should return a `String` or `HTMLElement`.
  	bindTooltip: function (content, options) {

  		if (this._tooltip && this.isTooltipOpen()) {
  			this.unbindTooltip();
  		}

  		this._tooltip = this._initOverlay(Tooltip, this._tooltip, content, options);
  		this._initTooltipInteractions();

  		if (this._tooltip.options.permanent && this._map && this._map.hasLayer(this)) {
  			this.openTooltip();
  		}

  		return this;
  	},

  	// @method unbindTooltip(): this
  	// Removes the tooltip previously bound with `bindTooltip`.
  	unbindTooltip: function () {
  		if (this._tooltip) {
  			this._initTooltipInteractions(true);
  			this.closeTooltip();
  			this._tooltip = null;
  		}
  		return this;
  	},

  	_initTooltipInteractions: function (remove) {
  		if (!remove && this._tooltipHandlersAdded) { return; }
  		var onOff = remove ? 'off' : 'on',
  		    events = {
  			remove: this.closeTooltip,
  			move: this._moveTooltip
  		    };
  		if (!this._tooltip.options.permanent) {
  			events.mouseover = this._openTooltip;
  			events.mouseout = this.closeTooltip;
  			events.click = this._openTooltip;
  			if (this._map) {
  				this._addFocusListeners();
  			} else {
  				events.add = this._addFocusListeners;
  			}
  		} else {
  			events.add = this._openTooltip;
  		}
  		if (this._tooltip.options.sticky) {
  			events.mousemove = this._moveTooltip;
  		}
  		this[onOff](events);
  		this._tooltipHandlersAdded = !remove;
  	},

  	// @method openTooltip(latlng?: LatLng): this
  	// Opens the bound tooltip at the specified `latlng` or at the default tooltip anchor if no `latlng` is passed.
  	openTooltip: function (latlng) {
  		if (this._tooltip) {
  			if (!(this instanceof FeatureGroup)) {
  				this._tooltip._source = this;
  			}
  			if (this._tooltip._prepareOpen(latlng)) {
  				// open the tooltip on the map
  				this._tooltip.openOn(this._map);

  				if (this.getElement) {
  					this._setAriaDescribedByOnLayer(this);
  				} else if (this.eachLayer) {
  					this.eachLayer(this._setAriaDescribedByOnLayer, this);
  				}
  			}
  		}
  		return this;
  	},

  	// @method closeTooltip(): this
  	// Closes the tooltip bound to this layer if it is open.
  	closeTooltip: function () {
  		if (this._tooltip) {
  			return this._tooltip.close();
  		}
  	},

  	// @method toggleTooltip(): this
  	// Opens or closes the tooltip bound to this layer depending on its current state.
  	toggleTooltip: function () {
  		if (this._tooltip) {
  			this._tooltip.toggle(this);
  		}
  		return this;
  	},

  	// @method isTooltipOpen(): boolean
  	// Returns `true` if the tooltip bound to this layer is currently open.
  	isTooltipOpen: function () {
  		return this._tooltip.isOpen();
  	},

  	// @method setTooltipContent(content: String|HTMLElement|Tooltip): this
  	// Sets the content of the tooltip bound to this layer.
  	setTooltipContent: function (content) {
  		if (this._tooltip) {
  			this._tooltip.setContent(content);
  		}
  		return this;
  	},

  	// @method getTooltip(): Tooltip
  	// Returns the tooltip bound to this layer.
  	getTooltip: function () {
  		return this._tooltip;
  	},

  	_addFocusListeners: function () {
  		if (this.getElement) {
  			this._addFocusListenersOnLayer(this);
  		} else if (this.eachLayer) {
  			this.eachLayer(this._addFocusListenersOnLayer, this);
  		}
  	},

  	_addFocusListenersOnLayer: function (layer) {
  		var el = typeof layer.getElement === 'function' && layer.getElement();
  		if (el) {
  			on(el, 'focus', function () {
  				this._tooltip._source = layer;
  				this.openTooltip();
  			}, this);
  			on(el, 'blur', this.closeTooltip, this);
  		}
  	},

  	_setAriaDescribedByOnLayer: function (layer) {
  		var el = typeof layer.getElement === 'function' && layer.getElement();
  		if (el) {
  			el.setAttribute('aria-describedby', this._tooltip._container.id);
  		}
  	},


  	_openTooltip: function (e) {
  		if (!this._tooltip || !this._map) {
  			return;
  		}

  		// If the map is moving, we will show the tooltip after it's done.
  		if (this._map.dragging && this._map.dragging.moving() && !this._openOnceFlag) {
  			this._openOnceFlag = true;
  			var that = this;
  			this._map.once('moveend', function () {
  				that._openOnceFlag = false;
  				that._openTooltip(e);
  			});
  			return;
  		}

  		this._tooltip._source = e.layer || e.target;

  		this.openTooltip(this._tooltip.options.sticky ? e.latlng : undefined);
  	},

  	_moveTooltip: function (e) {
  		var latlng = e.latlng, containerPoint, layerPoint;
  		if (this._tooltip.options.sticky && e.originalEvent) {
  			containerPoint = this._map.mouseEventToContainerPoint(e.originalEvent);
  			layerPoint = this._map.containerPointToLayerPoint(containerPoint);
  			latlng = this._map.layerPointToLatLng(layerPoint);
  		}
  		this._tooltip.setLatLng(latlng);
  	}
  });

  /*
   * @class DivIcon
   * @aka L.DivIcon
   * @inherits Icon
   *
   * Represents a lightweight icon for markers that uses a simple `<div>`
   * element instead of an image. Inherits from `Icon` but ignores the `iconUrl` and shadow options.
   *
   * @example
   * ```js
   * var myIcon = L.divIcon({className: 'my-div-icon'});
   * // you can set .my-div-icon styles in CSS
   *
   * L.marker([50.505, 30.57], {icon: myIcon}).addTo(map);
   * ```
   *
   * By default, it has a 'leaflet-div-icon' CSS class and is styled as a little white square with a shadow.
   */

  var DivIcon = Icon.extend({
  	options: {
  		// @section
  		// @aka DivIcon options
  		iconSize: [12, 12], // also can be set through CSS

  		// iconAnchor: (Point),
  		// popupAnchor: (Point),

  		// @option html: String|HTMLElement = ''
  		// Custom HTML code to put inside the div element, empty by default. Alternatively,
  		// an instance of `HTMLElement`.
  		html: false,

  		// @option bgPos: Point = [0, 0]
  		// Optional relative position of the background, in pixels
  		bgPos: null,

  		className: 'leaflet-div-icon'
  	},

  	createIcon: function (oldIcon) {
  		var div = (oldIcon && oldIcon.tagName === 'DIV') ? oldIcon : document.createElement('div'),
  		    options = this.options;

  		if (options.html instanceof Element) {
  			empty(div);
  			div.appendChild(options.html);
  		} else {
  			div.innerHTML = options.html !== false ? options.html : '';
  		}

  		if (options.bgPos) {
  			var bgPos = toPoint(options.bgPos);
  			div.style.backgroundPosition = (-bgPos.x) + 'px ' + (-bgPos.y) + 'px';
  		}
  		this._setIconStyles(div, 'icon');

  		return div;
  	},

  	createShadow: function () {
  		return null;
  	}
  });

  // @factory L.divIcon(options: DivIcon options)
  // Creates a `DivIcon` instance with the given options.
  function divIcon(options) {
  	return new DivIcon(options);
  }

  Icon.Default = IconDefault;

  /*
   * @class GridLayer
   * @inherits Layer
   * @aka L.GridLayer
   *
   * Generic class for handling a tiled grid of HTML elements. This is the base class for all tile layers and replaces `TileLayer.Canvas`.
   * GridLayer can be extended to create a tiled grid of HTML elements like `<canvas>`, `<img>` or `<div>`. GridLayer will handle creating and animating these DOM elements for you.
   *
   *
   * @section Synchronous usage
   * @example
   *
   * To create a custom layer, extend GridLayer and implement the `createTile()` method, which will be passed a `Point` object with the `x`, `y`, and `z` (zoom level) coordinates to draw your tile.
   *
   * ```js
   * var CanvasLayer = L.GridLayer.extend({
   *     createTile: function(coords){
   *         // create a <canvas> element for drawing
   *         var tile = L.DomUtil.create('canvas', 'leaflet-tile');
   *
   *         // setup tile width and height according to the options
   *         var size = this.getTileSize();
   *         tile.width = size.x;
   *         tile.height = size.y;
   *
   *         // get a canvas context and draw something on it using coords.x, coords.y and coords.z
   *         var ctx = tile.getContext('2d');
   *
   *         // return the tile so it can be rendered on screen
   *         return tile;
   *     }
   * });
   * ```
   *
   * @section Asynchronous usage
   * @example
   *
   * Tile creation can also be asynchronous, this is useful when using a third-party drawing library. Once the tile is finished drawing it can be passed to the `done()` callback.
   *
   * ```js
   * var CanvasLayer = L.GridLayer.extend({
   *     createTile: function(coords, done){
   *         var error;
   *
   *         // create a <canvas> element for drawing
   *         var tile = L.DomUtil.create('canvas', 'leaflet-tile');
   *
   *         // setup tile width and height according to the options
   *         var size = this.getTileSize();
   *         tile.width = size.x;
   *         tile.height = size.y;
   *
   *         // draw something asynchronously and pass the tile to the done() callback
   *         setTimeout(function() {
   *             done(error, tile);
   *         }, 1000);
   *
   *         return tile;
   *     }
   * });
   * ```
   *
   * @section
   */


  var GridLayer = Layer.extend({

  	// @section
  	// @aka GridLayer options
  	options: {
  		// @option tileSize: Number|Point = 256
  		// Width and height of tiles in the grid. Use a number if width and height are equal, or `L.point(width, height)` otherwise.
  		tileSize: 256,

  		// @option opacity: Number = 1.0
  		// Opacity of the tiles. Can be used in the `createTile()` function.
  		opacity: 1,

  		// @option updateWhenIdle: Boolean = (depends)
  		// Load new tiles only when panning ends.
  		// `true` by default on mobile browsers, in order to avoid too many requests and keep smooth navigation.
  		// `false` otherwise in order to display new tiles _during_ panning, since it is easy to pan outside the
  		// [`keepBuffer`](#gridlayer-keepbuffer) option in desktop browsers.
  		updateWhenIdle: Browser.mobile,

  		// @option updateWhenZooming: Boolean = true
  		// By default, a smooth zoom animation (during a [touch zoom](#map-touchzoom) or a [`flyTo()`](#map-flyto)) will update grid layers every integer zoom level. Setting this option to `false` will update the grid layer only when the smooth animation ends.
  		updateWhenZooming: true,

  		// @option updateInterval: Number = 200
  		// Tiles will not update more than once every `updateInterval` milliseconds when panning.
  		updateInterval: 200,

  		// @option zIndex: Number = 1
  		// The explicit zIndex of the tile layer.
  		zIndex: 1,

  		// @option bounds: LatLngBounds = undefined
  		// If set, tiles will only be loaded inside the set `LatLngBounds`.
  		bounds: null,

  		// @option minZoom: Number = 0
  		// The minimum zoom level down to which this layer will be displayed (inclusive).
  		minZoom: 0,

  		// @option maxZoom: Number = undefined
  		// The maximum zoom level up to which this layer will be displayed (inclusive).
  		maxZoom: undefined,

  		// @option maxNativeZoom: Number = undefined
  		// Maximum zoom number the tile source has available. If it is specified,
  		// the tiles on all zoom levels higher than `maxNativeZoom` will be loaded
  		// from `maxNativeZoom` level and auto-scaled.
  		maxNativeZoom: undefined,

  		// @option minNativeZoom: Number = undefined
  		// Minimum zoom number the tile source has available. If it is specified,
  		// the tiles on all zoom levels lower than `minNativeZoom` will be loaded
  		// from `minNativeZoom` level and auto-scaled.
  		minNativeZoom: undefined,

  		// @option noWrap: Boolean = false
  		// Whether the layer is wrapped around the antimeridian. If `true`, the
  		// GridLayer will only be displayed once at low zoom levels. Has no
  		// effect when the [map CRS](#map-crs) doesn't wrap around. Can be used
  		// in combination with [`bounds`](#gridlayer-bounds) to prevent requesting
  		// tiles outside the CRS limits.
  		noWrap: false,

  		// @option pane: String = 'tilePane'
  		// `Map pane` where the grid layer will be added.
  		pane: 'tilePane',

  		// @option className: String = ''
  		// A custom class name to assign to the tile layer. Empty by default.
  		className: '',

  		// @option keepBuffer: Number = 2
  		// When panning the map, keep this many rows and columns of tiles before unloading them.
  		keepBuffer: 2
  	},

  	initialize: function (options) {
  		setOptions(this, options);
  	},

  	onAdd: function () {
  		this._initContainer();

  		this._levels = {};
  		this._tiles = {};

  		this._resetView(); // implicit _update() call
  	},

  	beforeAdd: function (map) {
  		map._addZoomLimit(this);
  	},

  	onRemove: function (map) {
  		this._removeAllTiles();
  		remove(this._container);
  		map._removeZoomLimit(this);
  		this._container = null;
  		this._tileZoom = undefined;
  	},

  	// @method bringToFront: this
  	// Brings the tile layer to the top of all tile layers.
  	bringToFront: function () {
  		if (this._map) {
  			toFront(this._container);
  			this._setAutoZIndex(Math.max);
  		}
  		return this;
  	},

  	// @method bringToBack: this
  	// Brings the tile layer to the bottom of all tile layers.
  	bringToBack: function () {
  		if (this._map) {
  			toBack(this._container);
  			this._setAutoZIndex(Math.min);
  		}
  		return this;
  	},

  	// @method getContainer: HTMLElement
  	// Returns the HTML element that contains the tiles for this layer.
  	getContainer: function () {
  		return this._container;
  	},

  	// @method setOpacity(opacity: Number): this
  	// Changes the [opacity](#gridlayer-opacity) of the grid layer.
  	setOpacity: function (opacity) {
  		this.options.opacity = opacity;
  		this._updateOpacity();
  		return this;
  	},

  	// @method setZIndex(zIndex: Number): this
  	// Changes the [zIndex](#gridlayer-zindex) of the grid layer.
  	setZIndex: function (zIndex) {
  		this.options.zIndex = zIndex;
  		this._updateZIndex();

  		return this;
  	},

  	// @method isLoading: Boolean
  	// Returns `true` if any tile in the grid layer has not finished loading.
  	isLoading: function () {
  		return this._loading;
  	},

  	// @method redraw: this
  	// Causes the layer to clear all the tiles and request them again.
  	redraw: function () {
  		if (this._map) {
  			this._removeAllTiles();
  			var tileZoom = this._clampZoom(this._map.getZoom());
  			if (tileZoom !== this._tileZoom) {
  				this._tileZoom = tileZoom;
  				this._updateLevels();
  			}
  			this._update();
  		}
  		return this;
  	},

  	getEvents: function () {
  		var events = {
  			viewprereset: this._invalidateAll,
  			viewreset: this._resetView,
  			zoom: this._resetView,
  			moveend: this._onMoveEnd
  		};

  		if (!this.options.updateWhenIdle) {
  			// update tiles on move, but not more often than once per given interval
  			if (!this._onMove) {
  				this._onMove = throttle(this._onMoveEnd, this.options.updateInterval, this);
  			}

  			events.move = this._onMove;
  		}

  		if (this._zoomAnimated) {
  			events.zoomanim = this._animateZoom;
  		}

  		return events;
  	},

  	// @section Extension methods
  	// Layers extending `GridLayer` shall reimplement the following method.
  	// @method createTile(coords: Object, done?: Function): HTMLElement
  	// Called only internally, must be overridden by classes extending `GridLayer`.
  	// Returns the `HTMLElement` corresponding to the given `coords`. If the `done` callback
  	// is specified, it must be called when the tile has finished loading and drawing.
  	createTile: function () {
  		return document.createElement('div');
  	},

  	// @section
  	// @method getTileSize: Point
  	// Normalizes the [tileSize option](#gridlayer-tilesize) into a point. Used by the `createTile()` method.
  	getTileSize: function () {
  		var s = this.options.tileSize;
  		return s instanceof Point ? s : new Point(s, s);
  	},

  	_updateZIndex: function () {
  		if (this._container && this.options.zIndex !== undefined && this.options.zIndex !== null) {
  			this._container.style.zIndex = this.options.zIndex;
  		}
  	},

  	_setAutoZIndex: function (compare) {
  		// go through all other layers of the same pane, set zIndex to max + 1 (front) or min - 1 (back)

  		var layers = this.getPane().children,
  		    edgeZIndex = -compare(-Infinity, Infinity); // -Infinity for max, Infinity for min

  		for (var i = 0, len = layers.length, zIndex; i < len; i++) {

  			zIndex = layers[i].style.zIndex;

  			if (layers[i] !== this._container && zIndex) {
  				edgeZIndex = compare(edgeZIndex, +zIndex);
  			}
  		}

  		if (isFinite(edgeZIndex)) {
  			this.options.zIndex = edgeZIndex + compare(-1, 1);
  			this._updateZIndex();
  		}
  	},

  	_updateOpacity: function () {
  		if (!this._map) { return; }

  		// IE doesn't inherit filter opacity properly, so we're forced to set it on tiles
  		if (Browser.ielt9) { return; }

  		setOpacity(this._container, this.options.opacity);

  		var now = +new Date(),
  		    nextFrame = false,
  		    willPrune = false;

  		for (var key in this._tiles) {
  			var tile = this._tiles[key];
  			if (!tile.current || !tile.loaded) { continue; }

  			var fade = Math.min(1, (now - tile.loaded) / 200);

  			setOpacity(tile.el, fade);
  			if (fade < 1) {
  				nextFrame = true;
  			} else {
  				if (tile.active) {
  					willPrune = true;
  				} else {
  					this._onOpaqueTile(tile);
  				}
  				tile.active = true;
  			}
  		}

  		if (willPrune && !this._noPrune) { this._pruneTiles(); }

  		if (nextFrame) {
  			cancelAnimFrame(this._fadeFrame);
  			this._fadeFrame = requestAnimFrame(this._updateOpacity, this);
  		}
  	},

  	_onOpaqueTile: falseFn,

  	_initContainer: function () {
  		if (this._container) { return; }

  		this._container = create$1('div', 'leaflet-layer ' + (this.options.className || ''));
  		this._updateZIndex();

  		if (this.options.opacity < 1) {
  			this._updateOpacity();
  		}

  		this.getPane().appendChild(this._container);
  	},

  	_updateLevels: function () {

  		var zoom = this._tileZoom,
  		    maxZoom = this.options.maxZoom;

  		if (zoom === undefined) { return undefined; }

  		for (var z in this._levels) {
  			z = Number(z);
  			if (this._levels[z].el.children.length || z === zoom) {
  				this._levels[z].el.style.zIndex = maxZoom - Math.abs(zoom - z);
  				this._onUpdateLevel(z);
  			} else {
  				remove(this._levels[z].el);
  				this._removeTilesAtZoom(z);
  				this._onRemoveLevel(z);
  				delete this._levels[z];
  			}
  		}

  		var level = this._levels[zoom],
  		    map = this._map;

  		if (!level) {
  			level = this._levels[zoom] = {};

  			level.el = create$1('div', 'leaflet-tile-container leaflet-zoom-animated', this._container);
  			level.el.style.zIndex = maxZoom;

  			level.origin = map.project(map.unproject(map.getPixelOrigin()), zoom).round();
  			level.zoom = zoom;

  			this._setZoomTransform(level, map.getCenter(), map.getZoom());

  			// force the browser to consider the newly added element for transition
  			falseFn(level.el.offsetWidth);

  			this._onCreateLevel(level);
  		}

  		this._level = level;

  		return level;
  	},

  	_onUpdateLevel: falseFn,

  	_onRemoveLevel: falseFn,

  	_onCreateLevel: falseFn,

  	_pruneTiles: function () {
  		if (!this._map) {
  			return;
  		}

  		var key, tile;

  		var zoom = this._map.getZoom();
  		if (zoom > this.options.maxZoom ||
  			zoom < this.options.minZoom) {
  			this._removeAllTiles();
  			return;
  		}

  		for (key in this._tiles) {
  			tile = this._tiles[key];
  			tile.retain = tile.current;
  		}

  		for (key in this._tiles) {
  			tile = this._tiles[key];
  			if (tile.current && !tile.active) {
  				var coords = tile.coords;
  				if (!this._retainParent(coords.x, coords.y, coords.z, coords.z - 5)) {
  					this._retainChildren(coords.x, coords.y, coords.z, coords.z + 2);
  				}
  			}
  		}

  		for (key in this._tiles) {
  			if (!this._tiles[key].retain) {
  				this._removeTile(key);
  			}
  		}
  	},

  	_removeTilesAtZoom: function (zoom) {
  		for (var key in this._tiles) {
  			if (this._tiles[key].coords.z !== zoom) {
  				continue;
  			}
  			this._removeTile(key);
  		}
  	},

  	_removeAllTiles: function () {
  		for (var key in this._tiles) {
  			this._removeTile(key);
  		}
  	},

  	_invalidateAll: function () {
  		for (var z in this._levels) {
  			remove(this._levels[z].el);
  			this._onRemoveLevel(Number(z));
  			delete this._levels[z];
  		}
  		this._removeAllTiles();

  		this._tileZoom = undefined;
  	},

  	_retainParent: function (x, y, z, minZoom) {
  		var x2 = Math.floor(x / 2),
  		    y2 = Math.floor(y / 2),
  		    z2 = z - 1,
  		    coords2 = new Point(+x2, +y2);
  		coords2.z = +z2;

  		var key = this._tileCoordsToKey(coords2),
  		    tile = this._tiles[key];

  		if (tile && tile.active) {
  			tile.retain = true;
  			return true;

  		} else if (tile && tile.loaded) {
  			tile.retain = true;
  		}

  		if (z2 > minZoom) {
  			return this._retainParent(x2, y2, z2, minZoom);
  		}

  		return false;
  	},

  	_retainChildren: function (x, y, z, maxZoom) {

  		for (var i = 2 * x; i < 2 * x + 2; i++) {
  			for (var j = 2 * y; j < 2 * y + 2; j++) {

  				var coords = new Point(i, j);
  				coords.z = z + 1;

  				var key = this._tileCoordsToKey(coords),
  				    tile = this._tiles[key];

  				if (tile && tile.active) {
  					tile.retain = true;
  					continue;

  				} else if (tile && tile.loaded) {
  					tile.retain = true;
  				}

  				if (z + 1 < maxZoom) {
  					this._retainChildren(i, j, z + 1, maxZoom);
  				}
  			}
  		}
  	},

  	_resetView: function (e) {
  		var animating = e && (e.pinch || e.flyTo);
  		this._setView(this._map.getCenter(), this._map.getZoom(), animating, animating);
  	},

  	_animateZoom: function (e) {
  		this._setView(e.center, e.zoom, true, e.noUpdate);
  	},

  	_clampZoom: function (zoom) {
  		var options = this.options;

  		if (undefined !== options.minNativeZoom && zoom < options.minNativeZoom) {
  			return options.minNativeZoom;
  		}

  		if (undefined !== options.maxNativeZoom && options.maxNativeZoom < zoom) {
  			return options.maxNativeZoom;
  		}

  		return zoom;
  	},

  	_setView: function (center, zoom, noPrune, noUpdate) {
  		var tileZoom = Math.round(zoom);
  		if ((this.options.maxZoom !== undefined && tileZoom > this.options.maxZoom) ||
  		    (this.options.minZoom !== undefined && tileZoom < this.options.minZoom)) {
  			tileZoom = undefined;
  		} else {
  			tileZoom = this._clampZoom(tileZoom);
  		}

  		var tileZoomChanged = this.options.updateWhenZooming && (tileZoom !== this._tileZoom);

  		if (!noUpdate || tileZoomChanged) {

  			this._tileZoom = tileZoom;

  			if (this._abortLoading) {
  				this._abortLoading();
  			}

  			this._updateLevels();
  			this._resetGrid();

  			if (tileZoom !== undefined) {
  				this._update(center);
  			}

  			if (!noPrune) {
  				this._pruneTiles();
  			}

  			// Flag to prevent _updateOpacity from pruning tiles during
  			// a zoom anim or a pinch gesture
  			this._noPrune = !!noPrune;
  		}

  		this._setZoomTransforms(center, zoom);
  	},

  	_setZoomTransforms: function (center, zoom) {
  		for (var i in this._levels) {
  			this._setZoomTransform(this._levels[i], center, zoom);
  		}
  	},

  	_setZoomTransform: function (level, center, zoom) {
  		var scale = this._map.getZoomScale(zoom, level.zoom),
  		    translate = level.origin.multiplyBy(scale)
  		        .subtract(this._map._getNewPixelOrigin(center, zoom)).round();

  		if (Browser.any3d) {
  			setTransform(level.el, translate, scale);
  		} else {
  			setPosition(level.el, translate);
  		}
  	},

  	_resetGrid: function () {
  		var map = this._map,
  		    crs = map.options.crs,
  		    tileSize = this._tileSize = this.getTileSize(),
  		    tileZoom = this._tileZoom;

  		var bounds = this._map.getPixelWorldBounds(this._tileZoom);
  		if (bounds) {
  			this._globalTileRange = this._pxBoundsToTileRange(bounds);
  		}

  		this._wrapX = crs.wrapLng && !this.options.noWrap && [
  			Math.floor(map.project([0, crs.wrapLng[0]], tileZoom).x / tileSize.x),
  			Math.ceil(map.project([0, crs.wrapLng[1]], tileZoom).x / tileSize.y)
  		];
  		this._wrapY = crs.wrapLat && !this.options.noWrap && [
  			Math.floor(map.project([crs.wrapLat[0], 0], tileZoom).y / tileSize.x),
  			Math.ceil(map.project([crs.wrapLat[1], 0], tileZoom).y / tileSize.y)
  		];
  	},

  	_onMoveEnd: function () {
  		if (!this._map || this._map._animatingZoom) { return; }

  		this._update();
  	},

  	_getTiledPixelBounds: function (center) {
  		var map = this._map,
  		    mapZoom = map._animatingZoom ? Math.max(map._animateToZoom, map.getZoom()) : map.getZoom(),
  		    scale = map.getZoomScale(mapZoom, this._tileZoom),
  		    pixelCenter = map.project(center, this._tileZoom).floor(),
  		    halfSize = map.getSize().divideBy(scale * 2);

  		return new Bounds(pixelCenter.subtract(halfSize), pixelCenter.add(halfSize));
  	},

  	// Private method to load tiles in the grid's active zoom level according to map bounds
  	_update: function (center) {
  		var map = this._map;
  		if (!map) { return; }
  		var zoom = this._clampZoom(map.getZoom());

  		if (center === undefined) { center = map.getCenter(); }
  		if (this._tileZoom === undefined) { return; }	// if out of minzoom/maxzoom

  		var pixelBounds = this._getTiledPixelBounds(center),
  		    tileRange = this._pxBoundsToTileRange(pixelBounds),
  		    tileCenter = tileRange.getCenter(),
  		    queue = [],
  		    margin = this.options.keepBuffer,
  		    noPruneRange = new Bounds(tileRange.getBottomLeft().subtract([margin, -margin]),
  		                              tileRange.getTopRight().add([margin, -margin]));

  		// Sanity check: panic if the tile range contains Infinity somewhere.
  		if (!(isFinite(tileRange.min.x) &&
  		      isFinite(tileRange.min.y) &&
  		      isFinite(tileRange.max.x) &&
  		      isFinite(tileRange.max.y))) { throw new Error('Attempted to load an infinite number of tiles'); }

  		for (var key in this._tiles) {
  			var c = this._tiles[key].coords;
  			if (c.z !== this._tileZoom || !noPruneRange.contains(new Point(c.x, c.y))) {
  				this._tiles[key].current = false;
  			}
  		}

  		// _update just loads more tiles. If the tile zoom level differs too much
  		// from the map's, let _setView reset levels and prune old tiles.
  		if (Math.abs(zoom - this._tileZoom) > 1) { this._setView(center, zoom); return; }

  		// create a queue of coordinates to load tiles from
  		for (var j = tileRange.min.y; j <= tileRange.max.y; j++) {
  			for (var i = tileRange.min.x; i <= tileRange.max.x; i++) {
  				var coords = new Point(i, j);
  				coords.z = this._tileZoom;

  				if (!this._isValidTile(coords)) { continue; }

  				var tile = this._tiles[this._tileCoordsToKey(coords)];
  				if (tile) {
  					tile.current = true;
  				} else {
  					queue.push(coords);
  				}
  			}
  		}

  		// sort tile queue to load tiles in order of their distance to center
  		queue.sort(function (a, b) {
  			return a.distanceTo(tileCenter) - b.distanceTo(tileCenter);
  		});

  		if (queue.length !== 0) {
  			// if it's the first batch of tiles to load
  			if (!this._loading) {
  				this._loading = true;
  				// @event loading: Event
  				// Fired when the grid layer starts loading tiles.
  				this.fire('loading');
  			}

  			// create DOM fragment to append tiles in one batch
  			var fragment = document.createDocumentFragment();

  			for (i = 0; i < queue.length; i++) {
  				this._addTile(queue[i], fragment);
  			}

  			this._level.el.appendChild(fragment);
  		}
  	},

  	_isValidTile: function (coords) {
  		var crs = this._map.options.crs;

  		if (!crs.infinite) {
  			// don't load tile if it's out of bounds and not wrapped
  			var bounds = this._globalTileRange;
  			if ((!crs.wrapLng && (coords.x < bounds.min.x || coords.x > bounds.max.x)) ||
  			    (!crs.wrapLat && (coords.y < bounds.min.y || coords.y > bounds.max.y))) { return false; }
  		}

  		if (!this.options.bounds) { return true; }

  		// don't load tile if it doesn't intersect the bounds in options
  		var tileBounds = this._tileCoordsToBounds(coords);
  		return toLatLngBounds(this.options.bounds).overlaps(tileBounds);
  	},

  	_keyToBounds: function (key) {
  		return this._tileCoordsToBounds(this._keyToTileCoords(key));
  	},

  	_tileCoordsToNwSe: function (coords) {
  		var map = this._map,
  		    tileSize = this.getTileSize(),
  		    nwPoint = coords.scaleBy(tileSize),
  		    sePoint = nwPoint.add(tileSize),
  		    nw = map.unproject(nwPoint, coords.z),
  		    se = map.unproject(sePoint, coords.z);
  		return [nw, se];
  	},

  	// converts tile coordinates to its geographical bounds
  	_tileCoordsToBounds: function (coords) {
  		var bp = this._tileCoordsToNwSe(coords),
  		    bounds = new LatLngBounds(bp[0], bp[1]);

  		if (!this.options.noWrap) {
  			bounds = this._map.wrapLatLngBounds(bounds);
  		}
  		return bounds;
  	},
  	// converts tile coordinates to key for the tile cache
  	_tileCoordsToKey: function (coords) {
  		return coords.x + ':' + coords.y + ':' + coords.z;
  	},

  	// converts tile cache key to coordinates
  	_keyToTileCoords: function (key) {
  		var k = key.split(':'),
  		    coords = new Point(+k[0], +k[1]);
  		coords.z = +k[2];
  		return coords;
  	},

  	_removeTile: function (key) {
  		var tile = this._tiles[key];
  		if (!tile) { return; }

  		remove(tile.el);

  		delete this._tiles[key];

  		// @event tileunload: TileEvent
  		// Fired when a tile is removed (e.g. when a tile goes off the screen).
  		this.fire('tileunload', {
  			tile: tile.el,
  			coords: this._keyToTileCoords(key)
  		});
  	},

  	_initTile: function (tile) {
  		addClass(tile, 'leaflet-tile');

  		var tileSize = this.getTileSize();
  		tile.style.width = tileSize.x + 'px';
  		tile.style.height = tileSize.y + 'px';

  		tile.onselectstart = falseFn;
  		tile.onmousemove = falseFn;

  		// update opacity on tiles in IE7-8 because of filter inheritance problems
  		if (Browser.ielt9 && this.options.opacity < 1) {
  			setOpacity(tile, this.options.opacity);
  		}
  	},

  	_addTile: function (coords, container) {
  		var tilePos = this._getTilePos(coords),
  		    key = this._tileCoordsToKey(coords);

  		var tile = this.createTile(this._wrapCoords(coords), bind(this._tileReady, this, coords));

  		this._initTile(tile);

  		// if createTile is defined with a second argument ("done" callback),
  		// we know that tile is async and will be ready later; otherwise
  		if (this.createTile.length < 2) {
  			// mark tile as ready, but delay one frame for opacity animation to happen
  			requestAnimFrame(bind(this._tileReady, this, coords, null, tile));
  		}

  		setPosition(tile, tilePos);

  		// save tile in cache
  		this._tiles[key] = {
  			el: tile,
  			coords: coords,
  			current: true
  		};

  		container.appendChild(tile);
  		// @event tileloadstart: TileEvent
  		// Fired when a tile is requested and starts loading.
  		this.fire('tileloadstart', {
  			tile: tile,
  			coords: coords
  		});
  	},

  	_tileReady: function (coords, err, tile) {
  		if (err) {
  			// @event tileerror: TileErrorEvent
  			// Fired when there is an error loading a tile.
  			this.fire('tileerror', {
  				error: err,
  				tile: tile,
  				coords: coords
  			});
  		}

  		var key = this._tileCoordsToKey(coords);

  		tile = this._tiles[key];
  		if (!tile) { return; }

  		tile.loaded = +new Date();
  		if (this._map._fadeAnimated) {
  			setOpacity(tile.el, 0);
  			cancelAnimFrame(this._fadeFrame);
  			this._fadeFrame = requestAnimFrame(this._updateOpacity, this);
  		} else {
  			tile.active = true;
  			this._pruneTiles();
  		}

  		if (!err) {
  			addClass(tile.el, 'leaflet-tile-loaded');

  			// @event tileload: TileEvent
  			// Fired when a tile loads.
  			this.fire('tileload', {
  				tile: tile.el,
  				coords: coords
  			});
  		}

  		if (this._noTilesToLoad()) {
  			this._loading = false;
  			// @event load: Event
  			// Fired when the grid layer loaded all visible tiles.
  			this.fire('load');

  			if (Browser.ielt9 || !this._map._fadeAnimated) {
  				requestAnimFrame(this._pruneTiles, this);
  			} else {
  				// Wait a bit more than 0.2 secs (the duration of the tile fade-in)
  				// to trigger a pruning.
  				setTimeout(bind(this._pruneTiles, this), 250);
  			}
  		}
  	},

  	_getTilePos: function (coords) {
  		return coords.scaleBy(this.getTileSize()).subtract(this._level.origin);
  	},

  	_wrapCoords: function (coords) {
  		var newCoords = new Point(
  			this._wrapX ? wrapNum(coords.x, this._wrapX) : coords.x,
  			this._wrapY ? wrapNum(coords.y, this._wrapY) : coords.y);
  		newCoords.z = coords.z;
  		return newCoords;
  	},

  	_pxBoundsToTileRange: function (bounds) {
  		var tileSize = this.getTileSize();
  		return new Bounds(
  			bounds.min.unscaleBy(tileSize).floor(),
  			bounds.max.unscaleBy(tileSize).ceil().subtract([1, 1]));
  	},

  	_noTilesToLoad: function () {
  		for (var key in this._tiles) {
  			if (!this._tiles[key].loaded) { return false; }
  		}
  		return true;
  	}
  });

  // @factory L.gridLayer(options?: GridLayer options)
  // Creates a new instance of GridLayer with the supplied options.
  function gridLayer(options) {
  	return new GridLayer(options);
  }

  /*
   * @class TileLayer
   * @inherits GridLayer
   * @aka L.TileLayer
   * Used to load and display tile layers on the map. Note that most tile servers require attribution, which you can set under `Layer`. Extends `GridLayer`.
   *
   * @example
   *
   * ```js
   * L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png?{foo}', {foo: 'bar', attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'}).addTo(map);
   * ```
   *
   * @section URL template
   * @example
   *
   * A string of the following form:
   *
   * ```
   * 'https://{s}.somedomain.com/blabla/{z}/{x}/{y}{r}.png'
   * ```
   *
   * `{s}` means one of the available subdomains (used sequentially to help with browser parallel requests per domain limitation; subdomain values are specified in options; `a`, `b` or `c` by default, can be omitted), `{z}` — zoom level, `{x}` and `{y}` — tile coordinates. `{r}` can be used to add "&commat;2x" to the URL to load retina tiles.
   *
   * You can use custom keys in the template, which will be [evaluated](#util-template) from TileLayer options, like this:
   *
   * ```
   * L.tileLayer('https://{s}.somedomain.com/{foo}/{z}/{x}/{y}.png', {foo: 'bar'});
   * ```
   */


  var TileLayer = GridLayer.extend({

  	// @section
  	// @aka TileLayer options
  	options: {
  		// @option minZoom: Number = 0
  		// The minimum zoom level down to which this layer will be displayed (inclusive).
  		minZoom: 0,

  		// @option maxZoom: Number = 18
  		// The maximum zoom level up to which this layer will be displayed (inclusive).
  		maxZoom: 18,

  		// @option subdomains: String|String[] = 'abc'
  		// Subdomains of the tile service. Can be passed in the form of one string (where each letter is a subdomain name) or an array of strings.
  		subdomains: 'abc',

  		// @option errorTileUrl: String = ''
  		// URL to the tile image to show in place of the tile that failed to load.
  		errorTileUrl: '',

  		// @option zoomOffset: Number = 0
  		// The zoom number used in tile URLs will be offset with this value.
  		zoomOffset: 0,

  		// @option tms: Boolean = false
  		// If `true`, inverses Y axis numbering for tiles (turn this on for [TMS](https://en.wikipedia.org/wiki/Tile_Map_Service) services).
  		tms: false,

  		// @option zoomReverse: Boolean = false
  		// If set to true, the zoom number used in tile URLs will be reversed (`maxZoom - zoom` instead of `zoom`)
  		zoomReverse: false,

  		// @option detectRetina: Boolean = false
  		// If `true` and user is on a retina display, it will request four tiles of half the specified size and a bigger zoom level in place of one to utilize the high resolution.
  		detectRetina: false,

  		// @option crossOrigin: Boolean|String = false
  		// Whether the crossOrigin attribute will be added to the tiles.
  		// If a String is provided, all tiles will have their crossOrigin attribute set to the String provided. This is needed if you want to access tile pixel data.
  		// Refer to [CORS Settings](https://developer.mozilla.org/en-US/docs/Web/HTML/CORS_settings_attributes) for valid String values.
  		crossOrigin: false,

  		// @option referrerPolicy: Boolean|String = false
  		// Whether the referrerPolicy attribute will be added to the tiles.
  		// If a String is provided, all tiles will have their referrerPolicy attribute set to the String provided.
  		// This may be needed if your map's rendering context has a strict default but your tile provider expects a valid referrer
  		// (e.g. to validate an API token).
  		// Refer to [HTMLImageElement.referrerPolicy](https://developer.mozilla.org/en-US/docs/Web/API/HTMLImageElement/referrerPolicy) for valid String values.
  		referrerPolicy: false
  	},

  	initialize: function (url, options) {

  		this._url = url;

  		options = setOptions(this, options);

  		// detecting retina displays, adjusting tileSize and zoom levels
  		if (options.detectRetina && Browser.retina && options.maxZoom > 0) {

  			options.tileSize = Math.floor(options.tileSize / 2);

  			if (!options.zoomReverse) {
  				options.zoomOffset++;
  				options.maxZoom = Math.max(options.minZoom, options.maxZoom - 1);
  			} else {
  				options.zoomOffset--;
  				options.minZoom = Math.min(options.maxZoom, options.minZoom + 1);
  			}

  			options.minZoom = Math.max(0, options.minZoom);
  		} else if (!options.zoomReverse) {
  			// make sure maxZoom is gte minZoom
  			options.maxZoom = Math.max(options.minZoom, options.maxZoom);
  		} else {
  			// make sure minZoom is lte maxZoom
  			options.minZoom = Math.min(options.maxZoom, options.minZoom);
  		}

  		if (typeof options.subdomains === 'string') {
  			options.subdomains = options.subdomains.split('');
  		}

  		this.on('tileunload', this._onTileRemove);
  	},

  	// @method setUrl(url: String, noRedraw?: Boolean): this
  	// Updates the layer's URL template and redraws it (unless `noRedraw` is set to `true`).
  	// If the URL does not change, the layer will not be redrawn unless
  	// the noRedraw parameter is set to false.
  	setUrl: function (url, noRedraw) {
  		if (this._url === url && noRedraw === undefined) {
  			noRedraw = true;
  		}

  		this._url = url;

  		if (!noRedraw) {
  			this.redraw();
  		}
  		return this;
  	},

  	// @method createTile(coords: Object, done?: Function): HTMLElement
  	// Called only internally, overrides GridLayer's [`createTile()`](#gridlayer-createtile)
  	// to return an `<img>` HTML element with the appropriate image URL given `coords`. The `done`
  	// callback is called when the tile has been loaded.
  	createTile: function (coords, done) {
  		var tile = document.createElement('img');

  		on(tile, 'load', bind(this._tileOnLoad, this, done, tile));
  		on(tile, 'error', bind(this._tileOnError, this, done, tile));

  		if (this.options.crossOrigin || this.options.crossOrigin === '') {
  			tile.crossOrigin = this.options.crossOrigin === true ? '' : this.options.crossOrigin;
  		}

  		// for this new option we follow the documented behavior
  		// more closely by only setting the property when string
  		if (typeof this.options.referrerPolicy === 'string') {
  			tile.referrerPolicy = this.options.referrerPolicy;
  		}

  		// The alt attribute is set to the empty string,
  		// allowing screen readers to ignore the decorative image tiles.
  		// https://www.w3.org/WAI/tutorials/images/decorative/
  		// https://www.w3.org/TR/html-aria/#el-img-empty-alt
  		tile.alt = '';

  		tile.src = this.getTileUrl(coords);

  		return tile;
  	},

  	// @section Extension methods
  	// @uninheritable
  	// Layers extending `TileLayer` might reimplement the following method.
  	// @method getTileUrl(coords: Object): String
  	// Called only internally, returns the URL for a tile given its coordinates.
  	// Classes extending `TileLayer` can override this function to provide custom tile URL naming schemes.
  	getTileUrl: function (coords) {
  		var data = {
  			r: Browser.retina ? '@2x' : '',
  			s: this._getSubdomain(coords),
  			x: coords.x,
  			y: coords.y,
  			z: this._getZoomForUrl()
  		};
  		if (this._map && !this._map.options.crs.infinite) {
  			var invertedY = this._globalTileRange.max.y - coords.y;
  			if (this.options.tms) {
  				data['y'] = invertedY;
  			}
  			data['-y'] = invertedY;
  		}

  		return template(this._url, extend(data, this.options));
  	},

  	_tileOnLoad: function (done, tile) {
  		// For https://github.com/Leaflet/Leaflet/issues/3332
  		if (Browser.ielt9) {
  			setTimeout(bind(done, this, null, tile), 0);
  		} else {
  			done(null, tile);
  		}
  	},

  	_tileOnError: function (done, tile, e) {
  		var errorUrl = this.options.errorTileUrl;
  		if (errorUrl && tile.getAttribute('src') !== errorUrl) {
  			tile.src = errorUrl;
  		}
  		done(e, tile);
  	},

  	_onTileRemove: function (e) {
  		e.tile.onload = null;
  	},

  	_getZoomForUrl: function () {
  		var zoom = this._tileZoom,
  		maxZoom = this.options.maxZoom,
  		zoomReverse = this.options.zoomReverse,
  		zoomOffset = this.options.zoomOffset;

  		if (zoomReverse) {
  			zoom = maxZoom - zoom;
  		}

  		return zoom + zoomOffset;
  	},

  	_getSubdomain: function (tilePoint) {
  		var index = Math.abs(tilePoint.x + tilePoint.y) % this.options.subdomains.length;
  		return this.options.subdomains[index];
  	},

  	// stops loading all tiles in the background layer
  	_abortLoading: function () {
  		var i, tile;
  		for (i in this._tiles) {
  			if (this._tiles[i].coords.z !== this._tileZoom) {
  				tile = this._tiles[i].el;

  				tile.onload = falseFn;
  				tile.onerror = falseFn;

  				if (!tile.complete) {
  					tile.src = emptyImageUrl;
  					var coords = this._tiles[i].coords;
  					remove(tile);
  					delete this._tiles[i];
  					// @event tileabort: TileEvent
  					// Fired when a tile was loading but is now not wanted.
  					this.fire('tileabort', {
  						tile: tile,
  						coords: coords
  					});
  				}
  			}
  		}
  	},

  	_removeTile: function (key) {
  		var tile = this._tiles[key];
  		if (!tile) { return; }

  		// Cancels any pending http requests associated with the tile
  		tile.el.setAttribute('src', emptyImageUrl);

  		return GridLayer.prototype._removeTile.call(this, key);
  	},

  	_tileReady: function (coords, err, tile) {
  		if (!this._map || (tile && tile.getAttribute('src') === emptyImageUrl)) {
  			return;
  		}

  		return GridLayer.prototype._tileReady.call(this, coords, err, tile);
  	}
  });


  // @factory L.tilelayer(urlTemplate: String, options?: TileLayer options)
  // Instantiates a tile layer object given a `URL template` and optionally an options object.

  function tileLayer(url, options) {
  	return new TileLayer(url, options);
  }

  /*
   * @class TileLayer.WMS
   * @inherits TileLayer
   * @aka L.TileLayer.WMS
   * Used to display [WMS](https://en.wikipedia.org/wiki/Web_Map_Service) services as tile layers on the map. Extends `TileLayer`.
   *
   * @example
   *
   * ```js
   * var nexrad = L.tileLayer.wms("http://mesonet.agron.iastate.edu/cgi-bin/wms/nexrad/n0r.cgi", {
   * 	layers: 'nexrad-n0r-900913',
   * 	format: 'image/png',
   * 	transparent: true,
   * 	attribution: "Weather data © 2012 IEM Nexrad"
   * });
   * ```
   */

  var TileLayerWMS = TileLayer.extend({

  	// @section
  	// @aka TileLayer.WMS options
  	// If any custom options not documented here are used, they will be sent to the
  	// WMS server as extra parameters in each request URL. This can be useful for
  	// [non-standard vendor WMS parameters](https://docs.geoserver.org/stable/en/user/services/wms/vendor.html).
  	defaultWmsParams: {
  		service: 'WMS',
  		request: 'GetMap',

  		// @option layers: String = ''
  		// **(required)** Comma-separated list of WMS layers to show.
  		layers: '',

  		// @option styles: String = ''
  		// Comma-separated list of WMS styles.
  		styles: '',

  		// @option format: String = 'image/jpeg'
  		// WMS image format (use `'image/png'` for layers with transparency).
  		format: 'image/jpeg',

  		// @option transparent: Boolean = false
  		// If `true`, the WMS service will return images with transparency.
  		transparent: false,

  		// @option version: String = '1.1.1'
  		// Version of the WMS service to use
  		version: '1.1.1'
  	},

  	options: {
  		// @option crs: CRS = null
  		// Coordinate Reference System to use for the WMS requests, defaults to
  		// map CRS. Don't change this if you're not sure what it means.
  		crs: null,

  		// @option uppercase: Boolean = false
  		// If `true`, WMS request parameter keys will be uppercase.
  		uppercase: false
  	},

  	initialize: function (url, options) {

  		this._url = url;

  		var wmsParams = extend({}, this.defaultWmsParams);

  		// all keys that are not TileLayer options go to WMS params
  		for (var i in options) {
  			if (!(i in this.options)) {
  				wmsParams[i] = options[i];
  			}
  		}

  		options = setOptions(this, options);

  		var realRetina = options.detectRetina && Browser.retina ? 2 : 1;
  		var tileSize = this.getTileSize();
  		wmsParams.width = tileSize.x * realRetina;
  		wmsParams.height = tileSize.y * realRetina;

  		this.wmsParams = wmsParams;
  	},

  	onAdd: function (map) {

  		this._crs = this.options.crs || map.options.crs;
  		this._wmsVersion = parseFloat(this.wmsParams.version);

  		var projectionKey = this._wmsVersion >= 1.3 ? 'crs' : 'srs';
  		this.wmsParams[projectionKey] = this._crs.code;

  		TileLayer.prototype.onAdd.call(this, map);
  	},

  	getTileUrl: function (coords) {

  		var tileBounds = this._tileCoordsToNwSe(coords),
  		    crs = this._crs,
  		    bounds = toBounds(crs.project(tileBounds[0]), crs.project(tileBounds[1])),
  		    min = bounds.min,
  		    max = bounds.max,
  		    bbox = (this._wmsVersion >= 1.3 && this._crs === EPSG4326 ?
  		    [min.y, min.x, max.y, max.x] :
  		    [min.x, min.y, max.x, max.y]).join(','),
  		    url = TileLayer.prototype.getTileUrl.call(this, coords);
  		return url +
  			getParamString(this.wmsParams, url, this.options.uppercase) +
  			(this.options.uppercase ? '&BBOX=' : '&bbox=') + bbox;
  	},

  	// @method setParams(params: Object, noRedraw?: Boolean): this
  	// Merges an object with the new parameters and re-requests tiles on the current screen (unless `noRedraw` was set to true).
  	setParams: function (params, noRedraw) {

  		extend(this.wmsParams, params);

  		if (!noRedraw) {
  			this.redraw();
  		}

  		return this;
  	}
  });


  // @factory L.tileLayer.wms(baseUrl: String, options: TileLayer.WMS options)
  // Instantiates a WMS tile layer object given a base URL of the WMS service and a WMS parameters/options object.
  function tileLayerWMS(url, options) {
  	return new TileLayerWMS(url, options);
  }

  TileLayer.WMS = TileLayerWMS;
  tileLayer.wms = tileLayerWMS;

  /*
   * @class Renderer
   * @inherits Layer
   * @aka L.Renderer
   *
   * Base class for vector renderer implementations (`SVG`, `Canvas`). Handles the
   * DOM container of the renderer, its bounds, and its zoom animation.
   *
   * A `Renderer` works as an implicit layer group for all `Path`s - the renderer
   * itself can be added or removed to the map. All paths use a renderer, which can
   * be implicit (the map will decide the type of renderer and use it automatically)
   * or explicit (using the [`renderer`](#path-renderer) option of the path).
   *
   * Do not use this class directly, use `SVG` and `Canvas` instead.
   *
   * @event update: Event
   * Fired when the renderer updates its bounds, center and zoom, for example when
   * its map has moved
   */

  var Renderer = Layer.extend({

  	// @section
  	// @aka Renderer options
  	options: {
  		// @option padding: Number = 0.1
  		// How much to extend the clip area around the map view (relative to its size)
  		// e.g. 0.1 would be 10% of map view in each direction
  		padding: 0.1
  	},

  	initialize: function (options) {
  		setOptions(this, options);
  		stamp(this);
  		this._layers = this._layers || {};
  	},

  	onAdd: function () {
  		if (!this._container) {
  			this._initContainer(); // defined by renderer implementations

  			// always keep transform-origin as 0 0
  			addClass(this._container, 'leaflet-zoom-animated');
  		}

  		this.getPane().appendChild(this._container);
  		this._update();
  		this.on('update', this._updatePaths, this);
  	},

  	onRemove: function () {
  		this.off('update', this._updatePaths, this);
  		this._destroyContainer();
  	},

  	getEvents: function () {
  		var events = {
  			viewreset: this._reset,
  			zoom: this._onZoom,
  			moveend: this._update,
  			zoomend: this._onZoomEnd
  		};
  		if (this._zoomAnimated) {
  			events.zoomanim = this._onAnimZoom;
  		}
  		return events;
  	},

  	_onAnimZoom: function (ev) {
  		this._updateTransform(ev.center, ev.zoom);
  	},

  	_onZoom: function () {
  		this._updateTransform(this._map.getCenter(), this._map.getZoom());
  	},

  	_updateTransform: function (center, zoom) {
  		var scale = this._map.getZoomScale(zoom, this._zoom),
  		    viewHalf = this._map.getSize().multiplyBy(0.5 + this.options.padding),
  		    currentCenterPoint = this._map.project(this._center, zoom),

  		    topLeftOffset = viewHalf.multiplyBy(-scale).add(currentCenterPoint)
  				  .subtract(this._map._getNewPixelOrigin(center, zoom));

  		if (Browser.any3d) {
  			setTransform(this._container, topLeftOffset, scale);
  		} else {
  			setPosition(this._container, topLeftOffset);
  		}
  	},

  	_reset: function () {
  		this._update();
  		this._updateTransform(this._center, this._zoom);

  		for (var id in this._layers) {
  			this._layers[id]._reset();
  		}
  	},

  	_onZoomEnd: function () {
  		for (var id in this._layers) {
  			this._layers[id]._project();
  		}
  	},

  	_updatePaths: function () {
  		for (var id in this._layers) {
  			this._layers[id]._update();
  		}
  	},

  	_update: function () {
  		// Update pixel bounds of renderer container (for positioning/sizing/clipping later)
  		// Subclasses are responsible of firing the 'update' event.
  		var p = this.options.padding,
  		    size = this._map.getSize(),
  		    min = this._map.containerPointToLayerPoint(size.multiplyBy(-p)).round();

  		this._bounds = new Bounds(min, min.add(size.multiplyBy(1 + p * 2)).round());

  		this._center = this._map.getCenter();
  		this._zoom = this._map.getZoom();
  	}
  });

  /*
   * @class Canvas
   * @inherits Renderer
   * @aka L.Canvas
   *
   * Allows vector layers to be displayed with [`<canvas>`](https://developer.mozilla.org/docs/Web/API/Canvas_API).
   * Inherits `Renderer`.
   *
   * Due to [technical limitations](https://caniuse.com/canvas), Canvas is not
   * available in all web browsers, notably IE8, and overlapping geometries might
   * not display properly in some edge cases.
   *
   * @example
   *
   * Use Canvas by default for all paths in the map:
   *
   * ```js
   * var map = L.map('map', {
   * 	renderer: L.canvas()
   * });
   * ```
   *
   * Use a Canvas renderer with extra padding for specific vector geometries:
   *
   * ```js
   * var map = L.map('map');
   * var myRenderer = L.canvas({ padding: 0.5 });
   * var line = L.polyline( coordinates, { renderer: myRenderer } );
   * var circle = L.circle( center, { renderer: myRenderer } );
   * ```
   */

  var Canvas = Renderer.extend({

  	// @section
  	// @aka Canvas options
  	options: {
  		// @option tolerance: Number = 0
  		// How much to extend the click tolerance around a path/object on the map.
  		tolerance: 0
  	},

  	getEvents: function () {
  		var events = Renderer.prototype.getEvents.call(this);
  		events.viewprereset = this._onViewPreReset;
  		return events;
  	},

  	_onViewPreReset: function () {
  		// Set a flag so that a viewprereset+moveend+viewreset only updates&redraws once
  		this._postponeUpdatePaths = true;
  	},

  	onAdd: function () {
  		Renderer.prototype.onAdd.call(this);

  		// Redraw vectors since canvas is cleared upon removal,
  		// in case of removing the renderer itself from the map.
  		this._draw();
  	},

  	_initContainer: function () {
  		var container = this._container = document.createElement('canvas');

  		on(container, 'mousemove', this._onMouseMove, this);
  		on(container, 'click dblclick mousedown mouseup contextmenu', this._onClick, this);
  		on(container, 'mouseout', this._handleMouseOut, this);
  		container['_leaflet_disable_events'] = true;

  		this._ctx = container.getContext('2d');
  	},

  	_destroyContainer: function () {
  		cancelAnimFrame(this._redrawRequest);
  		delete this._ctx;
  		remove(this._container);
  		off(this._container);
  		delete this._container;
  	},

  	_updatePaths: function () {
  		if (this._postponeUpdatePaths) { return; }

  		var layer;
  		this._redrawBounds = null;
  		for (var id in this._layers) {
  			layer = this._layers[id];
  			layer._update();
  		}
  		this._redraw();
  	},

  	_update: function () {
  		if (this._map._animatingZoom && this._bounds) { return; }

  		Renderer.prototype._update.call(this);

  		var b = this._bounds,
  		    container = this._container,
  		    size = b.getSize(),
  		    m = Browser.retina ? 2 : 1;

  		setPosition(container, b.min);

  		// set canvas size (also clearing it); use double size on retina
  		container.width = m * size.x;
  		container.height = m * size.y;
  		container.style.width = size.x + 'px';
  		container.style.height = size.y + 'px';

  		if (Browser.retina) {
  			this._ctx.scale(2, 2);
  		}

  		// translate so we use the same path coordinates after canvas element moves
  		this._ctx.translate(-b.min.x, -b.min.y);

  		// Tell paths to redraw themselves
  		this.fire('update');
  	},

  	_reset: function () {
  		Renderer.prototype._reset.call(this);

  		if (this._postponeUpdatePaths) {
  			this._postponeUpdatePaths = false;
  			this._updatePaths();
  		}
  	},

  	_initPath: function (layer) {
  		this._updateDashArray(layer);
  		this._layers[stamp(layer)] = layer;

  		var order = layer._order = {
  			layer: layer,
  			prev: this._drawLast,
  			next: null
  		};
  		if (this._drawLast) { this._drawLast.next = order; }
  		this._drawLast = order;
  		this._drawFirst = this._drawFirst || this._drawLast;
  	},

  	_addPath: function (layer) {
  		this._requestRedraw(layer);
  	},

  	_removePath: function (layer) {
  		var order = layer._order;
  		var next = order.next;
  		var prev = order.prev;

  		if (next) {
  			next.prev = prev;
  		} else {
  			this._drawLast = prev;
  		}
  		if (prev) {
  			prev.next = next;
  		} else {
  			this._drawFirst = next;
  		}

  		delete layer._order;

  		delete this._layers[stamp(layer)];

  		this._requestRedraw(layer);
  	},

  	_updatePath: function (layer) {
  		// Redraw the union of the layer's old pixel
  		// bounds and the new pixel bounds.
  		this._extendRedrawBounds(layer);
  		layer._project();
  		layer._update();
  		// The redraw will extend the redraw bounds
  		// with the new pixel bounds.
  		this._requestRedraw(layer);
  	},

  	_updateStyle: function (layer) {
  		this._updateDashArray(layer);
  		this._requestRedraw(layer);
  	},

  	_updateDashArray: function (layer) {
  		if (typeof layer.options.dashArray === 'string') {
  			var parts = layer.options.dashArray.split(/[, ]+/),
  			    dashArray = [],
  			    dashValue,
  			    i;
  			for (i = 0; i < parts.length; i++) {
  				dashValue = Number(parts[i]);
  				// Ignore dash array containing invalid lengths
  				if (isNaN(dashValue)) { return; }
  				dashArray.push(dashValue);
  			}
  			layer.options._dashArray = dashArray;
  		} else {
  			layer.options._dashArray = layer.options.dashArray;
  		}
  	},

  	_requestRedraw: function (layer) {
  		if (!this._map) { return; }

  		this._extendRedrawBounds(layer);
  		this._redrawRequest = this._redrawRequest || requestAnimFrame(this._redraw, this);
  	},

  	_extendRedrawBounds: function (layer) {
  		if (layer._pxBounds) {
  			var padding = (layer.options.weight || 0) + 1;
  			this._redrawBounds = this._redrawBounds || new Bounds();
  			this._redrawBounds.extend(layer._pxBounds.min.subtract([padding, padding]));
  			this._redrawBounds.extend(layer._pxBounds.max.add([padding, padding]));
  		}
  	},

  	_redraw: function () {
  		this._redrawRequest = null;

  		if (this._redrawBounds) {
  			this._redrawBounds.min._floor();
  			this._redrawBounds.max._ceil();
  		}

  		this._clear(); // clear layers in redraw bounds
  		this._draw(); // draw layers

  		this._redrawBounds = null;
  	},

  	_clear: function () {
  		var bounds = this._redrawBounds;
  		if (bounds) {
  			var size = bounds.getSize();
  			this._ctx.clearRect(bounds.min.x, bounds.min.y, size.x, size.y);
  		} else {
  			this._ctx.save();
  			this._ctx.setTransform(1, 0, 0, 1, 0, 0);
  			this._ctx.clearRect(0, 0, this._container.width, this._container.height);
  			this._ctx.restore();
  		}
  	},

  	_draw: function () {
  		var layer, bounds = this._redrawBounds;
  		this._ctx.save();
  		if (bounds) {
  			var size = bounds.getSize();
  			this._ctx.beginPath();
  			this._ctx.rect(bounds.min.x, bounds.min.y, size.x, size.y);
  			this._ctx.clip();
  		}

  		this._drawing = true;

  		for (var order = this._drawFirst; order; order = order.next) {
  			layer = order.layer;
  			if (!bounds || (layer._pxBounds && layer._pxBounds.intersects(bounds))) {
  				layer._updatePath();
  			}
  		}

  		this._drawing = false;

  		this._ctx.restore();  // Restore state before clipping.
  	},

  	_updatePoly: function (layer, closed) {
  		if (!this._drawing) { return; }

  		var i, j, len2, p,
  		    parts = layer._parts,
  		    len = parts.length,
  		    ctx = this._ctx;

  		if (!len) { return; }

  		ctx.beginPath();

  		for (i = 0; i < len; i++) {
  			for (j = 0, len2 = parts[i].length; j < len2; j++) {
  				p = parts[i][j];
  				ctx[j ? 'lineTo' : 'moveTo'](p.x, p.y);
  			}
  			if (closed) {
  				ctx.closePath();
  			}
  		}

  		this._fillStroke(ctx, layer);

  		// TODO optimization: 1 fill/stroke for all features with equal style instead of 1 for each feature
  	},

  	_updateCircle: function (layer) {

  		if (!this._drawing || layer._empty()) { return; }

  		var p = layer._point,
  		    ctx = this._ctx,
  		    r = Math.max(Math.round(layer._radius), 1),
  		    s = (Math.max(Math.round(layer._radiusY), 1) || r) / r;

  		if (s !== 1) {
  			ctx.save();
  			ctx.scale(1, s);
  		}

  		ctx.beginPath();
  		ctx.arc(p.x, p.y / s, r, 0, Math.PI * 2, false);

  		if (s !== 1) {
  			ctx.restore();
  		}

  		this._fillStroke(ctx, layer);
  	},

  	_fillStroke: function (ctx, layer) {
  		var options = layer.options;

  		if (options.fill) {
  			ctx.globalAlpha = options.fillOpacity;
  			ctx.fillStyle = options.fillColor || options.color;
  			ctx.fill(options.fillRule || 'evenodd');
  		}

  		if (options.stroke && options.weight !== 0) {
  			if (ctx.setLineDash) {
  				ctx.setLineDash(layer.options && layer.options._dashArray || []);
  			}
  			ctx.globalAlpha = options.opacity;
  			ctx.lineWidth = options.weight;
  			ctx.strokeStyle = options.color;
  			ctx.lineCap = options.lineCap;
  			ctx.lineJoin = options.lineJoin;
  			ctx.stroke();
  		}
  	},

  	// Canvas obviously doesn't have mouse events for individual drawn objects,
  	// so we emulate that by calculating what's under the mouse on mousemove/click manually

  	_onClick: function (e) {
  		var point = this._map.mouseEventToLayerPoint(e), layer, clickedLayer;

  		for (var order = this._drawFirst; order; order = order.next) {
  			layer = order.layer;
  			if (layer.options.interactive && layer._containsPoint(point)) {
  				if (!(e.type === 'click' || e.type === 'preclick') || !this._map._draggableMoved(layer)) {
  					clickedLayer = layer;
  				}
  			}
  		}
  		this._fireEvent(clickedLayer ? [clickedLayer] : false, e);
  	},

  	_onMouseMove: function (e) {
  		if (!this._map || this._map.dragging.moving() || this._map._animatingZoom) { return; }

  		var point = this._map.mouseEventToLayerPoint(e);
  		this._handleMouseHover(e, point);
  	},


  	_handleMouseOut: function (e) {
  		var layer = this._hoveredLayer;
  		if (layer) {
  			// if we're leaving the layer, fire mouseout
  			removeClass(this._container, 'leaflet-interactive');
  			this._fireEvent([layer], e, 'mouseout');
  			this._hoveredLayer = null;
  			this._mouseHoverThrottled = false;
  		}
  	},

  	_handleMouseHover: function (e, point) {
  		if (this._mouseHoverThrottled) {
  			return;
  		}

  		var layer, candidateHoveredLayer;

  		for (var order = this._drawFirst; order; order = order.next) {
  			layer = order.layer;
  			if (layer.options.interactive && layer._containsPoint(point)) {
  				candidateHoveredLayer = layer;
  			}
  		}

  		if (candidateHoveredLayer !== this._hoveredLayer) {
  			this._handleMouseOut(e);

  			if (candidateHoveredLayer) {
  				addClass(this._container, 'leaflet-interactive'); // change cursor
  				this._fireEvent([candidateHoveredLayer], e, 'mouseover');
  				this._hoveredLayer = candidateHoveredLayer;
  			}
  		}

  		this._fireEvent(this._hoveredLayer ? [this._hoveredLayer] : false, e);

  		this._mouseHoverThrottled = true;
  		setTimeout(bind(function () {
  			this._mouseHoverThrottled = false;
  		}, this), 32);
  	},

  	_fireEvent: function (layers, e, type) {
  		this._map._fireDOMEvent(e, type || e.type, layers);
  	},

  	_bringToFront: function (layer) {
  		var order = layer._order;

  		if (!order) { return; }

  		var next = order.next;
  		var prev = order.prev;

  		if (next) {
  			next.prev = prev;
  		} else {
  			// Already last
  			return;
  		}
  		if (prev) {
  			prev.next = next;
  		} else if (next) {
  			// Update first entry unless this is the
  			// single entry
  			this._drawFirst = next;
  		}

  		order.prev = this._drawLast;
  		this._drawLast.next = order;

  		order.next = null;
  		this._drawLast = order;

  		this._requestRedraw(layer);
  	},

  	_bringToBack: function (layer) {
  		var order = layer._order;

  		if (!order) { return; }

  		var next = order.next;
  		var prev = order.prev;

  		if (prev) {
  			prev.next = next;
  		} else {
  			// Already first
  			return;
  		}
  		if (next) {
  			next.prev = prev;
  		} else if (prev) {
  			// Update last entry unless this is the
  			// single entry
  			this._drawLast = prev;
  		}

  		order.prev = null;

  		order.next = this._drawFirst;
  		this._drawFirst.prev = order;
  		this._drawFirst = order;

  		this._requestRedraw(layer);
  	}
  });

  // @factory L.canvas(options?: Renderer options)
  // Creates a Canvas renderer with the given options.
  function canvas(options) {
  	return Browser.canvas ? new Canvas(options) : null;
  }

  /*
   * Thanks to Dmitry Baranovsky and his Raphael library for inspiration!
   */


  var vmlCreate = (function () {
  	try {
  		document.namespaces.add('lvml', 'urn:schemas-microsoft-com:vml');
  		return function (name) {
  			return document.createElement('<lvml:' + name + ' class="lvml">');
  		};
  	} catch (e) {
  		// Do not return fn from catch block so `e` can be garbage collected
  		// See https://github.com/Leaflet/Leaflet/pull/7279
  	}
  	return function (name) {
  		return document.createElement('<' + name + ' xmlns="urn:schemas-microsoft.com:vml" class="lvml">');
  	};
  })();


  /*
   * @class SVG
   *
   *
   * VML was deprecated in 2012, which means VML functionality exists only for backwards compatibility
   * with old versions of Internet Explorer.
   */

  // mixin to redefine some SVG methods to handle VML syntax which is similar but with some differences
  var vmlMixin = {

  	_initContainer: function () {
  		this._container = create$1('div', 'leaflet-vml-container');
  	},

  	_update: function () {
  		if (this._map._animatingZoom) { return; }
  		Renderer.prototype._update.call(this);
  		this.fire('update');
  	},

  	_initPath: function (layer) {
  		var container = layer._container = vmlCreate('shape');

  		addClass(container, 'leaflet-vml-shape ' + (this.options.className || ''));

  		container.coordsize = '1 1';

  		layer._path = vmlCreate('path');
  		container.appendChild(layer._path);

  		this._updateStyle(layer);
  		this._layers[stamp(layer)] = layer;
  	},

  	_addPath: function (layer) {
  		var container = layer._container;
  		this._container.appendChild(container);

  		if (layer.options.interactive) {
  			layer.addInteractiveTarget(container);
  		}
  	},

  	_removePath: function (layer) {
  		var container = layer._container;
  		remove(container);
  		layer.removeInteractiveTarget(container);
  		delete this._layers[stamp(layer)];
  	},

  	_updateStyle: function (layer) {
  		var stroke = layer._stroke,
  		    fill = layer._fill,
  		    options = layer.options,
  		    container = layer._container;

  		container.stroked = !!options.stroke;
  		container.filled = !!options.fill;

  		if (options.stroke) {
  			if (!stroke) {
  				stroke = layer._stroke = vmlCreate('stroke');
  			}
  			container.appendChild(stroke);
  			stroke.weight = options.weight + 'px';
  			stroke.color = options.color;
  			stroke.opacity = options.opacity;

  			if (options.dashArray) {
  				stroke.dashStyle = isArray(options.dashArray) ?
  				    options.dashArray.join(' ') :
  				    options.dashArray.replace(/( *, *)/g, ' ');
  			} else {
  				stroke.dashStyle = '';
  			}
  			stroke.endcap = options.lineCap.replace('butt', 'flat');
  			stroke.joinstyle = options.lineJoin;

  		} else if (stroke) {
  			container.removeChild(stroke);
  			layer._stroke = null;
  		}

  		if (options.fill) {
  			if (!fill) {
  				fill = layer._fill = vmlCreate('fill');
  			}
  			container.appendChild(fill);
  			fill.color = options.fillColor || options.color;
  			fill.opacity = options.fillOpacity;

  		} else if (fill) {
  			container.removeChild(fill);
  			layer._fill = null;
  		}
  	},

  	_updateCircle: function (layer) {
  		var p = layer._point.round(),
  		    r = Math.round(layer._radius),
  		    r2 = Math.round(layer._radiusY || r);

  		this._setPath(layer, layer._empty() ? 'M0 0' :
  			'AL ' + p.x + ',' + p.y + ' ' + r + ',' + r2 + ' 0,' + (65535 * 360));
  	},

  	_setPath: function (layer, path) {
  		layer._path.v = path;
  	},

  	_bringToFront: function (layer) {
  		toFront(layer._container);
  	},

  	_bringToBack: function (layer) {
  		toBack(layer._container);
  	}
  };

  var create = Browser.vml ? vmlCreate : svgCreate;

  /*
   * @class SVG
   * @inherits Renderer
   * @aka L.SVG
   *
   * Allows vector layers to be displayed with [SVG](https://developer.mozilla.org/docs/Web/SVG).
   * Inherits `Renderer`.
   *
   * Due to [technical limitations](https://caniuse.com/svg), SVG is not
   * available in all web browsers, notably Android 2.x and 3.x.
   *
   * Although SVG is not available on IE7 and IE8, these browsers support
   * [VML](https://en.wikipedia.org/wiki/Vector_Markup_Language)
   * (a now deprecated technology), and the SVG renderer will fall back to VML in
   * this case.
   *
   * @example
   *
   * Use SVG by default for all paths in the map:
   *
   * ```js
   * var map = L.map('map', {
   * 	renderer: L.svg()
   * });
   * ```
   *
   * Use a SVG renderer with extra padding for specific vector geometries:
   *
   * ```js
   * var map = L.map('map');
   * var myRenderer = L.svg({ padding: 0.5 });
   * var line = L.polyline( coordinates, { renderer: myRenderer } );
   * var circle = L.circle( center, { renderer: myRenderer } );
   * ```
   */

  var SVG = Renderer.extend({

  	_initContainer: function () {
  		this._container = create('svg');

  		// makes it possible to click through svg root; we'll reset it back in individual paths
  		this._container.setAttribute('pointer-events', 'none');

  		this._rootGroup = create('g');
  		this._container.appendChild(this._rootGroup);
  	},

  	_destroyContainer: function () {
  		remove(this._container);
  		off(this._container);
  		delete this._container;
  		delete this._rootGroup;
  		delete this._svgSize;
  	},

  	_update: function () {
  		if (this._map._animatingZoom && this._bounds) { return; }

  		Renderer.prototype._update.call(this);

  		var b = this._bounds,
  		    size = b.getSize(),
  		    container = this._container;

  		// set size of svg-container if changed
  		if (!this._svgSize || !this._svgSize.equals(size)) {
  			this._svgSize = size;
  			container.setAttribute('width', size.x);
  			container.setAttribute('height', size.y);
  		}

  		// movement: update container viewBox so that we don't have to change coordinates of individual layers
  		setPosition(container, b.min);
  		container.setAttribute('viewBox', [b.min.x, b.min.y, size.x, size.y].join(' '));

  		this.fire('update');
  	},

  	// methods below are called by vector layers implementations

  	_initPath: function (layer) {
  		var path = layer._path = create('path');

  		// @namespace Path
  		// @option className: String = null
  		// Custom class name set on an element. Only for SVG renderer.
  		if (layer.options.className) {
  			addClass(path, layer.options.className);
  		}

  		if (layer.options.interactive) {
  			addClass(path, 'leaflet-interactive');
  		}

  		this._updateStyle(layer);
  		this._layers[stamp(layer)] = layer;
  	},

  	_addPath: function (layer) {
  		if (!this._rootGroup) { this._initContainer(); }
  		this._rootGroup.appendChild(layer._path);
  		layer.addInteractiveTarget(layer._path);
  	},

  	_removePath: function (layer) {
  		remove(layer._path);
  		layer.removeInteractiveTarget(layer._path);
  		delete this._layers[stamp(layer)];
  	},

  	_updatePath: function (layer) {
  		layer._project();
  		layer._update();
  	},

  	_updateStyle: function (layer) {
  		var path = layer._path,
  		    options = layer.options;

  		if (!path) { return; }

  		if (options.stroke) {
  			path.setAttribute('stroke', options.color);
  			path.setAttribute('stroke-opacity', options.opacity);
  			path.setAttribute('stroke-width', options.weight);
  			path.setAttribute('stroke-linecap', options.lineCap);
  			path.setAttribute('stroke-linejoin', options.lineJoin);

  			if (options.dashArray) {
  				path.setAttribute('stroke-dasharray', options.dashArray);
  			} else {
  				path.removeAttribute('stroke-dasharray');
  			}

  			if (options.dashOffset) {
  				path.setAttribute('stroke-dashoffset', options.dashOffset);
  			} else {
  				path.removeAttribute('stroke-dashoffset');
  			}
  		} else {
  			path.setAttribute('stroke', 'none');
  		}

  		if (options.fill) {
  			path.setAttribute('fill', options.fillColor || options.color);
  			path.setAttribute('fill-opacity', options.fillOpacity);
  			path.setAttribute('fill-rule', options.fillRule || 'evenodd');
  		} else {
  			path.setAttribute('fill', 'none');
  		}
  	},

  	_updatePoly: function (layer, closed) {
  		this._setPath(layer, pointsToPath(layer._parts, closed));
  	},

  	_updateCircle: function (layer) {
  		var p = layer._point,
  		    r = Math.max(Math.round(layer._radius), 1),
  		    r2 = Math.max(Math.round(layer._radiusY), 1) || r,
  		    arc = 'a' + r + ',' + r2 + ' 0 1,0 ';

  		// drawing a circle with two half-arcs
  		var d = layer._empty() ? 'M0 0' :
  			'M' + (p.x - r) + ',' + p.y +
  			arc + (r * 2) + ',0 ' +
  			arc + (-r * 2) + ',0 ';

  		this._setPath(layer, d);
  	},

  	_setPath: function (layer, path) {
  		layer._path.setAttribute('d', path);
  	},

  	// SVG does not have the concept of zIndex so we resort to changing the DOM order of elements
  	_bringToFront: function (layer) {
  		toFront(layer._path);
  	},

  	_bringToBack: function (layer) {
  		toBack(layer._path);
  	}
  });

  if (Browser.vml) {
  	SVG.include(vmlMixin);
  }

  // @namespace SVG
  // @factory L.svg(options?: Renderer options)
  // Creates a SVG renderer with the given options.
  function svg(options) {
  	return Browser.svg || Browser.vml ? new SVG(options) : null;
  }

  Map.include({
  	// @namespace Map; @method getRenderer(layer: Path): Renderer
  	// Returns the instance of `Renderer` that should be used to render the given
  	// `Path`. It will ensure that the `renderer` options of the map and paths
  	// are respected, and that the renderers do exist on the map.
  	getRenderer: function (layer) {
  		// @namespace Path; @option renderer: Renderer
  		// Use this specific instance of `Renderer` for this path. Takes
  		// precedence over the map's [default renderer](#map-renderer).
  		var renderer = layer.options.renderer || this._getPaneRenderer(layer.options.pane) || this.options.renderer || this._renderer;

  		if (!renderer) {
  			renderer = this._renderer = this._createRenderer();
  		}

  		if (!this.hasLayer(renderer)) {
  			this.addLayer(renderer);
  		}
  		return renderer;
  	},

  	_getPaneRenderer: function (name) {
  		if (name === 'overlayPane' || name === undefined) {
  			return false;
  		}

  		var renderer = this._paneRenderers[name];
  		if (renderer === undefined) {
  			renderer = this._createRenderer({pane: name});
  			this._paneRenderers[name] = renderer;
  		}
  		return renderer;
  	},

  	_createRenderer: function (options) {
  		// @namespace Map; @option preferCanvas: Boolean = false
  		// Whether `Path`s should be rendered on a `Canvas` renderer.
  		// By default, all `Path`s are rendered in a `SVG` renderer.
  		return (this.options.preferCanvas && canvas(options)) || svg(options);
  	}
  });

  /*
   * L.Rectangle extends Polygon and creates a rectangle when passed a LatLngBounds object.
   */

  /*
   * @class Rectangle
   * @aka L.Rectangle
   * @inherits Polygon
   *
   * A class for drawing rectangle overlays on a map. Extends `Polygon`.
   *
   * @example
   *
   * ```js
   * // define rectangle geographical bounds
   * var bounds = [[54.559322, -5.767822], [56.1210604, -3.021240]];
   *
   * // create an orange rectangle
   * L.rectangle(bounds, {color: "#ff7800", weight: 1}).addTo(map);
   *
   * // zoom the map to the rectangle bounds
   * map.fitBounds(bounds);
   * ```
   *
   */


  var Rectangle = Polygon.extend({
  	initialize: function (latLngBounds, options) {
  		Polygon.prototype.initialize.call(this, this._boundsToLatLngs(latLngBounds), options);
  	},

  	// @method setBounds(latLngBounds: LatLngBounds): this
  	// Redraws the rectangle with the passed bounds.
  	setBounds: function (latLngBounds) {
  		return this.setLatLngs(this._boundsToLatLngs(latLngBounds));
  	},

  	_boundsToLatLngs: function (latLngBounds) {
  		latLngBounds = toLatLngBounds(latLngBounds);
  		return [
  			latLngBounds.getSouthWest(),
  			latLngBounds.getNorthWest(),
  			latLngBounds.getNorthEast(),
  			latLngBounds.getSouthEast()
  		];
  	}
  });


  // @factory L.rectangle(latLngBounds: LatLngBounds, options?: Polyline options)
  function rectangle(latLngBounds, options) {
  	return new Rectangle(latLngBounds, options);
  }

  SVG.create = create;
  SVG.pointsToPath = pointsToPath;

  GeoJSON.geometryToLayer = geometryToLayer;
  GeoJSON.coordsToLatLng = coordsToLatLng;
  GeoJSON.coordsToLatLngs = coordsToLatLngs;
  GeoJSON.latLngToCoords = latLngToCoords;
  GeoJSON.latLngsToCoords = latLngsToCoords;
  GeoJSON.getFeature = getFeature;
  GeoJSON.asFeature = asFeature;

  /*
   * L.Handler.BoxZoom is used to add shift-drag zoom interaction to the map
   * (zoom to a selected bounding box), enabled by default.
   */

  // @namespace Map
  // @section Interaction Options
  Map.mergeOptions({
  	// @option boxZoom: Boolean = true
  	// Whether the map can be zoomed to a rectangular area specified by
  	// dragging the mouse while pressing the shift key.
  	boxZoom: true
  });

  var BoxZoom = Handler.extend({
  	initialize: function (map) {
  		this._map = map;
  		this._container = map._container;
  		this._pane = map._panes.overlayPane;
  		this._resetStateTimeout = 0;
  		map.on('unload', this._destroy, this);
  	},

  	addHooks: function () {
  		on(this._container, 'mousedown', this._onMouseDown, this);
  	},

  	removeHooks: function () {
  		off(this._container, 'mousedown', this._onMouseDown, this);
  	},

  	moved: function () {
  		return this._moved;
  	},

  	_destroy: function () {
  		remove(this._pane);
  		delete this._pane;
  	},

  	_resetState: function () {
  		this._resetStateTimeout = 0;
  		this._moved = false;
  	},

  	_clearDeferredResetState: function () {
  		if (this._resetStateTimeout !== 0) {
  			clearTimeout(this._resetStateTimeout);
  			this._resetStateTimeout = 0;
  		}
  	},

  	_onMouseDown: function (e) {
  		if (!e.shiftKey || ((e.which !== 1) && (e.button !== 1))) { return false; }

  		// Clear the deferred resetState if it hasn't executed yet, otherwise it
  		// will interrupt the interaction and orphan a box element in the container.
  		this._clearDeferredResetState();
  		this._resetState();

  		disableTextSelection();
  		disableImageDrag();

  		this._startPoint = this._map.mouseEventToContainerPoint(e);

  		on(document, {
  			contextmenu: stop,
  			mousemove: this._onMouseMove,
  			mouseup: this._onMouseUp,
  			keydown: this._onKeyDown
  		}, this);
  	},

  	_onMouseMove: function (e) {
  		if (!this._moved) {
  			this._moved = true;

  			this._box = create$1('div', 'leaflet-zoom-box', this._container);
  			addClass(this._container, 'leaflet-crosshair');

  			this._map.fire('boxzoomstart');
  		}

  		this._point = this._map.mouseEventToContainerPoint(e);

  		var bounds = new Bounds(this._point, this._startPoint),
  		    size = bounds.getSize();

  		setPosition(this._box, bounds.min);

  		this._box.style.width  = size.x + 'px';
  		this._box.style.height = size.y + 'px';
  	},

  	_finish: function () {
  		if (this._moved) {
  			remove(this._box);
  			removeClass(this._container, 'leaflet-crosshair');
  		}

  		enableTextSelection();
  		enableImageDrag();

  		off(document, {
  			contextmenu: stop,
  			mousemove: this._onMouseMove,
  			mouseup: this._onMouseUp,
  			keydown: this._onKeyDown
  		}, this);
  	},

  	_onMouseUp: function (e) {
  		if ((e.which !== 1) && (e.button !== 1)) { return; }

  		this._finish();

  		if (!this._moved) { return; }
  		// Postpone to next JS tick so internal click event handling
  		// still see it as "moved".
  		this._clearDeferredResetState();
  		this._resetStateTimeout = setTimeout(bind(this._resetState, this), 0);

  		var bounds = new LatLngBounds(
  		        this._map.containerPointToLatLng(this._startPoint),
  		        this._map.containerPointToLatLng(this._point));

  		this._map
  			.fitBounds(bounds)
  			.fire('boxzoomend', {boxZoomBounds: bounds});
  	},

  	_onKeyDown: function (e) {
  		if (e.keyCode === 27) {
  			this._finish();
  			this._clearDeferredResetState();
  			this._resetState();
  		}
  	}
  });

  // @section Handlers
  // @property boxZoom: Handler
  // Box (shift-drag with mouse) zoom handler.
  Map.addInitHook('addHandler', 'boxZoom', BoxZoom);

  /*
   * L.Handler.DoubleClickZoom is used to handle double-click zoom on the map, enabled by default.
   */

  // @namespace Map
  // @section Interaction Options

  Map.mergeOptions({
  	// @option doubleClickZoom: Boolean|String = true
  	// Whether the map can be zoomed in by double clicking on it and
  	// zoomed out by double clicking while holding shift. If passed
  	// `'center'`, double-click zoom will zoom to the center of the
  	//  view regardless of where the mouse was.
  	doubleClickZoom: true
  });

  var DoubleClickZoom = Handler.extend({
  	addHooks: function () {
  		this._map.on('dblclick', this._onDoubleClick, this);
  	},

  	removeHooks: function () {
  		this._map.off('dblclick', this._onDoubleClick, this);
  	},

  	_onDoubleClick: function (e) {
  		var map = this._map,
  		    oldZoom = map.getZoom(),
  		    delta = map.options.zoomDelta,
  		    zoom = e.originalEvent.shiftKey ? oldZoom - delta : oldZoom + delta;

  		if (map.options.doubleClickZoom === 'center') {
  			map.setZoom(zoom);
  		} else {
  			map.setZoomAround(e.containerPoint, zoom);
  		}
  	}
  });

  // @section Handlers
  //
  // Map properties include interaction handlers that allow you to control
  // interaction behavior in runtime, enabling or disabling certain features such
  // as dragging or touch zoom (see `Handler` methods). For example:
  //
  // ```js
  // map.doubleClickZoom.disable();
  // ```
  //
  // @property doubleClickZoom: Handler
  // Double click zoom handler.
  Map.addInitHook('addHandler', 'doubleClickZoom', DoubleClickZoom);

  /*
   * L.Handler.MapDrag is used to make the map draggable (with panning inertia), enabled by default.
   */

  // @namespace Map
  // @section Interaction Options
  Map.mergeOptions({
  	// @option dragging: Boolean = true
  	// Whether the map is draggable with mouse/touch or not.
  	dragging: true,

  	// @section Panning Inertia Options
  	// @option inertia: Boolean = *
  	// If enabled, panning of the map will have an inertia effect where
  	// the map builds momentum while dragging and continues moving in
  	// the same direction for some time. Feels especially nice on touch
  	// devices. Enabled by default.
  	inertia: true,

  	// @option inertiaDeceleration: Number = 3000
  	// The rate with which the inertial movement slows down, in pixels/second².
  	inertiaDeceleration: 3400, // px/s^2

  	// @option inertiaMaxSpeed: Number = Infinity
  	// Max speed of the inertial movement, in pixels/second.
  	inertiaMaxSpeed: Infinity, // px/s

  	// @option easeLinearity: Number = 0.2
  	easeLinearity: 0.2,

  	// TODO refactor, move to CRS
  	// @option worldCopyJump: Boolean = false
  	// With this option enabled, the map tracks when you pan to another "copy"
  	// of the world and seamlessly jumps to the original one so that all overlays
  	// like markers and vector layers are still visible.
  	worldCopyJump: false,

  	// @option maxBoundsViscosity: Number = 0.0
  	// If `maxBounds` is set, this option will control how solid the bounds
  	// are when dragging the map around. The default value of `0.0` allows the
  	// user to drag outside the bounds at normal speed, higher values will
  	// slow down map dragging outside bounds, and `1.0` makes the bounds fully
  	// solid, preventing the user from dragging outside the bounds.
  	maxBoundsViscosity: 0.0
  });

  var Drag = Handler.extend({
  	addHooks: function () {
  		if (!this._draggable) {
  			var map = this._map;

  			this._draggable = new Draggable(map._mapPane, map._container);

  			this._draggable.on({
  				dragstart: this._onDragStart,
  				drag: this._onDrag,
  				dragend: this._onDragEnd
  			}, this);

  			this._draggable.on('predrag', this._onPreDragLimit, this);
  			if (map.options.worldCopyJump) {
  				this._draggable.on('predrag', this._onPreDragWrap, this);
  				map.on('zoomend', this._onZoomEnd, this);

  				map.whenReady(this._onZoomEnd, this);
  			}
  		}
  		addClass(this._map._container, 'leaflet-grab leaflet-touch-drag');
  		this._draggable.enable();
  		this._positions = [];
  		this._times = [];
  	},

  	removeHooks: function () {
  		removeClass(this._map._container, 'leaflet-grab');
  		removeClass(this._map._container, 'leaflet-touch-drag');
  		this._draggable.disable();
  	},

  	moved: function () {
  		return this._draggable && this._draggable._moved;
  	},

  	moving: function () {
  		return this._draggable && this._draggable._moving;
  	},

  	_onDragStart: function () {
  		var map = this._map;

  		map._stop();
  		if (this._map.options.maxBounds && this._map.options.maxBoundsViscosity) {
  			var bounds = toLatLngBounds(this._map.options.maxBounds);

  			this._offsetLimit = toBounds(
  				this._map.latLngToContainerPoint(bounds.getNorthWest()).multiplyBy(-1),
  				this._map.latLngToContainerPoint(bounds.getSouthEast()).multiplyBy(-1)
  					.add(this._map.getSize()));

  			this._viscosity = Math.min(1.0, Math.max(0.0, this._map.options.maxBoundsViscosity));
  		} else {
  			this._offsetLimit = null;
  		}

  		map
  		    .fire('movestart')
  		    .fire('dragstart');

  		if (map.options.inertia) {
  			this._positions = [];
  			this._times = [];
  		}
  	},

  	_onDrag: function (e) {
  		if (this._map.options.inertia) {
  			var time = this._lastTime = +new Date(),
  			    pos = this._lastPos = this._draggable._absPos || this._draggable._newPos;

  			this._positions.push(pos);
  			this._times.push(time);

  			this._prunePositions(time);
  		}

  		this._map
  		    .fire('move', e)
  		    .fire('drag', e);
  	},

  	_prunePositions: function (time) {
  		while (this._positions.length > 1 && time - this._times[0] > 50) {
  			this._positions.shift();
  			this._times.shift();
  		}
  	},

  	_onZoomEnd: function () {
  		var pxCenter = this._map.getSize().divideBy(2),
  		    pxWorldCenter = this._map.latLngToLayerPoint([0, 0]);

  		this._initialWorldOffset = pxWorldCenter.subtract(pxCenter).x;
  		this._worldWidth = this._map.getPixelWorldBounds().getSize().x;
  	},

  	_viscousLimit: function (value, threshold) {
  		return value - (value - threshold) * this._viscosity;
  	},

  	_onPreDragLimit: function () {
  		if (!this._viscosity || !this._offsetLimit) { return; }

  		var offset = this._draggable._newPos.subtract(this._draggable._startPos);

  		var limit = this._offsetLimit;
  		if (offset.x < limit.min.x) { offset.x = this._viscousLimit(offset.x, limit.min.x); }
  		if (offset.y < limit.min.y) { offset.y = this._viscousLimit(offset.y, limit.min.y); }
  		if (offset.x > limit.max.x) { offset.x = this._viscousLimit(offset.x, limit.max.x); }
  		if (offset.y > limit.max.y) { offset.y = this._viscousLimit(offset.y, limit.max.y); }

  		this._draggable._newPos = this._draggable._startPos.add(offset);
  	},

  	_onPreDragWrap: function () {
  		// TODO refactor to be able to adjust map pane position after zoom
  		var worldWidth = this._worldWidth,
  		    halfWidth = Math.round(worldWidth / 2),
  		    dx = this._initialWorldOffset,
  		    x = this._draggable._newPos.x,
  		    newX1 = (x - halfWidth + dx) % worldWidth + halfWidth - dx,
  		    newX2 = (x + halfWidth + dx) % worldWidth - halfWidth - dx,
  		    newX = Math.abs(newX1 + dx) < Math.abs(newX2 + dx) ? newX1 : newX2;

  		this._draggable._absPos = this._draggable._newPos.clone();
  		this._draggable._newPos.x = newX;
  	},

  	_onDragEnd: function (e) {
  		var map = this._map,
  		    options = map.options,

  		    noInertia = !options.inertia || e.noInertia || this._times.length < 2;

  		map.fire('dragend', e);

  		if (noInertia) {
  			map.fire('moveend');

  		} else {
  			this._prunePositions(+new Date());

  			var direction = this._lastPos.subtract(this._positions[0]),
  			    duration = (this._lastTime - this._times[0]) / 1000,
  			    ease = options.easeLinearity,

  			    speedVector = direction.multiplyBy(ease / duration),
  			    speed = speedVector.distanceTo([0, 0]),

  			    limitedSpeed = Math.min(options.inertiaMaxSpeed, speed),
  			    limitedSpeedVector = speedVector.multiplyBy(limitedSpeed / speed),

  			    decelerationDuration = limitedSpeed / (options.inertiaDeceleration * ease),
  			    offset = limitedSpeedVector.multiplyBy(-decelerationDuration / 2).round();

  			if (!offset.x && !offset.y) {
  				map.fire('moveend');

  			} else {
  				offset = map._limitOffset(offset, map.options.maxBounds);

  				requestAnimFrame(function () {
  					map.panBy(offset, {
  						duration: decelerationDuration,
  						easeLinearity: ease,
  						noMoveStart: true,
  						animate: true
  					});
  				});
  			}
  		}
  	}
  });

  // @section Handlers
  // @property dragging: Handler
  // Map dragging handler (by both mouse and touch).
  Map.addInitHook('addHandler', 'dragging', Drag);

  /*
   * L.Map.Keyboard is handling keyboard interaction with the map, enabled by default.
   */

  // @namespace Map
  // @section Keyboard Navigation Options
  Map.mergeOptions({
  	// @option keyboard: Boolean = true
  	// Makes the map focusable and allows users to navigate the map with keyboard
  	// arrows and `+`/`-` keys.
  	keyboard: true,

  	// @option keyboardPanDelta: Number = 80
  	// Amount of pixels to pan when pressing an arrow key.
  	keyboardPanDelta: 80
  });

  var Keyboard = Handler.extend({

  	keyCodes: {
  		left:    [37],
  		right:   [39],
  		down:    [40],
  		up:      [38],
  		zoomIn:  [187, 107, 61, 171],
  		zoomOut: [189, 109, 54, 173]
  	},

  	initialize: function (map) {
  		this._map = map;

  		this._setPanDelta(map.options.keyboardPanDelta);
  		this._setZoomDelta(map.options.zoomDelta);
  	},

  	addHooks: function () {
  		var container = this._map._container;

  		// make the container focusable by tabbing
  		if (container.tabIndex <= 0) {
  			container.tabIndex = '0';
  		}

  		on(container, {
  			focus: this._onFocus,
  			blur: this._onBlur,
  			mousedown: this._onMouseDown
  		}, this);

  		this._map.on({
  			focus: this._addHooks,
  			blur: this._removeHooks
  		}, this);
  	},

  	removeHooks: function () {
  		this._removeHooks();

  		off(this._map._container, {
  			focus: this._onFocus,
  			blur: this._onBlur,
  			mousedown: this._onMouseDown
  		}, this);

  		this._map.off({
  			focus: this._addHooks,
  			blur: this._removeHooks
  		}, this);
  	},

  	_onMouseDown: function () {
  		if (this._focused) { return; }

  		var body = document.body,
  		    docEl = document.documentElement,
  		    top = body.scrollTop || docEl.scrollTop,
  		    left = body.scrollLeft || docEl.scrollLeft;

  		this._map._container.focus();

  		window.scrollTo(left, top);
  	},

  	_onFocus: function () {
  		this._focused = true;
  		this._map.fire('focus');
  	},

  	_onBlur: function () {
  		this._focused = false;
  		this._map.fire('blur');
  	},

  	_setPanDelta: function (panDelta) {
  		var keys = this._panKeys = {},
  		    codes = this.keyCodes,
  		    i, len;

  		for (i = 0, len = codes.left.length; i < len; i++) {
  			keys[codes.left[i]] = [-1 * panDelta, 0];
  		}
  		for (i = 0, len = codes.right.length; i < len; i++) {
  			keys[codes.right[i]] = [panDelta, 0];
  		}
  		for (i = 0, len = codes.down.length; i < len; i++) {
  			keys[codes.down[i]] = [0, panDelta];
  		}
  		for (i = 0, len = codes.up.length; i < len; i++) {
  			keys[codes.up[i]] = [0, -1 * panDelta];
  		}
  	},

  	_setZoomDelta: function (zoomDelta) {
  		var keys = this._zoomKeys = {},
  		    codes = this.keyCodes,
  		    i, len;

  		for (i = 0, len = codes.zoomIn.length; i < len; i++) {
  			keys[codes.zoomIn[i]] = zoomDelta;
  		}
  		for (i = 0, len = codes.zoomOut.length; i < len; i++) {
  			keys[codes.zoomOut[i]] = -zoomDelta;
  		}
  	},

  	_addHooks: function () {
  		on(document, 'keydown', this._onKeyDown, this);
  	},

  	_removeHooks: function () {
  		off(document, 'keydown', this._onKeyDown, this);
  	},

  	_onKeyDown: function (e) {
  		if (e.altKey || e.ctrlKey || e.metaKey) { return; }

  		var key = e.keyCode,
  		    map = this._map,
  		    offset;

  		if (key in this._panKeys) {
  			if (!map._panAnim || !map._panAnim._inProgress) {
  				offset = this._panKeys[key];
  				if (e.shiftKey) {
  					offset = toPoint(offset).multiplyBy(3);
  				}

  				if (map.options.maxBounds) {
  					offset = map._limitOffset(toPoint(offset), map.options.maxBounds);
  				}

  				if (map.options.worldCopyJump) {
  					var newLatLng = map.wrapLatLng(map.unproject(map.project(map.getCenter()).add(offset)));
  					map.panTo(newLatLng);
  				} else {
  					map.panBy(offset);
  				}
  			}
  		} else if (key in this._zoomKeys) {
  			map.setZoom(map.getZoom() + (e.shiftKey ? 3 : 1) * this._zoomKeys[key]);

  		} else if (key === 27 && map._popup && map._popup.options.closeOnEscapeKey) {
  			map.closePopup();

  		} else {
  			return;
  		}

  		stop(e);
  	}
  });

  // @section Handlers
  // @section Handlers
  // @property keyboard: Handler
  // Keyboard navigation handler.
  Map.addInitHook('addHandler', 'keyboard', Keyboard);

  /*
   * L.Handler.ScrollWheelZoom is used by L.Map to enable mouse scroll wheel zoom on the map.
   */

  // @namespace Map
  // @section Interaction Options
  Map.mergeOptions({
  	// @section Mouse wheel options
  	// @option scrollWheelZoom: Boolean|String = true
  	// Whether the map can be zoomed by using the mouse wheel. If passed `'center'`,
  	// it will zoom to the center of the view regardless of where the mouse was.
  	scrollWheelZoom: true,

  	// @option wheelDebounceTime: Number = 40
  	// Limits the rate at which a wheel can fire (in milliseconds). By default
  	// user can't zoom via wheel more often than once per 40 ms.
  	wheelDebounceTime: 40,

  	// @option wheelPxPerZoomLevel: Number = 60
  	// How many scroll pixels (as reported by [L.DomEvent.getWheelDelta](#domevent-getwheeldelta))
  	// mean a change of one full zoom level. Smaller values will make wheel-zooming
  	// faster (and vice versa).
  	wheelPxPerZoomLevel: 60
  });

  var ScrollWheelZoom = Handler.extend({
  	addHooks: function () {
  		on(this._map._container, 'wheel', this._onWheelScroll, this);

  		this._delta = 0;
  	},

  	removeHooks: function () {
  		off(this._map._container, 'wheel', this._onWheelScroll, this);
  	},

  	_onWheelScroll: function (e) {
  		var delta = getWheelDelta(e);

  		var debounce = this._map.options.wheelDebounceTime;

  		this._delta += delta;
  		this._lastMousePos = this._map.mouseEventToContainerPoint(e);

  		if (!this._startTime) {
  			this._startTime = +new Date();
  		}

  		var left = Math.max(debounce - (+new Date() - this._startTime), 0);

  		clearTimeout(this._timer);
  		this._timer = setTimeout(bind(this._performZoom, this), left);

  		stop(e);
  	},

  	_performZoom: function () {
  		var map = this._map,
  		    zoom = map.getZoom(),
  		    snap = this._map.options.zoomSnap || 0;

  		map._stop(); // stop panning and fly animations if any

  		// map the delta with a sigmoid function to -4..4 range leaning on -1..1
  		var d2 = this._delta / (this._map.options.wheelPxPerZoomLevel * 4),
  		    d3 = 4 * Math.log(2 / (1 + Math.exp(-Math.abs(d2)))) / Math.LN2,
  		    d4 = snap ? Math.ceil(d3 / snap) * snap : d3,
  		    delta = map._limitZoom(zoom + (this._delta > 0 ? d4 : -d4)) - zoom;

  		this._delta = 0;
  		this._startTime = null;

  		if (!delta) { return; }

  		if (map.options.scrollWheelZoom === 'center') {
  			map.setZoom(zoom + delta);
  		} else {
  			map.setZoomAround(this._lastMousePos, zoom + delta);
  		}
  	}
  });

  // @section Handlers
  // @property scrollWheelZoom: Handler
  // Scroll wheel zoom handler.
  Map.addInitHook('addHandler', 'scrollWheelZoom', ScrollWheelZoom);

  /*
   * L.Map.TapHold is used to simulate `contextmenu` event on long hold,
   * which otherwise is not fired by mobile Safari.
   */

  var tapHoldDelay = 600;

  // @namespace Map
  // @section Interaction Options
  Map.mergeOptions({
  	// @section Touch interaction options
  	// @option tapHold: Boolean
  	// Enables simulation of `contextmenu` event, default is `true` for mobile Safari.
  	tapHold: Browser.touchNative && Browser.safari && Browser.mobile,

  	// @option tapTolerance: Number = 15
  	// The max number of pixels a user can shift his finger during touch
  	// for it to be considered a valid tap.
  	tapTolerance: 15
  });

  var TapHold = Handler.extend({
  	addHooks: function () {
  		on(this._map._container, 'touchstart', this._onDown, this);
  	},

  	removeHooks: function () {
  		off(this._map._container, 'touchstart', this._onDown, this);
  	},

  	_onDown: function (e) {
  		clearTimeout(this._holdTimeout);
  		if (e.touches.length !== 1) { return; }

  		var first = e.touches[0];
  		this._startPos = this._newPos = new Point(first.clientX, first.clientY);

  		this._holdTimeout = setTimeout(bind(function () {
  			this._cancel();
  			if (!this._isTapValid()) { return; }

  			// prevent simulated mouse events https://w3c.github.io/touch-events/#mouse-events
  			on(document, 'touchend', preventDefault);
  			on(document, 'touchend touchcancel', this._cancelClickPrevent);
  			this._simulateEvent('contextmenu', first);
  		}, this), tapHoldDelay);

  		on(document, 'touchend touchcancel contextmenu', this._cancel, this);
  		on(document, 'touchmove', this._onMove, this);
  	},

  	_cancelClickPrevent: function cancelClickPrevent() {
  		off(document, 'touchend', preventDefault);
  		off(document, 'touchend touchcancel', cancelClickPrevent);
  	},

  	_cancel: function () {
  		clearTimeout(this._holdTimeout);
  		off(document, 'touchend touchcancel contextmenu', this._cancel, this);
  		off(document, 'touchmove', this._onMove, this);
  	},

  	_onMove: function (e) {
  		var first = e.touches[0];
  		this._newPos = new Point(first.clientX, first.clientY);
  	},

  	_isTapValid: function () {
  		return this._newPos.distanceTo(this._startPos) <= this._map.options.tapTolerance;
  	},

  	_simulateEvent: function (type, e) {
  		var simulatedEvent = new MouseEvent(type, {
  			bubbles: true,
  			cancelable: true,
  			view: window,
  			// detail: 1,
  			screenX: e.screenX,
  			screenY: e.screenY,
  			clientX: e.clientX,
  			clientY: e.clientY,
  			// button: 2,
  			// buttons: 2
  		});

  		simulatedEvent._simulated = true;

  		e.target.dispatchEvent(simulatedEvent);
  	}
  });

  // @section Handlers
  // @property tapHold: Handler
  // Long tap handler to simulate `contextmenu` event (useful in mobile Safari).
  Map.addInitHook('addHandler', 'tapHold', TapHold);

  /*
   * L.Handler.TouchZoom is used by L.Map to add pinch zoom on supported mobile browsers.
   */

  // @namespace Map
  // @section Interaction Options
  Map.mergeOptions({
  	// @section Touch interaction options
  	// @option touchZoom: Boolean|String = *
  	// Whether the map can be zoomed by touch-dragging with two fingers. If
  	// passed `'center'`, it will zoom to the center of the view regardless of
  	// where the touch events (fingers) were. Enabled for touch-capable web
  	// browsers.
  	touchZoom: Browser.touch,

  	// @option bounceAtZoomLimits: Boolean = true
  	// Set it to false if you don't want the map to zoom beyond min/max zoom
  	// and then bounce back when pinch-zooming.
  	bounceAtZoomLimits: true
  });

  var TouchZoom = Handler.extend({
  	addHooks: function () {
  		addClass(this._map._container, 'leaflet-touch-zoom');
  		on(this._map._container, 'touchstart', this._onTouchStart, this);
  	},

  	removeHooks: function () {
  		removeClass(this._map._container, 'leaflet-touch-zoom');
  		off(this._map._container, 'touchstart', this._onTouchStart, this);
  	},

  	_onTouchStart: function (e) {
  		var map = this._map;
  		if (!e.touches || e.touches.length !== 2 || map._animatingZoom || this._zooming) { return; }

  		var p1 = map.mouseEventToContainerPoint(e.touches[0]),
  		    p2 = map.mouseEventToContainerPoint(e.touches[1]);

  		this._centerPoint = map.getSize()._divideBy(2);
  		this._startLatLng = map.containerPointToLatLng(this._centerPoint);
  		if (map.options.touchZoom !== 'center') {
  			this._pinchStartLatLng = map.containerPointToLatLng(p1.add(p2)._divideBy(2));
  		}

  		this._startDist = p1.distanceTo(p2);
  		this._startZoom = map.getZoom();

  		this._moved = false;
  		this._zooming = true;

  		map._stop();

  		on(document, 'touchmove', this._onTouchMove, this);
  		on(document, 'touchend touchcancel', this._onTouchEnd, this);

  		preventDefault(e);
  	},

  	_onTouchMove: function (e) {
  		if (!e.touches || e.touches.length !== 2 || !this._zooming) { return; }

  		var map = this._map,
  		    p1 = map.mouseEventToContainerPoint(e.touches[0]),
  		    p2 = map.mouseEventToContainerPoint(e.touches[1]),
  		    scale = p1.distanceTo(p2) / this._startDist;

  		this._zoom = map.getScaleZoom(scale, this._startZoom);

  		if (!map.options.bounceAtZoomLimits && (
  			(this._zoom < map.getMinZoom() && scale < 1) ||
  			(this._zoom > map.getMaxZoom() && scale > 1))) {
  			this._zoom = map._limitZoom(this._zoom);
  		}

  		if (map.options.touchZoom === 'center') {
  			this._center = this._startLatLng;
  			if (scale === 1) { return; }
  		} else {
  			// Get delta from pinch to center, so centerLatLng is delta applied to initial pinchLatLng
  			var delta = p1._add(p2)._divideBy(2)._subtract(this._centerPoint);
  			if (scale === 1 && delta.x === 0 && delta.y === 0) { return; }
  			this._center = map.unproject(map.project(this._pinchStartLatLng, this._zoom).subtract(delta), this._zoom);
  		}

  		if (!this._moved) {
  			map._moveStart(true, false);
  			this._moved = true;
  		}

  		cancelAnimFrame(this._animRequest);

  		var moveFn = bind(map._move, map, this._center, this._zoom, {pinch: true, round: false}, undefined);
  		this._animRequest = requestAnimFrame(moveFn, this, true);

  		preventDefault(e);
  	},

  	_onTouchEnd: function () {
  		if (!this._moved || !this._zooming) {
  			this._zooming = false;
  			return;
  		}

  		this._zooming = false;
  		cancelAnimFrame(this._animRequest);

  		off(document, 'touchmove', this._onTouchMove, this);
  		off(document, 'touchend touchcancel', this._onTouchEnd, this);

  		// Pinch updates GridLayers' levels only when zoomSnap is off, so zoomSnap becomes noUpdate.
  		if (this._map.options.zoomAnimation) {
  			this._map._animateZoom(this._center, this._map._limitZoom(this._zoom), true, this._map.options.zoomSnap);
  		} else {
  			this._map._resetView(this._center, this._map._limitZoom(this._zoom));
  		}
  	}
  });

  // @section Handlers
  // @property touchZoom: Handler
  // Touch zoom handler.
  Map.addInitHook('addHandler', 'touchZoom', TouchZoom);

  Map.BoxZoom = BoxZoom;
  Map.DoubleClickZoom = DoubleClickZoom;
  Map.Drag = Drag;
  Map.Keyboard = Keyboard;
  Map.ScrollWheelZoom = ScrollWheelZoom;
  Map.TapHold = TapHold;
  Map.TouchZoom = TouchZoom;

  exports.Bounds = Bounds;
  exports.Browser = Browser;
  exports.CRS = CRS;
  exports.Canvas = Canvas;
  exports.Circle = Circle;
  exports.CircleMarker = CircleMarker;
  exports.Class = Class;
  exports.Control = Control;
  exports.DivIcon = DivIcon;
  exports.DivOverlay = DivOverlay;
  exports.DomEvent = DomEvent;
  exports.DomUtil = DomUtil;
  exports.Draggable = Draggable;
  exports.Evented = Evented;
  exports.FeatureGroup = FeatureGroup;
  exports.GeoJSON = GeoJSON;
  exports.GridLayer = GridLayer;
  exports.Handler = Handler;
  exports.Icon = Icon;
  exports.ImageOverlay = ImageOverlay;
  exports.LatLng = LatLng;
  exports.LatLngBounds = LatLngBounds;
  exports.Layer = Layer;
  exports.LayerGroup = LayerGroup;
  exports.LineUtil = LineUtil;
  exports.Map = Map;
  exports.Marker = Marker;
  exports.Mixin = Mixin;
  exports.Path = Path;
  exports.Point = Point;
  exports.PolyUtil = PolyUtil;
  exports.Polygon = Polygon;
  exports.Polyline = Polyline;
  exports.Popup = Popup;
  exports.PosAnimation = PosAnimation;
  exports.Projection = index;
  exports.Rectangle = Rectangle;
  exports.Renderer = Renderer;
  exports.SVG = SVG;
  exports.SVGOverlay = SVGOverlay;
  exports.TileLayer = TileLayer;
  exports.Tooltip = Tooltip;
  exports.Transformation = Transformation;
  exports.Util = Util;
  exports.VideoOverlay = VideoOverlay;
  exports.bind = bind;
  exports.bounds = toBounds;
  exports.canvas = canvas;
  exports.circle = circle;
  exports.circleMarker = circleMarker;
  exports.control = control;
  exports.divIcon = divIcon;
  exports.extend = extend;
  exports.featureGroup = featureGroup;
  exports.geoJSON = geoJSON;
  exports.geoJson = geoJson;
  exports.gridLayer = gridLayer;
  exports.icon = icon;
  exports.imageOverlay = imageOverlay;
  exports.latLng = toLatLng;
  exports.latLngBounds = toLatLngBounds;
  exports.layerGroup = layerGroup;
  exports.map = createMap;
  exports.marker = marker;
  exports.point = toPoint;
  exports.polygon = polygon;
  exports.polyline = polyline;
  exports.popup = popup;
  exports.rectangle = rectangle;
  exports.setOptions = setOptions;
  exports.stamp = stamp;
  exports.svg = svg;
  exports.svgOverlay = svgOverlay;
  exports.tileLayer = tileLayer;
  exports.tooltip = tooltip;
  exports.transformation = toTransformation;
  exports.version = version;
  exports.videoOverlay = videoOverlay;

  var oldL = window.L;
  exports.noConflict = function() {
  	window.L = oldL;
  	return this;
  }
  // Always export us to window global (see #2364)
  

}));


;
!function(e,t){"object"==typeof exports&&"undefined"!=typeof module?t(exports):"function"==typeof define&&define.amd?define(["exports"],t):t(((e=e||self).Leaflet=e.Leaflet||{},e.Leaflet.markercluster={}))}(this,function(e){"use strict";var t=L.MarkerClusterGroup=L.FeatureGroup.extend({options:{maxClusterRadius:80,iconCreateFunction:null,clusterPane:L.Marker.prototype.options.pane,spiderfyOnEveryZoom:!1,spiderfyOnMaxZoom:!0,showCoverageOnHover:!0,zoomToBoundsOnClick:!0,singleMarkerMode:!1,disableClusteringAtZoom:null,removeOutsideVisibleBounds:!0,animate:!0,animateAddingMarkers:!1,spiderfyShapePositions:null,spiderfyDistanceMultiplier:1,spiderLegPolylineOptions:{weight:1.5,color:"#222",opacity:.5},chunkedLoading:!1,chunkInterval:200,chunkDelay:50,chunkProgress:null,polygonOptions:{}},initialize:function(e){L.Util.setOptions(this,e),this.options.iconCreateFunction||(this.options.iconCreateFunction=this._defaultIconCreateFunction),this._featureGroup=L.featureGroup(),this._featureGroup.addEventParent(this),this._nonPointGroup=L.featureGroup(),this._nonPointGroup.addEventParent(this),this._inZoomAnimation=0,this._needsClustering=[],this._needsRemoving=[],this._currentShownBounds=null,this._queue=[],this._childMarkerEventHandlers={dragstart:this._childMarkerDragStart,move:this._childMarkerMoved,dragend:this._childMarkerDragEnd};var t=L.DomUtil.TRANSITION&&this.options.animate;L.extend(this,t?this._withAnimation:this._noAnimation),this._markerCluster=t?L.MarkerCluster:L.MarkerClusterNonAnimated},addLayer:function(e){if(e instanceof L.LayerGroup)return this.addLayers([e]);if(!e.getLatLng)return this._nonPointGroup.addLayer(e),this.fire("layeradd",{layer:e}),this;if(!this._map)return this._needsClustering.push(e),this.fire("layeradd",{layer:e}),this;if(this.hasLayer(e))return this;this._unspiderfy&&this._unspiderfy(),this._addLayer(e,this._maxZoom),this.fire("layeradd",{layer:e}),this._topClusterLevel._recalculateBounds(),this._refreshClustersIcons();var t=e,i=this._zoom;if(e.__parent)for(;t.__parent._zoom>=i;)t=t.__parent;return this._currentShownBounds.contains(t.getLatLng())&&(this.options.animateAddingMarkers?this._animationAddLayer(e,t):this._animationAddLayerNonAnimated(e,t)),this},removeLayer:function(e){return e instanceof L.LayerGroup?this.removeLayers([e]):(e.getLatLng?this._map?e.__parent&&(this._unspiderfy&&(this._unspiderfy(),this._unspiderfyLayer(e)),this._removeLayer(e,!0),this.fire("layerremove",{layer:e}),this._topClusterLevel._recalculateBounds(),this._refreshClustersIcons(),e.off(this._childMarkerEventHandlers,this),this._featureGroup.hasLayer(e)&&(this._featureGroup.removeLayer(e),e.clusterShow&&e.clusterShow())):(!this._arraySplice(this._needsClustering,e)&&this.hasLayer(e)&&this._needsRemoving.push({layer:e,latlng:e._latlng}),this.fire("layerremove",{layer:e})):(this._nonPointGroup.removeLayer(e),this.fire("layerremove",{layer:e})),this)},addLayers:function(n,s){if(!L.Util.isArray(n))return this.addLayer(n);var o,a=this._featureGroup,h=this._nonPointGroup,l=this.options.chunkedLoading,u=this.options.chunkInterval,_=this.options.chunkProgress,d=n.length,p=0,c=!0;if(this._map){var f=(new Date).getTime(),m=L.bind(function(){var e=(new Date).getTime();for(this._map&&this._unspiderfy&&this._unspiderfy();p<d;p++){if(l&&p%200==0){var t=(new Date).getTime()-e;if(u<t)break}if((o=n[p])instanceof L.LayerGroup)c&&(n=n.slice(),c=!1),this._extractNonGroupLayers(o,n),d=n.length;else if(o.getLatLng){if(!this.hasLayer(o)&&(this._addLayer(o,this._maxZoom),s||this.fire("layeradd",{layer:o}),o.__parent&&2===o.__parent.getChildCount())){var i=o.__parent.getAllChildMarkers(),r=i[0]===o?i[1]:i[0];a.removeLayer(r)}}else h.addLayer(o),s||this.fire("layeradd",{layer:o})}_&&_(p,d,(new Date).getTime()-f),p===d?(this._topClusterLevel._recalculateBounds(),this._refreshClustersIcons(),this._topClusterLevel._recursivelyAddChildrenToMap(null,this._zoom,this._currentShownBounds)):setTimeout(m,this.options.chunkDelay)},this);m()}else for(var e=this._needsClustering;p<d;p++)(o=n[p])instanceof L.LayerGroup?(c&&(n=n.slice(),c=!1),this._extractNonGroupLayers(o,n),d=n.length):o.getLatLng?this.hasLayer(o)||e.push(o):h.addLayer(o);return this},removeLayers:function(e){var t,i,r=e.length,n=this._featureGroup,s=this._nonPointGroup,o=!0;if(!this._map){for(t=0;t<r;t++)(i=e[t])instanceof L.LayerGroup?(o&&(e=e.slice(),o=!1),this._extractNonGroupLayers(i,e),r=e.length):(this._arraySplice(this._needsClustering,i),s.removeLayer(i),this.hasLayer(i)&&this._needsRemoving.push({layer:i,latlng:i._latlng}),this.fire("layerremove",{layer:i}));return this}if(this._unspiderfy){this._unspiderfy();var a=e.slice(),h=r;for(t=0;t<h;t++)(i=a[t])instanceof L.LayerGroup?(this._extractNonGroupLayers(i,a),h=a.length):this._unspiderfyLayer(i)}for(t=0;t<r;t++)(i=e[t])instanceof L.LayerGroup?(o&&(e=e.slice(),o=!1),this._extractNonGroupLayers(i,e),r=e.length):i.__parent?(this._removeLayer(i,!0,!0),this.fire("layerremove",{layer:i}),n.hasLayer(i)&&(n.removeLayer(i),i.clusterShow&&i.clusterShow())):(s.removeLayer(i),this.fire("layerremove",{layer:i}));return this._topClusterLevel._recalculateBounds(),this._refreshClustersIcons(),this._topClusterLevel._recursivelyAddChildrenToMap(null,this._zoom,this._currentShownBounds),this},clearLayers:function(){return this._map||(this._needsClustering=[],this._needsRemoving=[],delete this._gridClusters,delete this._gridUnclustered),this._noanimationUnspiderfy&&this._noanimationUnspiderfy(),this._featureGroup.clearLayers(),this._nonPointGroup.clearLayers(),this.eachLayer(function(e){e.off(this._childMarkerEventHandlers,this),delete e.__parent},this),this._map&&this._generateInitialClusters(),this},getBounds:function(){var e=new L.LatLngBounds;this._topClusterLevel&&e.extend(this._topClusterLevel._bounds);for(var t=this._needsClustering.length-1;0<=t;t--)e.extend(this._needsClustering[t].getLatLng());return e.extend(this._nonPointGroup.getBounds()),e},eachLayer:function(e,t){var i,r,n,s=this._needsClustering.slice(),o=this._needsRemoving;for(this._topClusterLevel&&this._topClusterLevel.getAllChildMarkers(s),r=s.length-1;0<=r;r--){for(i=!0,n=o.length-1;0<=n;n--)if(o[n].layer===s[r]){i=!1;break}i&&e.call(t,s[r])}this._nonPointGroup.eachLayer(e,t)},getLayers:function(){var t=[];return this.eachLayer(function(e){t.push(e)}),t},getLayer:function(t){var i=null;return t=parseInt(t,10),this.eachLayer(function(e){L.stamp(e)===t&&(i=e)}),i},hasLayer:function(e){if(!e)return!1;var t,i=this._needsClustering;for(t=i.length-1;0<=t;t--)if(i[t]===e)return!0;for(t=(i=this._needsRemoving).length-1;0<=t;t--)if(i[t].layer===e)return!1;return!(!e.__parent||e.__parent._group!==this)||this._nonPointGroup.hasLayer(e)},zoomToShowLayer:function(e,t){var i=this._map;"function"!=typeof t&&(t=function(){});var r=function(){!i.hasLayer(e)&&!i.hasLayer(e.__parent)||this._inZoomAnimation||(this._map.off("moveend",r,this),this.off("animationend",r,this),i.hasLayer(e)?t():e.__parent._icon&&(this.once("spiderfied",t,this),e.__parent.spiderfy()))};e._icon&&this._map.getBounds().contains(e.getLatLng())?t():e.__parent._zoom<Math.round(this._map._zoom)?(this._map.on("moveend",r,this),this._map.panTo(e.getLatLng())):(this._map.on("moveend",r,this),this.on("animationend",r,this),e.__parent.zoomToBounds())},onAdd:function(e){var t,i,r;if(this._map=e,!isFinite(this._map.getMaxZoom()))throw"Map has no maxZoom specified";for(this._featureGroup.addTo(e),this._nonPointGroup.addTo(e),this._gridClusters||this._generateInitialClusters(),this._maxLat=e.options.crs.projection.MAX_LATITUDE,t=0,i=this._needsRemoving.length;t<i;t++)(r=this._needsRemoving[t]).newlatlng=r.layer._latlng,r.layer._latlng=r.latlng;for(t=0,i=this._needsRemoving.length;t<i;t++)r=this._needsRemoving[t],this._removeLayer(r.layer,!0),r.layer._latlng=r.newlatlng;this._needsRemoving=[],this._zoom=Math.round(this._map._zoom),this._currentShownBounds=this._getExpandedVisibleBounds(),this._map.on("zoomend",this._zoomEnd,this),this._map.on("moveend",this._moveEnd,this),this._spiderfierOnAdd&&this._spiderfierOnAdd(),this._bindEvents(),i=this._needsClustering,this._needsClustering=[],this.addLayers(i,!0)},onRemove:function(e){e.off("zoomend",this._zoomEnd,this),e.off("moveend",this._moveEnd,this),this._unbindEvents(),this._map._mapPane.className=this._map._mapPane.className.replace(" leaflet-cluster-anim",""),this._spiderfierOnRemove&&this._spiderfierOnRemove(),delete this._maxLat,this._hideCoverage(),this._featureGroup.remove(),this._nonPointGroup.remove(),this._featureGroup.clearLayers(),this._map=null},getVisibleParent:function(e){for(var t=e;t&&!t._icon;)t=t.__parent;return t||null},_arraySplice:function(e,t){for(var i=e.length-1;0<=i;i--)if(e[i]===t)return e.splice(i,1),!0},_removeFromGridUnclustered:function(e,t){for(var i=this._map,r=this._gridUnclustered,n=Math.floor(this._map.getMinZoom());n<=t&&r[t].removeObject(e,i.project(e.getLatLng(),t));t--);},_childMarkerDragStart:function(e){e.target.__dragStart=e.target._latlng},_childMarkerMoved:function(e){if(!this._ignoreMove&&!e.target.__dragStart){var t=e.target._popup&&e.target._popup.isOpen();this._moveChild(e.target,e.oldLatLng,e.latlng),t&&e.target.openPopup()}},_moveChild:function(e,t,i){e._latlng=t,this.removeLayer(e),e._latlng=i,this.addLayer(e)},_childMarkerDragEnd:function(e){var t=e.target.__dragStart;delete e.target.__dragStart,t&&this._moveChild(e.target,t,e.target._latlng)},_removeLayer:function(e,t,i){var r=this._gridClusters,n=this._gridUnclustered,s=this._featureGroup,o=this._map,a=Math.floor(this._map.getMinZoom());t&&this._removeFromGridUnclustered(e,this._maxZoom);var h,l=e.__parent,u=l._markers;for(this._arraySplice(u,e);l&&(l._childCount--,l._boundsNeedUpdate=!0,!(l._zoom<a));)t&&l._childCount<=1?(h=l._markers[0]===e?l._markers[1]:l._markers[0],r[l._zoom].removeObject(l,o.project(l._cLatLng,l._zoom)),n[l._zoom].addObject(h,o.project(h.getLatLng(),l._zoom)),this._arraySplice(l.__parent._childClusters,l),l.__parent._markers.push(h),h.__parent=l.__parent,l._icon&&(s.removeLayer(l),i||s.addLayer(h))):l._iconNeedsUpdate=!0,l=l.__parent;delete e.__parent},_isOrIsParent:function(e,t){for(;t;){if(e===t)return!0;t=t.parentNode}return!1},fire:function(e,t,i){if(t&&t.layer instanceof L.MarkerCluster){if(t.originalEvent&&this._isOrIsParent(t.layer._icon,t.originalEvent.relatedTarget))return;e="cluster"+e}L.FeatureGroup.prototype.fire.call(this,e,t,i)},listens:function(e,t){return L.FeatureGroup.prototype.listens.call(this,e,t)||L.FeatureGroup.prototype.listens.call(this,"cluster"+e,t)},_defaultIconCreateFunction:function(e){var t=e.getChildCount(),i=" marker-cluster-";return i+=t<10?"small":t<100?"medium":"large",new L.DivIcon({html:"<div><span>"+t+"</span></div>",className:"marker-cluster"+i,iconSize:new L.Point(40,40)})},_bindEvents:function(){var e=this._map,t=this.options.spiderfyOnMaxZoom,i=this.options.showCoverageOnHover,r=this.options.zoomToBoundsOnClick,n=this.options.spiderfyOnEveryZoom;(t||r||n)&&this.on("clusterclick clusterkeypress",this._zoomOrSpiderfy,this),i&&(this.on("clustermouseover",this._showCoverage,this),this.on("clustermouseout",this._hideCoverage,this),e.on("zoomend",this._hideCoverage,this))},_zoomOrSpiderfy:function(e){var t=e.layer,i=t;if("clusterkeypress"!==e.type||!e.originalEvent||13===e.originalEvent.keyCode){for(;1===i._childClusters.length;)i=i._childClusters[0];i._zoom===this._maxZoom&&i._childCount===t._childCount&&this.options.spiderfyOnMaxZoom?t.spiderfy():this.options.zoomToBoundsOnClick&&t.zoomToBounds(),this.options.spiderfyOnEveryZoom&&t.spiderfy(),e.originalEvent&&13===e.originalEvent.keyCode&&this._map._container.focus()}},_showCoverage:function(e){var t=this._map;this._inZoomAnimation||(this._shownPolygon&&t.removeLayer(this._shownPolygon),2<e.layer.getChildCount()&&e.layer!==this._spiderfied&&(this._shownPolygon=new L.Polygon(e.layer.getConvexHull(),this.options.polygonOptions),t.addLayer(this._shownPolygon)))},_hideCoverage:function(){this._shownPolygon&&(this._map.removeLayer(this._shownPolygon),this._shownPolygon=null)},_unbindEvents:function(){var e=this.options.spiderfyOnMaxZoom,t=this.options.showCoverageOnHover,i=this.options.zoomToBoundsOnClick,r=this.options.spiderfyOnEveryZoom,n=this._map;(e||i||r)&&this.off("clusterclick clusterkeypress",this._zoomOrSpiderfy,this),t&&(this.off("clustermouseover",this._showCoverage,this),this.off("clustermouseout",this._hideCoverage,this),n.off("zoomend",this._hideCoverage,this))},_zoomEnd:function(){this._map&&(this._mergeSplitClusters(),this._zoom=Math.round(this._map._zoom),this._currentShownBounds=this._getExpandedVisibleBounds())},_moveEnd:function(){if(!this._inZoomAnimation){var e=this._getExpandedVisibleBounds();this._topClusterLevel._recursivelyRemoveChildrenFromMap(this._currentShownBounds,Math.floor(this._map.getMinZoom()),this._zoom,e),this._topClusterLevel._recursivelyAddChildrenToMap(null,Math.round(this._map._zoom),e),this._currentShownBounds=e}},_generateInitialClusters:function(){var e=Math.ceil(this._map.getMaxZoom()),t=Math.floor(this._map.getMinZoom()),i=this.options.maxClusterRadius,r=i;"function"!=typeof i&&(r=function(){return i}),null!==this.options.disableClusteringAtZoom&&(e=this.options.disableClusteringAtZoom-1),this._maxZoom=e,this._gridClusters={},this._gridUnclustered={};for(var n=e;t<=n;n--)this._gridClusters[n]=new L.DistanceGrid(r(n)),this._gridUnclustered[n]=new L.DistanceGrid(r(n));this._topClusterLevel=new this._markerCluster(this,t-1)},_addLayer:function(e,t){var i,r,n=this._gridClusters,s=this._gridUnclustered,o=Math.floor(this._map.getMinZoom());for(this.options.singleMarkerMode&&this._overrideMarkerIcon(e),e.on(this._childMarkerEventHandlers,this);o<=t;t--){i=this._map.project(e.getLatLng(),t);var a=n[t].getNearObject(i);if(a)return a._addChild(e),void(e.__parent=a);if(a=s[t].getNearObject(i)){var h=a.__parent;h&&this._removeLayer(a,!1);var l=new this._markerCluster(this,t,a,e);n[t].addObject(l,this._map.project(l._cLatLng,t)),a.__parent=l;var u=e.__parent=l;for(r=t-1;r>h._zoom;r--)u=new this._markerCluster(this,r,u),n[r].addObject(u,this._map.project(a.getLatLng(),r));return h._addChild(u),void this._removeFromGridUnclustered(a,t)}s[t].addObject(e,i)}this._topClusterLevel._addChild(e),e.__parent=this._topClusterLevel},_refreshClustersIcons:function(){this._featureGroup.eachLayer(function(e){e instanceof L.MarkerCluster&&e._iconNeedsUpdate&&e._updateIcon()})},_enqueue:function(e){this._queue.push(e),this._queueTimeout||(this._queueTimeout=setTimeout(L.bind(this._processQueue,this),300))},_processQueue:function(){for(var e=0;e<this._queue.length;e++)this._queue[e].call(this);this._queue.length=0,clearTimeout(this._queueTimeout),this._queueTimeout=null},_mergeSplitClusters:function(){var e=Math.round(this._map._zoom);this._processQueue(),this._zoom<e&&this._currentShownBounds.intersects(this._getExpandedVisibleBounds())?(this._animationStart(),this._topClusterLevel._recursivelyRemoveChildrenFromMap(this._currentShownBounds,Math.floor(this._map.getMinZoom()),this._zoom,this._getExpandedVisibleBounds()),this._animationZoomIn(this._zoom,e)):this._zoom>e?(this._animationStart(),this._animationZoomOut(this._zoom,e)):this._moveEnd()},_getExpandedVisibleBounds:function(){return this.options.removeOutsideVisibleBounds?L.Browser.mobile?this._checkBoundsMaxLat(this._map.getBounds()):this._checkBoundsMaxLat(this._map.getBounds().pad(1)):this._mapBoundsInfinite},_checkBoundsMaxLat:function(e){var t=this._maxLat;return void 0!==t&&(e.getNorth()>=t&&(e._northEast.lat=1/0),e.getSouth()<=-t&&(e._southWest.lat=-1/0)),e},_animationAddLayerNonAnimated:function(e,t){if(t===e)this._featureGroup.addLayer(e);else if(2===t._childCount){t._addToMap();var i=t.getAllChildMarkers();this._featureGroup.removeLayer(i[0]),this._featureGroup.removeLayer(i[1])}else t._updateIcon()},_extractNonGroupLayers:function(e,t){var i,r=e.getLayers(),n=0;for(t=t||[];n<r.length;n++)(i=r[n])instanceof L.LayerGroup?this._extractNonGroupLayers(i,t):t.push(i);return t},_overrideMarkerIcon:function(e){return e.options.icon=this.options.iconCreateFunction({getChildCount:function(){return 1},getAllChildMarkers:function(){return[e]}})}});L.MarkerClusterGroup.include({_mapBoundsInfinite:new L.LatLngBounds(new L.LatLng(-1/0,-1/0),new L.LatLng(1/0,1/0))}),L.MarkerClusterGroup.include({_noAnimation:{_animationStart:function(){},_animationZoomIn:function(e,t){this._topClusterLevel._recursivelyRemoveChildrenFromMap(this._currentShownBounds,Math.floor(this._map.getMinZoom()),e),this._topClusterLevel._recursivelyAddChildrenToMap(null,t,this._getExpandedVisibleBounds()),this.fire("animationend")},_animationZoomOut:function(e,t){this._topClusterLevel._recursivelyRemoveChildrenFromMap(this._currentShownBounds,Math.floor(this._map.getMinZoom()),e),this._topClusterLevel._recursivelyAddChildrenToMap(null,t,this._getExpandedVisibleBounds()),this.fire("animationend")},_animationAddLayer:function(e,t){this._animationAddLayerNonAnimated(e,t)}},_withAnimation:{_animationStart:function(){this._map._mapPane.className+=" leaflet-cluster-anim",this._inZoomAnimation++},_animationZoomIn:function(n,s){var o,a=this._getExpandedVisibleBounds(),h=this._featureGroup,e=Math.floor(this._map.getMinZoom());this._ignoreMove=!0,this._topClusterLevel._recursively(a,n,e,function(e){var t,i=e._latlng,r=e._markers;for(a.contains(i)||(i=null),e._isSingleParent()&&n+1===s?(h.removeLayer(e),e._recursivelyAddChildrenToMap(null,s,a)):(e.clusterHide(),e._recursivelyAddChildrenToMap(i,s,a)),o=r.length-1;0<=o;o--)t=r[o],a.contains(t._latlng)||h.removeLayer(t)}),this._forceLayout(),this._topClusterLevel._recursivelyBecomeVisible(a,s),h.eachLayer(function(e){e instanceof L.MarkerCluster||!e._icon||e.clusterShow()}),this._topClusterLevel._recursively(a,n,s,function(e){e._recursivelyRestoreChildPositions(s)}),this._ignoreMove=!1,this._enqueue(function(){this._topClusterLevel._recursively(a,n,e,function(e){h.removeLayer(e),e.clusterShow()}),this._animationEnd()})},_animationZoomOut:function(e,t){this._animationZoomOutSingle(this._topClusterLevel,e-1,t),this._topClusterLevel._recursivelyAddChildrenToMap(null,t,this._getExpandedVisibleBounds()),this._topClusterLevel._recursivelyRemoveChildrenFromMap(this._currentShownBounds,Math.floor(this._map.getMinZoom()),e,this._getExpandedVisibleBounds())},_animationAddLayer:function(e,t){var i=this,r=this._featureGroup;r.addLayer(e),t!==e&&(2<t._childCount?(t._updateIcon(),this._forceLayout(),this._animationStart(),e._setPos(this._map.latLngToLayerPoint(t.getLatLng())),e.clusterHide(),this._enqueue(function(){r.removeLayer(e),e.clusterShow(),i._animationEnd()})):(this._forceLayout(),i._animationStart(),i._animationZoomOutSingle(t,this._map.getMaxZoom(),this._zoom)))}},_animationZoomOutSingle:function(t,i,r){var n=this._getExpandedVisibleBounds(),s=Math.floor(this._map.getMinZoom());t._recursivelyAnimateChildrenInAndAddSelfToMap(n,s,i+1,r);var o=this;this._forceLayout(),t._recursivelyBecomeVisible(n,r),this._enqueue(function(){if(1===t._childCount){var e=t._markers[0];this._ignoreMove=!0,e.setLatLng(e.getLatLng()),this._ignoreMove=!1,e.clusterShow&&e.clusterShow()}else t._recursively(n,r,s,function(e){e._recursivelyRemoveChildrenFromMap(n,s,i+1)});o._animationEnd()})},_animationEnd:function(){this._map&&(this._map._mapPane.className=this._map._mapPane.className.replace(" leaflet-cluster-anim","")),this._inZoomAnimation--,this.fire("animationend")},_forceLayout:function(){L.Util.falseFn(document.body.offsetWidth)}}),L.markerClusterGroup=function(e){return new L.MarkerClusterGroup(e)};var i=L.MarkerCluster=L.Marker.extend({options:L.Icon.prototype.options,initialize:function(e,t,i,r){L.Marker.prototype.initialize.call(this,i?i._cLatLng||i.getLatLng():new L.LatLng(0,0),{icon:this,pane:e.options.clusterPane}),this._group=e,this._zoom=t,this._markers=[],this._childClusters=[],this._childCount=0,this._iconNeedsUpdate=!0,this._boundsNeedUpdate=!0,this._bounds=new L.LatLngBounds,i&&this._addChild(i),r&&this._addChild(r)},getAllChildMarkers:function(e,t){e=e||[];for(var i=this._childClusters.length-1;0<=i;i--)this._childClusters[i].getAllChildMarkers(e,t);for(var r=this._markers.length-1;0<=r;r--)t&&this._markers[r].__dragStart||e.push(this._markers[r]);return e},getChildCount:function(){return this._childCount},zoomToBounds:function(e){for(var t,i=this._childClusters.slice(),r=this._group._map,n=r.getBoundsZoom(this._bounds),s=this._zoom+1,o=r.getZoom();0<i.length&&s<n;){s++;var a=[];for(t=0;t<i.length;t++)a=a.concat(i[t]._childClusters);i=a}s<n?this._group._map.setView(this._latlng,s):n<=o?this._group._map.setView(this._latlng,o+1):this._group._map.fitBounds(this._bounds,e)},getBounds:function(){var e=new L.LatLngBounds;return e.extend(this._bounds),e},_updateIcon:function(){this._iconNeedsUpdate=!0,this._icon&&this.setIcon(this)},createIcon:function(){return this._iconNeedsUpdate&&(this._iconObj=this._group.options.iconCreateFunction(this),this._iconNeedsUpdate=!1),this._iconObj.createIcon()},createShadow:function(){return this._iconObj.createShadow()},_addChild:function(e,t){this._iconNeedsUpdate=!0,this._boundsNeedUpdate=!0,this._setClusterCenter(e),e instanceof L.MarkerCluster?(t||(this._childClusters.push(e),e.__parent=this),this._childCount+=e._childCount):(t||this._markers.push(e),this._childCount++),this.__parent&&this.__parent._addChild(e,!0)},_setClusterCenter:function(e){this._cLatLng||(this._cLatLng=e._cLatLng||e._latlng)},_resetBounds:function(){var e=this._bounds;e._southWest&&(e._southWest.lat=1/0,e._southWest.lng=1/0),e._northEast&&(e._northEast.lat=-1/0,e._northEast.lng=-1/0)},_recalculateBounds:function(){var e,t,i,r,n=this._markers,s=this._childClusters,o=0,a=0,h=this._childCount;if(0!==h){for(this._resetBounds(),e=0;e<n.length;e++)i=n[e]._latlng,this._bounds.extend(i),o+=i.lat,a+=i.lng;for(e=0;e<s.length;e++)(t=s[e])._boundsNeedUpdate&&t._recalculateBounds(),this._bounds.extend(t._bounds),i=t._wLatLng,r=t._childCount,o+=i.lat*r,a+=i.lng*r;this._latlng=this._wLatLng=new L.LatLng(o/h,a/h),this._boundsNeedUpdate=!1}},_addToMap:function(e){e&&(this._backupLatlng=this._latlng,this.setLatLng(e)),this._group._featureGroup.addLayer(this)},_recursivelyAnimateChildrenIn:function(e,n,t){this._recursively(e,this._group._map.getMinZoom(),t-1,function(e){var t,i,r=e._markers;for(t=r.length-1;0<=t;t--)(i=r[t])._icon&&(i._setPos(n),i.clusterHide())},function(e){var t,i,r=e._childClusters;for(t=r.length-1;0<=t;t--)(i=r[t])._icon&&(i._setPos(n),i.clusterHide())})},_recursivelyAnimateChildrenInAndAddSelfToMap:function(t,i,r,n){this._recursively(t,n,i,function(e){e._recursivelyAnimateChildrenIn(t,e._group._map.latLngToLayerPoint(e.getLatLng()).round(),r),e._isSingleParent()&&r-1===n?(e.clusterShow(),e._recursivelyRemoveChildrenFromMap(t,i,r)):e.clusterHide(),e._addToMap()})},_recursivelyBecomeVisible:function(e,t){this._recursively(e,this._group._map.getMinZoom(),t,null,function(e){e.clusterShow()})},_recursivelyAddChildrenToMap:function(r,n,s){this._recursively(s,this._group._map.getMinZoom()-1,n,function(e){if(n!==e._zoom)for(var t=e._markers.length-1;0<=t;t--){var i=e._markers[t];s.contains(i._latlng)&&(r&&(i._backupLatlng=i.getLatLng(),i.setLatLng(r),i.clusterHide&&i.clusterHide()),e._group._featureGroup.addLayer(i))}},function(e){e._addToMap(r)})},_recursivelyRestoreChildPositions:function(e){for(var t=this._markers.length-1;0<=t;t--){var i=this._markers[t];i._backupLatlng&&(i.setLatLng(i._backupLatlng),delete i._backupLatlng)}if(e-1===this._zoom)for(var r=this._childClusters.length-1;0<=r;r--)this._childClusters[r]._restorePosition();else for(var n=this._childClusters.length-1;0<=n;n--)this._childClusters[n]._recursivelyRestoreChildPositions(e)},_restorePosition:function(){this._backupLatlng&&(this.setLatLng(this._backupLatlng),delete this._backupLatlng)},_recursivelyRemoveChildrenFromMap:function(e,t,i,r){var n,s;this._recursively(e,t-1,i-1,function(e){for(s=e._markers.length-1;0<=s;s--)n=e._markers[s],r&&r.contains(n._latlng)||(e._group._featureGroup.removeLayer(n),n.clusterShow&&n.clusterShow())},function(e){for(s=e._childClusters.length-1;0<=s;s--)n=e._childClusters[s],r&&r.contains(n._latlng)||(e._group._featureGroup.removeLayer(n),n.clusterShow&&n.clusterShow())})},_recursively:function(e,t,i,r,n){var s,o,a=this._childClusters,h=this._zoom;if(t<=h&&(r&&r(this),n&&h===i&&n(this)),h<t||h<i)for(s=a.length-1;0<=s;s--)(o=a[s])._boundsNeedUpdate&&o._recalculateBounds(),e.intersects(o._bounds)&&o._recursively(e,t,i,r,n)},_isSingleParent:function(){return 0<this._childClusters.length&&this._childClusters[0]._childCount===this._childCount}});L.Marker.include({clusterHide:function(){var e=this.options.opacity;return this.setOpacity(0),this.options.opacity=e,this},clusterShow:function(){return this.setOpacity(this.options.opacity)}}),L.DistanceGrid=function(e){this._cellSize=e,this._sqCellSize=e*e,this._grid={},this._objectPoint={}},L.DistanceGrid.prototype={addObject:function(e,t){var i=this._getCoord(t.x),r=this._getCoord(t.y),n=this._grid,s=n[r]=n[r]||{},o=s[i]=s[i]||[],a=L.Util.stamp(e);this._objectPoint[a]=t,o.push(e)},updateObject:function(e,t){this.removeObject(e),this.addObject(e,t)},removeObject:function(e,t){var i,r,n=this._getCoord(t.x),s=this._getCoord(t.y),o=this._grid,a=o[s]=o[s]||{},h=a[n]=a[n]||[];for(delete this._objectPoint[L.Util.stamp(e)],i=0,r=h.length;i<r;i++)if(h[i]===e)return h.splice(i,1),1===r&&delete a[n],!0},eachObject:function(e,t){var i,r,n,s,o,a,h=this._grid;for(i in h)for(r in o=h[i])for(n=0,s=(a=o[r]).length;n<s;n++)e.call(t,a[n])&&(n--,s--)},getNearObject:function(e){var t,i,r,n,s,o,a,h,l=this._getCoord(e.x),u=this._getCoord(e.y),_=this._objectPoint,d=this._sqCellSize,p=null;for(t=u-1;t<=u+1;t++)if(n=this._grid[t])for(i=l-1;i<=l+1;i++)if(s=n[i])for(r=0,o=s.length;r<o;r++)a=s[r],((h=this._sqDist(_[L.Util.stamp(a)],e))<d||h<=d&&null===p)&&(d=h,p=a);return p},_getCoord:function(e){var t=Math.floor(e/this._cellSize);return isFinite(t)?t:e},_sqDist:function(e,t){var i=t.x-e.x,r=t.y-e.y;return i*i+r*r}},L.QuickHull={getDistant:function(e,t){var i=t[1].lat-t[0].lat;return(t[0].lng-t[1].lng)*(e.lat-t[0].lat)+i*(e.lng-t[0].lng)},findMostDistantPointFromBaseLine:function(e,t){var i,r,n,s=0,o=null,a=[];for(i=t.length-1;0<=i;i--)r=t[i],0<(n=this.getDistant(r,e))&&(a.push(r),s<n&&(s=n,o=r));return{maxPoint:o,newPoints:a}},buildConvexHull:function(e,t){var i=[],r=this.findMostDistantPointFromBaseLine(e,t);return r.maxPoint?i=(i=i.concat(this.buildConvexHull([e[0],r.maxPoint],r.newPoints))).concat(this.buildConvexHull([r.maxPoint,e[1]],r.newPoints)):[e[0]]},getConvexHull:function(e){var t,i=!1,r=!1,n=!1,s=!1,o=null,a=null,h=null,l=null,u=null,_=null;for(t=e.length-1;0<=t;t--){var d=e[t];(!1===i||d.lat>i)&&(i=(o=d).lat),(!1===r||d.lat<r)&&(r=(a=d).lat),(!1===n||d.lng>n)&&(n=(h=d).lng),(!1===s||d.lng<s)&&(s=(l=d).lng)}return u=r!==i?(_=a,o):(_=l,h),[].concat(this.buildConvexHull([_,u],e),this.buildConvexHull([u,_],e))}},L.MarkerCluster.include({getConvexHull:function(){var e,t,i=this.getAllChildMarkers(),r=[];for(t=i.length-1;0<=t;t--)e=i[t].getLatLng(),r.push(e);return L.QuickHull.getConvexHull(r)}}),L.MarkerCluster.include({_2PI:2*Math.PI,_circleFootSeparation:25,_circleStartAngle:0,_spiralFootSeparation:28,_spiralLengthStart:11,_spiralLengthFactor:5,_circleSpiralSwitchover:9,spiderfy:function(){if(this._group._spiderfied!==this&&!this._group._inZoomAnimation){var e,t=this.getAllChildMarkers(null,!0),i=this._group._map.latLngToLayerPoint(this._latlng);this._group._unspiderfy(),e=(this._group._spiderfied=this)._group.options.spiderfyShapePositions?this._group.options.spiderfyShapePositions(t.length,i):t.length>=this._circleSpiralSwitchover?this._generatePointsSpiral(t.length,i):(i.y+=10,this._generatePointsCircle(t.length,i)),this._animationSpiderfy(t,e)}},unspiderfy:function(e){this._group._inZoomAnimation||(this._animationUnspiderfy(e),this._group._spiderfied=null)},_generatePointsCircle:function(e,t){var i,r,n=this._group.options.spiderfyDistanceMultiplier*this._circleFootSeparation*(2+e)/this._2PI,s=this._2PI/e,o=[];for(n=Math.max(n,35),o.length=e,i=0;i<e;i++)r=this._circleStartAngle+i*s,o[i]=new L.Point(t.x+n*Math.cos(r),t.y+n*Math.sin(r))._round();return o},_generatePointsSpiral:function(e,t){var i,r=this._group.options.spiderfyDistanceMultiplier,n=r*this._spiralLengthStart,s=r*this._spiralFootSeparation,o=r*this._spiralLengthFactor*this._2PI,a=0,h=[];for(i=h.length=e;0<=i;i--)i<e&&(h[i]=new L.Point(t.x+n*Math.cos(a),t.y+n*Math.sin(a))._round()),n+=o/(a+=s/n+5e-4*i);return h},_noanimationUnspiderfy:function(){var e,t,i=this._group,r=i._map,n=i._featureGroup,s=this.getAllChildMarkers(null,!0);for(i._ignoreMove=!0,this.setOpacity(1),t=s.length-1;0<=t;t--)e=s[t],n.removeLayer(e),e._preSpiderfyLatlng&&(e.setLatLng(e._preSpiderfyLatlng),delete e._preSpiderfyLatlng),e.setZIndexOffset&&e.setZIndexOffset(0),e._spiderLeg&&(r.removeLayer(e._spiderLeg),delete e._spiderLeg);i.fire("unspiderfied",{cluster:this,markers:s}),i._ignoreMove=!1,i._spiderfied=null}}),L.MarkerClusterNonAnimated=L.MarkerCluster.extend({_animationSpiderfy:function(e,t){var i,r,n,s,o=this._group,a=o._map,h=o._featureGroup,l=this._group.options.spiderLegPolylineOptions;for(o._ignoreMove=!0,i=0;i<e.length;i++)s=a.layerPointToLatLng(t[i]),r=e[i],n=new L.Polyline([this._latlng,s],l),a.addLayer(n),r._spiderLeg=n,r._preSpiderfyLatlng=r._latlng,r.setLatLng(s),r.setZIndexOffset&&r.setZIndexOffset(1e6),h.addLayer(r);this.setOpacity(.3),o._ignoreMove=!1,o.fire("spiderfied",{cluster:this,markers:e})},_animationUnspiderfy:function(){this._noanimationUnspiderfy()}}),L.MarkerCluster.include({_animationSpiderfy:function(e,t){var i,r,n,s,o,a,h=this,l=this._group,u=l._map,_=l._featureGroup,d=this._latlng,p=u.latLngToLayerPoint(d),c=L.Path.SVG,f=L.extend({},this._group.options.spiderLegPolylineOptions),m=f.opacity;for(void 0===m&&(m=L.MarkerClusterGroup.prototype.options.spiderLegPolylineOptions.opacity),c?(f.opacity=0,f.className=(f.className||"")+" leaflet-cluster-spider-leg"):f.opacity=m,l._ignoreMove=!0,i=0;i<e.length;i++)r=e[i],a=u.layerPointToLatLng(t[i]),n=new L.Polyline([d,a],f),u.addLayer(n),r._spiderLeg=n,c&&(o=(s=n._path).getTotalLength()+.1,s.style.strokeDasharray=o,s.style.strokeDashoffset=o),r.setZIndexOffset&&r.setZIndexOffset(1e6),r.clusterHide&&r.clusterHide(),_.addLayer(r),r._setPos&&r._setPos(p);for(l._forceLayout(),l._animationStart(),i=e.length-1;0<=i;i--)a=u.layerPointToLatLng(t[i]),(r=e[i])._preSpiderfyLatlng=r._latlng,r.setLatLng(a),r.clusterShow&&r.clusterShow(),c&&((s=(n=r._spiderLeg)._path).style.strokeDashoffset=0,n.setStyle({opacity:m}));this.setOpacity(.3),l._ignoreMove=!1,setTimeout(function(){l._animationEnd(),l.fire("spiderfied",{cluster:h,markers:e})},200)},_animationUnspiderfy:function(e){var t,i,r,n,s,o,a=this,h=this._group,l=h._map,u=h._featureGroup,_=e?l._latLngToNewLayerPoint(this._latlng,e.zoom,e.center):l.latLngToLayerPoint(this._latlng),d=this.getAllChildMarkers(null,!0),p=L.Path.SVG;for(h._ignoreMove=!0,h._animationStart(),this.setOpacity(1),i=d.length-1;0<=i;i--)(t=d[i])._preSpiderfyLatlng&&(t.closePopup(),t.setLatLng(t._preSpiderfyLatlng),delete t._preSpiderfyLatlng,o=!0,t._setPos&&(t._setPos(_),o=!1),t.clusterHide&&(t.clusterHide(),o=!1),o&&u.removeLayer(t),p&&(s=(n=(r=t._spiderLeg)._path).getTotalLength()+.1,n.style.strokeDashoffset=s,r.setStyle({opacity:0})));h._ignoreMove=!1,setTimeout(function(){var e=0;for(i=d.length-1;0<=i;i--)(t=d[i])._spiderLeg&&e++;for(i=d.length-1;0<=i;i--)(t=d[i])._spiderLeg&&(t.clusterShow&&t.clusterShow(),t.setZIndexOffset&&t.setZIndexOffset(0),1<e&&u.removeLayer(t),l.removeLayer(t._spiderLeg),delete t._spiderLeg);h._animationEnd(),h.fire("unspiderfied",{cluster:a,markers:d})},200)}}),L.MarkerClusterGroup.include({_spiderfied:null,unspiderfy:function(){this._unspiderfy.apply(this,arguments)},_spiderfierOnAdd:function(){this._map.on("click",this._unspiderfyWrapper,this),this._map.options.zoomAnimation&&this._map.on("zoomstart",this._unspiderfyZoomStart,this),this._map.on("zoomend",this._noanimationUnspiderfy,this),L.Browser.touch||this._map.getRenderer(this)},_spiderfierOnRemove:function(){this._map.off("click",this._unspiderfyWrapper,this),this._map.off("zoomstart",this._unspiderfyZoomStart,this),this._map.off("zoomanim",this._unspiderfyZoomAnim,this),this._map.off("zoomend",this._noanimationUnspiderfy,this),this._noanimationUnspiderfy()},_unspiderfyZoomStart:function(){this._map&&this._map.on("zoomanim",this._unspiderfyZoomAnim,this)},_unspiderfyZoomAnim:function(e){L.DomUtil.hasClass(this._map._mapPane,"leaflet-touching")||(this._map.off("zoomanim",this._unspiderfyZoomAnim,this),this._unspiderfy(e))},_unspiderfyWrapper:function(){this._unspiderfy()},_unspiderfy:function(e){this._spiderfied&&this._spiderfied.unspiderfy(e)},_noanimationUnspiderfy:function(){this._spiderfied&&this._spiderfied._noanimationUnspiderfy()},_unspiderfyLayer:function(e){e._spiderLeg&&(this._featureGroup.removeLayer(e),e.clusterShow&&e.clusterShow(),e.setZIndexOffset&&e.setZIndexOffset(0),this._map.removeLayer(e._spiderLeg),delete e._spiderLeg)}}),L.MarkerClusterGroup.include({refreshClusters:function(e){return e?e instanceof L.MarkerClusterGroup?e=e._topClusterLevel.getAllChildMarkers():e instanceof L.LayerGroup?e=e._layers:e instanceof L.MarkerCluster?e=e.getAllChildMarkers():e instanceof L.Marker&&(e=[e]):e=this._topClusterLevel.getAllChildMarkers(),this._flagParentsIconsNeedUpdate(e),this._refreshClustersIcons(),this.options.singleMarkerMode&&this._refreshSingleMarkerModeMarkers(e),this},_flagParentsIconsNeedUpdate:function(e){var t,i;for(t in e)for(i=e[t].__parent;i;)i._iconNeedsUpdate=!0,i=i.__parent},_refreshSingleMarkerModeMarkers:function(e){var t,i;for(t in e)i=e[t],this.hasLayer(i)&&i.setIcon(this._overrideMarkerIcon(i))}}),L.Marker.include({refreshIconOptions:function(e,t){var i=this.options.icon;return L.setOptions(i,e),this.setIcon(i),t&&this.__parent&&this.__parent._group.refreshClusters(this),this}}),e.MarkerClusterGroup=t,e.MarkerCluster=i,Object.defineProperty(e,"__esModule",{value:!0})});

;
/*
 (c) 2014, Vladimir Agafonkin
 simpleheat, a tiny JavaScript library for drawing heatmaps with Canvas
 https://github.com/mourner/simpleheat
*/
!function(){"use strict";function t(i){return this instanceof t?(this._canvas=i="string"==typeof i?document.getElementById(i):i,this._ctx=i.getContext("2d"),this._width=i.width,this._height=i.height,this._max=1,void this.clear()):new t(i)}t.prototype={defaultRadius:25,defaultGradient:{.4:"blue",.6:"cyan",.7:"lime",.8:"yellow",1:"red"},data:function(t,i){return this._data=t,this},max:function(t){return this._max=t,this},add:function(t){return this._data.push(t),this},clear:function(){return this._data=[],this},radius:function(t,i){i=i||15;var a=this._circle=document.createElement("canvas"),s=a.getContext("2d"),e=this._r=t+i;return a.width=a.height=2*e,s.shadowOffsetX=s.shadowOffsetY=200,s.shadowBlur=i,s.shadowColor="black",s.beginPath(),s.arc(e-200,e-200,t,0,2*Math.PI,!0),s.closePath(),s.fill(),this},gradient:function(t){var i=document.createElement("canvas"),a=i.getContext("2d"),s=a.createLinearGradient(0,0,0,256);i.width=1,i.height=256;for(var e in t)s.addColorStop(e,t[e]);return a.fillStyle=s,a.fillRect(0,0,1,256),this._grad=a.getImageData(0,0,1,256).data,this},draw:function(t){this._circle||this.radius(this.defaultRadius),this._grad||this.gradient(this.defaultGradient);var i=this._ctx;i.clearRect(0,0,this._width,this._height);for(var a,s=0,e=this._data.length;e>s;s++)a=this._data[s],i.globalAlpha=Math.max(a[2]/this._max,t||.05),i.drawImage(this._circle,a[0]-this._r,a[1]-this._r);var n=i.getImageData(0,0,this._width,this._height);return this._colorize(n.data,this._grad),i.putImageData(n,0,0),this},_colorize:function(t,i){for(var a,s=3,e=t.length;e>s;s+=4)a=4*t[s],a&&(t[s-3]=i[a],t[s-2]=i[a+1],t[s-1]=i[a+2])}},simpleheat=t}(),/*
 (c) 2014, Vladimir Agafonkin
 Leaflet.heat, a tiny and fast heatmap plugin for Leaflet.
 https://github.com/Leaflet/Leaflet.heat
*/
L.HeatLayer=(L.Layer?L.Layer:L.Class).extend({initialize:function(t,i){this._latlngs=t,L.setOptions(this,i)},setLatLngs:function(t){return this._latlngs=t,this.redraw()},addLatLng:function(t){return this._latlngs.push(t),this.redraw()},setOptions:function(t){return L.setOptions(this,t),this._heat&&this._updateOptions(),this.redraw()},redraw:function(){return!this._heat||this._frame||this._map._animating||(this._frame=L.Util.requestAnimFrame(this._redraw,this)),this},onAdd:function(t){this._map=t,this._canvas||this._initCanvas(),t._panes.overlayPane.appendChild(this._canvas),t.on("moveend",this._reset,this),t.options.zoomAnimation&&L.Browser.any3d&&t.on("zoomanim",this._animateZoom,this),this._reset()},onRemove:function(t){t.getPanes().overlayPane.removeChild(this._canvas),t.off("moveend",this._reset,this),t.options.zoomAnimation&&t.off("zoomanim",this._animateZoom,this)},addTo:function(t){return t.addLayer(this),this},_initCanvas:function(){var t=this._canvas=L.DomUtil.create("canvas","leaflet-heatmap-layer leaflet-layer"),i=L.DomUtil.testProp(["transformOrigin","WebkitTransformOrigin","msTransformOrigin"]);t.style[i]="50% 50%";var a=this._map.getSize();t.width=a.x,t.height=a.y;var s=this._map.options.zoomAnimation&&L.Browser.any3d;L.DomUtil.addClass(t,"leaflet-zoom-"+(s?"animated":"hide")),this._heat=simpleheat(t),this._updateOptions()},_updateOptions:function(){this._heat.radius(this.options.radius||this._heat.defaultRadius,this.options.blur),this.options.gradient&&this._heat.gradient(this.options.gradient),this.options.max&&this._heat.max(this.options.max)},_reset:function(){var t=this._map.containerPointToLayerPoint([0,0]);L.DomUtil.setPosition(this._canvas,t);var i=this._map.getSize();this._heat._width!==i.x&&(this._canvas.width=this._heat._width=i.x),this._heat._height!==i.y&&(this._canvas.height=this._heat._height=i.y),this._redraw()},_redraw:function(){var t,i,a,s,e,n,h,o,r,d=[],_=this._heat._r,l=this._map.getSize(),m=new L.Bounds(L.point([-_,-_]),l.add([_,_])),c=void 0===this.options.max?1:this.options.max,u=void 0===this.options.maxZoom?this._map.getMaxZoom():this.options.maxZoom,f=1/Math.pow(2,Math.max(0,Math.min(u-this._map.getZoom(),12))),g=_/2,p=[],v=this._map._getMapPanePos(),w=v.x%g,y=v.y%g;for(t=0,i=this._latlngs.length;i>t;t++)if(a=this._map.latLngToContainerPoint(this._latlngs[t]),m.contains(a)){e=Math.floor((a.x-w)/g)+2,n=Math.floor((a.y-y)/g)+2;var x=void 0!==this._latlngs[t].alt?this._latlngs[t].alt:void 0!==this._latlngs[t][2]?+this._latlngs[t][2]:1;r=x*f,p[n]=p[n]||[],s=p[n][e],s?(s[0]=(s[0]*s[2]+a.x*r)/(s[2]+r),s[1]=(s[1]*s[2]+a.y*r)/(s[2]+r),s[2]+=r):p[n][e]=[a.x,a.y,r]}for(t=0,i=p.length;i>t;t++)if(p[t])for(h=0,o=p[t].length;o>h;h++)s=p[t][h],s&&d.push([Math.round(s[0]),Math.round(s[1]),Math.min(s[2],c)]);this._heat.data(d).draw(this.options.minOpacity),this._frame=null},_animateZoom:function(t){var i=this._map.getZoomScale(t.zoom),a=this._map._getCenterOffset(t.center)._multiplyBy(-i).subtract(this._map._getMapPanePos());L.DomUtil.setTransform?L.DomUtil.setTransform(this._canvas,a,i):this._canvas.style[L.DomUtil.TRANSFORM]=L.DomUtil.getTranslateString(a)+" scale("+i+")"}}),L.heatLayer=function(t,i){return new L.HeatLayer(t,i)};
;
(()=>{var re={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor","stroke-width":2,"stroke-linecap":"round","stroke-linejoin":"round"};var jr=["svg",re,[["path",{d:"M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2"}]]];var qr=["svg",re,[["path",{d:"M7 7h10v10"}],["path",{d:"M7 17 17 7"}]]];var Vr=["svg",re,[["path",{d:"M10.268 21a2 2 0 0 0 3.464 0"}],["path",{d:"M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326"}]]];var Wr=["svg",re,[["path",{d:"M12.409 13.017A5 5 0 0 1 22 15c0 3.866-4 7-9 7-4.077 0-8.153-.82-10.371-2.462-.426-.316-.631-.832-.62-1.362C2.118 12.723 2.627 2 10 2a3 3 0 0 1 3 3 2 2 0 0 1-2 2c-1.105 0-1.64-.444-2-1"}],["path",{d:"M15 14a5 5 0 0 0-7.584 2"}],["path",{d:"M9.964 6.825C8.019 7.977 9.5 13 8 15"}]]];var Yr=["svg",re,[["path",{d:"M8 2v4"}],["path",{d:"M16 2v4"}],["rect",{width:"18",height:"18",x:"3",y:"4",rx:"2"}],["path",{d:"M3 10h18"}],["path",{d:"M8 14h.01"}],["path",{d:"M12 14h.01"}],["path",{d:"M16 14h.01"}],["path",{d:"M8 18h.01"}],["path",{d:"M12 18h.01"}],["path",{d:"M16 18h.01"}]]];var Zr=["svg",re,[["path",{d:"m21 8-2 2-1.5-3.7A2 2 0 0 0 15.646 5H8.4a2 2 0 0 0-1.903 1.257L5 10 3 8"}],["path",{d:"M7 14h.01"}],["path",{d:"M17 14h.01"}],["rect",{width:"18",height:"8",x:"3",y:"10",rx:"2"}],["path",{d:"M5 18v2"}],["path",{d:"M19 18v2"}]]];var Kr=["svg",re,[["path",{d:"M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"}],["circle",{cx:"7",cy:"17",r:"2"}],["path",{d:"M9 17h6"}],["circle",{cx:"17",cy:"17",r:"2"}]]];var Jr=["svg",re,[["path",{d:"M12 16v5"}],["path",{d:"M16 14v7"}],["path",{d:"M20 10v11"}],["path",{d:"m22 3-8.646 8.646a.5.5 0 0 1-.708 0L9.354 8.354a.5.5 0 0 0-.707 0L2 15"}],["path",{d:"M4 18v3"}],["path",{d:"M8 14v7"}]]];var Xr=["svg",re,[["path",{d:"M20 6 9 17l-5-5"}]]];var ea=["svg",re,[["path",{d:"m6 9 6 6 6-6"}]]];var Aa=["svg",re,[["path",{d:"m9 18 6-6-6-6"}]]];var Kt=["svg",re,[["circle",{cx:"12",cy:"12",r:"10"}],["line",{x1:"12",x2:"12",y1:"8",y2:"12"}],["line",{x1:"12",x2:"12.01",y1:"16",y2:"16"}]]];var ta=["svg",re,[["rect",{width:"8",height:"4",x:"8",y:"2",rx:"1",ry:"1"}],["path",{d:"M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"}],["path",{d:"M12 11h4"}],["path",{d:"M12 16h4"}],["path",{d:"M8 11h.01"}],["path",{d:"M8 16h.01"}]]];var ra=["svg",re,[["circle",{cx:"12",cy:"12",r:"10"}],["polyline",{points:"12 6 12 12 16 14"}]]];var aa=["svg",re,[["rect",{width:"20",height:"14",x:"2",y:"5",rx:"2"}],["line",{x1:"2",x2:"22",y1:"10",y2:"10"}]]];var oa=["svg",re,[["circle",{cx:"12",cy:"12",r:"10"}],["line",{x1:"22",x2:"18",y1:"12",y2:"12"}],["line",{x1:"6",x2:"2",y1:"12",y2:"12"}],["line",{x1:"12",x2:"12",y1:"6",y2:"2"}],["line",{x1:"12",x2:"12",y1:"22",y2:"18"}]]];var ia=["svg",re,[["path",{d:"m21 21-6-6m6 6v-4.8m0 4.8h-4.8"}],["path",{d:"M3 16.2V21m0 0h4.8M3 21l6-6"}],["path",{d:"M21 7.8V3m0 0h-4.8M21 3l-6 6"}],["path",{d:"M3 7.8V3m0 0h4.8M3 3l6 6"}]]];var sa=["svg",re,[["path",{d:"M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"}],["circle",{cx:"12",cy:"12",r:"3"}]]];var na=["svg",re,[["path",{d:"m15 12-8.373 8.373a1 1 0 1 1-3-3L12 9"}],["path",{d:"m18 15 4-4"}],["path",{d:"m21.5 11.5-1.914-1.914A2 2 0 0 1 19 8.172V7l-2.26-2.26a6 6 0 0 0-4.202-1.756L9 2.96l.92.82A6.18 6.18 0 0 1 12 8.4V10l2 2h1.172a2 2 0 0 1 1.414.586L18.5 14.5"}]]];var Jt=["svg",re,[["path",{d:"M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"}],["path",{d:"M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"}]]];var la=["svg",re,[["path",{d:"M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z"}],["circle",{cx:"16.5",cy:"7.5",r:".5",fill:"currentColor"}]]];var Xt=["svg",re,[["path",{d:"M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z"}],["path",{d:"M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12"}],["path",{d:"M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17"}]]];var fa=["svg",re,[["rect",{width:"7",height:"9",x:"3",y:"3",rx:"1"}],["rect",{width:"7",height:"5",x:"14",y:"3",rx:"1"}],["rect",{width:"7",height:"9",x:"14",y:"12",rx:"1"}],["rect",{width:"7",height:"5",x:"3",y:"16",rx:"1"}]]];var ua=["svg",re,[["line",{x1:"2",x2:"5",y1:"12",y2:"12"}],["line",{x1:"19",x2:"22",y1:"12",y2:"12"}],["line",{x1:"12",x2:"12",y1:"2",y2:"5"}],["line",{x1:"12",x2:"12",y1:"19",y2:"22"}],["circle",{cx:"12",cy:"12",r:"7"}],["circle",{cx:"12",cy:"12",r:"3"}]]];var pa=["svg",re,[["path",{d:"M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"}],["circle",{cx:"12",cy:"10",r:"3"}]]];var da=["svg",re,[["path",{d:"M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z"}],["path",{d:"M15 5.764v15"}],["path",{d:"M9 3.236v15"}]]];var ma=["svg",re,[["path",{d:"m3 11 18-5v12L3 14v-3z"}],["path",{d:"M11.6 16.8a3 3 0 1 1-5.8-1.6"}]]];var ca=["svg",re,[["polygon",{points:"3 11 22 2 13 21 11 13 3 11"}]]];var ha=["svg",re,[["path",{d:"M5 12h14"}],["path",{d:"M12 5v14"}]]];var ga=["svg",re,[["path",{d:"M19.07 4.93A10 10 0 0 0 6.99 3.34"}],["path",{d:"M4 6h.01"}],["path",{d:"M2.29 9.62A10 10 0 1 0 21.31 8.35"}],["path",{d:"M16.24 7.76A6 6 0 1 0 8.23 16.67"}],["path",{d:"M12 18h.01"}],["path",{d:"M17.99 11.66A6 6 0 0 1 15.77 16.67"}],["circle",{cx:"12",cy:"12",r:"2"}],["path",{d:"m13.41 10.59 5.66-5.66"}]]];var xa=["svg",re,[["path",{d:"M4.9 16.1C1 12.2 1 5.8 4.9 1.9"}],["path",{d:"M7.8 4.7a6.14 6.14 0 0 0-.8 7.5"}],["circle",{cx:"12",cy:"9",r:"2"}],["path",{d:"M16.2 4.8c2 2 2.26 5.11.8 7.47"}],["path",{d:"M19.1 1.9a9.96 9.96 0 0 1 0 14.1"}],["path",{d:"M9.5 18h5"}],["path",{d:"m8 22 4-11 4 11"}]]];var ba=["svg",re,[["path",{d:"M4.9 19.1C1 15.2 1 8.8 4.9 4.9"}],["path",{d:"M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5"}],["circle",{cx:"12",cy:"12",r:"2"}],["path",{d:"M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5"}],["path",{d:"M19.1 4.9C23 8.8 23 15.1 19.1 19"}]]];var va=["svg",re,[["path",{d:"M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"}],["path",{d:"M21 3v5h-5"}],["path",{d:"M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"}],["path",{d:"M8 16H3v5"}]]];var wa=["svg",re,[["path",{d:"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"}],["path",{d:"M3 3v5h5"}]]];var ya=["svg",re,[["circle",{cx:"11",cy:"11",r:"8"}],["path",{d:"m21 21-4.3-4.3"}]]];var ka=["svg",re,[["path",{d:"M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"}],["circle",{cx:"12",cy:"12",r:"3"}]]];var Ca=["svg",re,[["path",{d:"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"}],["path",{d:"M12 8v4"}],["path",{d:"M12 16h.01"}]]];var Sa=["svg",re,[["path",{d:"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"}],["path",{d:"m9 12 2 2 4-4"}]]];var Ma=["svg",re,[["path",{d:"m15 15 6 6m-6-6v4.8m0-4.8h4.8"}],["path",{d:"M9 19.8V15m0 0H4.2M9 15l-6 6"}],["path",{d:"M15 4.2V9m0 0h4.8M15 9l6-6"}],["path",{d:"M9 4.2V9m0 0H4.2M9 9 3 3"}]]];var Ba=["svg",re,[["path",{d:"M7 18v-6a5 5 0 1 1 10 0v6"}],["path",{d:"M5 21a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-1a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2z"}],["path",{d:"M21 12h1"}],["path",{d:"M18.5 4.5 18 5"}],["path",{d:"M2 12h1"}],["path",{d:"M12 2v1"}],["path",{d:"m4.929 4.929.707.707"}],["path",{d:"M12 12v6"}]]];var Da=["svg",re,[["line",{x1:"21",x2:"14",y1:"4",y2:"4"}],["line",{x1:"10",x2:"3",y1:"4",y2:"4"}],["line",{x1:"21",x2:"12",y1:"12",y2:"12"}],["line",{x1:"8",x2:"3",y1:"12",y2:"12"}],["line",{x1:"21",x2:"16",y1:"20",y2:"20"}],["line",{x1:"12",x2:"3",y1:"20",y2:"20"}],["line",{x1:"14",x2:"14",y1:"2",y2:"6"}],["line",{x1:"8",x2:"8",y1:"10",y2:"14"}],["line",{x1:"16",x2:"16",y1:"18",y2:"22"}]]];var Pa=["svg",re,[["circle",{cx:"12",cy:"12",r:"10"}],["circle",{cx:"12",cy:"12",r:"6"}],["circle",{cx:"12",cy:"12",r:"2"}]]];var _a=["svg",re,[["path",{d:"M3 6h18"}],["path",{d:"M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"}],["path",{d:"M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"}],["line",{x1:"10",x2:"10",y1:"11",y2:"17"}],["line",{x1:"14",x2:"14",y1:"11",y2:"17"}]]];var er=["svg",re,[["path",{d:"m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"}],["path",{d:"M12 9v4"}],["path",{d:"M12 17h.01"}]]];var Ea=["svg",re,[["path",{d:"M18 6 6 18"}],["path",{d:"m6 6 12 12"}]]];var $a={LayoutDashboard:fa,Map:da,ClipboardList:ta,ChartNoAxesCombined:Jr,ShieldCheck:Sa,Settings:ka,House:Jt,Car:Kr,CarFront:Zr,KeyRound:la,Siren:Ba,BicepsFlexed:Wr,Hammer:na,Eye:sa,CreditCard:aa,Megaphone:ma,CircleAlert:Kt,LocateFixed:ua,MapPin:pa,Clock:ra,Plus:ha,Expand:ia,Shrink:Ma,ChevronRight:Aa,Search:ya,Activity:jr,Radio:ba,ArrowUpRight:qr,Trash2:_a,X:Ea,ShieldAlert:Ca,Layers:Xt,CalendarDays:Yr,Bell:Vr,TriangleAlert:er,Check:Xr,Navigation:ca,Target:Pa,RefreshCw:va,SlidersHorizontal:Da,Crosshair:oa,RotateCcw:wa,ChevronDown:ea,RadioTower:xa,Radar:ga},$t=["Overview","Crime Map","Incidents","Statistics","My Watch Areas","Settings","Live Intelligence"],Pe=(p,u=18)=>`<svg aria-hidden="true" width="${u}" height="${u}" viewBox="0 0 24 24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.9" fill="none">${($a[p]||$a.CircleAlert)[2].map(([h,x])=>`<${h} ${Object.entries(x).map(([y,M])=>`${y}="${M}"`).join(" ")}/>`).join("")}</svg>`,i0=[...Object.keys($a).slice(0,6),"RadioTower"],Kn={housebreaking:"House",armed_robbery:"Siren",vehicle_theft:"Car",hijacking:"KeyRound",theft_from_vehicle:"CarFront",assault:"BicepsFlexed",vandalism:"Hammer",suspicious:"Eye",fraud:"CreditCard",disturbance:"Megaphone",other:"CircleAlert"},I=p=>String(p).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;"),pe=(p,u,h="",x="",y)=>`<button type="button" data-a="${p}" class="${x}"${y===void 0?"":` aria-pressed="${y}"`} aria-label="${I(u)}" title="${I(u)}">${h?Pe(h):""}${x.includes("only")?"":I(u)}</button>`,Jn=(p,u)=>Object.entries(p).map(([h,x])=>`<option value="${I(h)}" ${String(u)===h?"selected":""}>${I(x)}</option>`).join(""),eA=p=>Object.fromEntries(p.map(u=>[u,u])),me=(p,u,h,x)=>`<label><span>${u}</span><select name="${p}">${Jn(h,x)}</select></label>`,sA=(p,u,h,x,y="")=>`<label>${u}<input name="${p}" type="${h}" value="${I(x)}" required ${y}></label>`,ue=(p,u,h,x="1",y)=>`<label class="switch"><input type="checkbox" name="${p}" value="${I(x)}" ${h?"checked":""}>${y?Pe(y,15):""}${I(u)}</label>`,ke=86400,de=()=>Math.floor(Date.now()/1e3),Ar=p=>new Date((p+7200)*1e3),ce=p=>p?Ar(p).toISOString().slice(0,16).replace("T"," "):"No update yet";function nA(p,u){let h=Math.PI/180,x=p.lat*h,y=u.lat*h,M=(u.lon-p.lon)*h,D=Math.atan2(Math.sin(M)*Math.cos(y),Math.cos(x)*Math.sin(y)-Math.sin(x)*Math.cos(y)*Math.cos(M))/h,_=12742*Math.asin(Math.sqrt(Math.sin((y-x)/2)**2+Math.cos(x)*Math.cos(y)*Math.sin(M/2)**2));return[_,_<.05?"":["N","NE","E","SE","S","SW","W","NW"][(Math.round(D/45)+8)%8]]}var EA=(p,u)=>!p||!p.paused&&p.categories.includes(u.category)&&(u.uncertainty_m||0)<=p.radius*1e3&&nA(p,u)[0]<=p.radius,tr=(p,u)=>`<span class="badge l${u.indexOf(p.severity)}">${Pe(Kn[p.category],19)}</span>`,rr="/crime-watch-za-assets/",o0,FA=()=>o0??=Promise.all(["places","base"].map(p=>fetch(rr+p+".json").then(u=>{if(!u.ok)throw Error();return u.json()}))).catch(p=>{throw o0=null,p});var s0={radius:"Place and radius",precinct:"Also include the police precinct",neighbours:"Also include bordering precincts"},n0={gentle:"Gentle \xB7 1 page every 2 minutes",fast:"Catch up \xB7 up to 4 hosts per minute",paused:"Pause archive checks"};function La(p,u=!1){let h=p.news_options||{},x=p.publishers||[];return`<section class="reader"><h3>Local news alerts</h3>
 <small>Opt in to unverified publications within your publication window. Reports may describe older events. First checks and archive pages stay silent. These notices never create incidents.</small>
 ${ue("newsBreakins","Break-in mentions",h.breakins)}
 ${ue("newsRobberies","Robbery mentions",h.robberies)}
 ${ue("newsGps","Also match the background phone radius",h.gps)}
 <small>Requires national news, notifications and Home alerts. Home quiet hours apply. Phone matching also needs background proximity alerts and a fresh GPS fix. Incident severity and category filters do not apply to news.</small>
 ${!p.monitoring&&!u?"<small>Choose a monitoring area in My Watch Areas or enable phone matching.</small>":""}
 ${me("newsScopeMode","Monitoring area news coverage",s0,h.scope||"radius")}
 <small>Uses approximate public place centres and offline district boundaries. Extending coverage can include places beyond your radius. GPS matching always uses its own radius.</small>
 ${me("newsPace","Archive pace",n0,h.pace||"gentle")}
 <small>Latest feeds use an hourly schedule by default. Catch up checks at most one older page per host per minute. Pause keeps saved mentions until expiry.</small>
 ${u||!x.length?"":`<details><summary>Choose RSS feeds \xB7 ${x.length-(h.disabled||[]).length} enabled slots</summary>
 <small>Untick to stop requests and remove retained mentions from that feed when you save. Authorised RSS needs a URL.</small>
 <div class="scroll">${x.slice().sort().map(y=>ue("publisher",y,!h.disabled?.includes(y),y)).join("")}</div></details>`}
 </section>`}function Ta(p,u){let h=new FormData(p);return{pace:h.get("newsPace"),scope:h.get("newsScopeMode"),breakins:h.has("newsBreakins"),robberies:h.has("newsRobberies"),gps:h.has("newsGps"),disabled:p.querySelector("[name=publisher]")?(u.publishers||[]).filter(x=>!h.getAll("publisher").includes(x)):u.news_options?.disabled||[]}}function l0(p,u){let h=p.data,x=h.settings;p.setupArea=u,p.modal("2 of 3 \xB7 Choose sources and alerts",`<form id="guide">
 ${ue("news","National news and regional alerts",x.news)}
 <small>Optional hourly publisher requests for personal use. Your location stays in Home Assistant.</small>
 ${La(h,!0)}
 ${ue("alerts","Send notifications",x.alerts)}
 ${me("companion","Delivery for all notifications",{...h.targets,[x.companion]:h.targets[x.companion]||"Unavailable device"},x.companion)}
 <button class="primary">Review setup</button></form>`)}function f0(p,u){let h=new FormData(u),x=p.setupArea,y=p.data,M=Ta(u,y),D={news:h.has("news"),alerts:h.has("alerts"),companion:h.get("companion"),news_options:M};p.setupDraft={area:x,options:D};let _=[];(M.breakins||M.robberies)&&(!D.alerts||!D.news||!y.areas[0].alerts)&&_.push("News alerts are paused until national news, notifications and Home alerts are on."),M.gps&&(!y.settings.gps_alerts||!y.settings.gps_tracker||y.settings.gps_tracker==="none")&&_.push("Phone matching needs a GPS tracker and proximity alerts in Settings."),p.modal("3 of 3 \xB7 Review setup",`<p>${I(x.place)} \xB7 ${Number(x.radius)} km</p><p>News \xB7 ${D.news?"On":"Off"}<br>${s0[M.scope]}<br>${n0[M.pace]}</p>
 <p>News topics \xB7 ${[M.breakins?"Break-ins":"",M.robberies?"Robberies":""].filter(Boolean).join(", ")||"Off"}<br>Include phone \xB7 ${M.gps?"Yes":"No"}</p>
 <p>All notification delivery \xB7 ${D.alerts?I(y.targets[D.companion]||"Unavailable device"):"Off"}</p>
 ${_.map(O=>`<small class="amber">${O}</small>`).join("")}
 <small>Applies to this Home Assistant installation. Home and GPS positions stay unchanged.</small>
 ${pe("setupApply","Apply setup","ShieldCheck","primary")}`)}async function u0(p){let u=p.root.querySelector("#testResult");if(p.dirty){u.textContent="Save your settings before testing delivery.";return}if(!p.testing){p.testing=!0,u.textContent="Sending a test to the saved destination\u2026";try{let h=await p.call("test_notification");u.textContent=h.delivery==="companion"?"Companion App service accepted the test. Check your phone.":h.delivery==="persistent"?"Test posted to Home Assistant notifications.":"Delivery could not be confirmed."}catch{u.textContent="Unable to send. Allow one minute between tests."}finally{p.testing=!1}}}var Ra="FORGE Map",WA=p=>{if(!p)return"No update yet";let u=Math.max(0,de()-p);return u<3600?Math.floor(u/60)+" min":u<ke?Math.floor(u/3600)+" h":Math.floor(u/ke)+" d"};function p0(p,u){let h=p.data,x=Object.entries(h.online||{}).filter(([F])=>p.source==="all"||F===p.source).map(([,F])=>F);(p.source==="all"||p.source==="Watch feed")&&h.feed?.status&&x.push(h.feed),(p.source==="all"||p.source==="HA feed")&&h.sensor?.status&&x.push(h.sensor);let y=x.filter(F=>F.status==="Unavailable").length,M=u[0]?.time,D=M&&de()-M<=ke,_=M||x.length&&x.every(F=>F.status==="Delayed"||F.status==="Waiting")&&x.some(F=>F.status==="Delayed"),[O,Y]=y&&y===x.length?["Data source unavailable","red"]:y?["Limited reporting coverage","amber"]:D?["Recent reports available","mint"]:_?["Outdated data","amber"]:x.some(F=>F.status==="Available")?["Limited reporting coverage","amber"]:["Insufficient information",""];return`<div class="scope-status"><strong class="${Y}">${O}</strong><span>${M?"Latest matching report \xB7 "+WA(M):"No matches for these filters"}${y?" \xB7 Unavailable sources \xB7 "+y:""}</span><small>Timed reports only \xB7 Coverage cannot establish safety</small></div>`}function d0(p){if(!p.scans&&!p.scan?.page)return"<small>Crime feed history unavailable</small>";if(p.scans)return`<div class="scroll">${Object.entries(p.scans).map(([h,x])=>`<small>${I(h)} history \xB7 ${I(x.status||"Unavailable")} \xB7 ${Number(x.page||0)} pages checked${x.failures?" \xB7 Retry pending":""}${x.oldest?" \xB7 Oldest publication checked "+ce(x.oldest).slice(0,10):""}</small>`).join("")}</div>`;let u=p.scan;return`<small>Accidents.co.za history \xB7 ${I(u.status)} \xB7 ${Number(u.page)} pages checked${u.failures?" \xB7 Retry pending":""}${u.oldest?" \xB7 Oldest publication checked "+ce(u.oldest).slice(0,10):""}</small>`}function Xn(p,u){let h=p.review;return h?`<small>Latest feed and archive checks \xB7 ${Number(h.entries)} qualifying entries before deduplication \xB7 ${Number(h.area_items||0)} containing \u201C${I(u.name)}\u201D across all topics. ${h.institution?`${Number(h.institution)} include a college, school, hospital or estate name. `:""}Name counts build as feeds refresh and may include unrelated places.</small>
 <small>Archives at 30-day cutoff \xB7 ${Number(h.completed)}/${Number(h.archives)}. Public feeds can miss local incidents.</small>`:""}function ar(p,u=30){return p.reported_day&&p.reported_day>=ce(de()-(u-1)*ke).slice(0,10)&&p.reported_day<=ce(de()).slice(0,10)}function m0(p){return p.length?`<div class="source-info"><strong>${p.filter(u=>ar(u)).length} with a reported date in the last 30 days</strong>${pe("bulletinMap","Map break-in mentions","Map","link")}</div>`:""}function or(p){return`<div class="scroll">${p.map(u=>`<div class="digest"><b>${I(u.place)} \xB7 ${I(u.area)}</b><span>${u.residential?"Possible residential":"Property type unclear or non-residential"}</span><small>${I(u.sources.join(" + "))} \xB7 Published ${ce(u.published)} SAST \xB7 ${u.reported_day?"Reported date "+I(u.reported_day):"Occurrence date unknown"}</small></div>`).join("")}</div>`}function c0(p,u,h,x){return`<details class="local-robberies"><summary>${h} \xB7 ${p.length||(u?"0":"\u2014")}</summary>
  <small>Robbery, armed robbery and home robbery \xB7 Published within 30 days \xB7 Unverified \xB7 Occurrence date unknown. Excluded from break-in counts.</small>
  ${p.length?pe("robberyMap","Map robbery mentions","Map","link"):"<small>Public feeds may miss local robberies.</small>"}
  <div class="scroll">${p.map(y=>`<div class="digest"><b>${I(y.place)} \xB7 ${I(y.topic)}</b><small>${I(x(y))} \xB7 ${I(y.sources.join(" + "))} \xB7 Published ${ce(y.published)} SAST</small></div>`).join("")}</div></details>`}function QA(p,u){let h=p.active;return!h||!h.paused&&(u.centre&&nA(h,u.centre)[0]<=h.radius||p.area==="monitoring"&&u.area===h.province&&u.place===h.name)}function h0(p){let u=p.data.briefing;if(!u?.breakins||p.area==="monitoring")return"";let h=p.active;if(h?.paused)return"";let x=u.breakins.filter(O=>!h||O.centre&&nA(h,O.centre)[0]<=h.radius),y=(u.robberies||[]).filter(O=>!h||O.centre&&nA(h,O.centre)[0]<=h.radius),M=h?"Break-in mentions \xB7 Place centres within "+Number(h.radius)+" km of "+(p.nearby?"phone":"watch"):"National break-in mentions",D=u.breakins.filter(O=>!O.centre).length,_=Object.entries(u.feeds).some(([O,Y])=>O!=="alerts.live"&&Y.status==="Available");return`<section class="bulletins"><details ${x.length?"open":""}><summary>${M} \xB7 ${x.length||(_?"0":"\u2014")}</summary>
  <small>Published in the past 30 days \xB7 Unverified \xB7 Independent of incident filters. News alerts are optional. ${h?"Distance uses public place centres only. "+(D?D+" without centres nationwide. Choose All reports to review them.":""):"A mention may refer to an older event."}</small>
  <details class="archive-info"><summary>Archive details</summary>${d0(u)}</details>
  ${m0(x)}
  ${x.length?or(x):"<small>Local reports may be missing. No conclusion about safety is possible.</small>"}
  </details>
  ${u.robberies?c0(y,_,h?"Robbery mentions \xB7 Place centres within "+Number(h.radius)+" km of "+(p.nearby?"phone":"watch"):"National robbery mentions",O=>h?nA(h,O.centre)[0].toFixed(1)+" km to public centre":O.area):""}</section>`}function el(p,u,h){let x=[...p,...u];if(!h&&!x.length)return"<small>Local date check unavailable</small>";let y=x.filter(_=>ar(_)).sort((_,O)=>O.reported_day.localeCompare(_.reported_day)),M=y.filter(_=>ar(_,7)).length,D=x.filter(_=>!_.reported_day).length;return`<details class="local-dates"><summary>Local bulletin dates \xB7 ${M} in 7 days \xB7 ${y.length} in 30 days</summary>
  <small>Selected place and nearby centres combined \xB7 SAST calendar days \xB7 ${D} without a date \xB7 ${x.length-D-y.length} outside 30 days. A bulletin date may refer to a response or investigation. These unverified mentions do not establish when a break-in occurred.</small>
  ${y.length?or(y):"<small>No matching dated bulletins. Check the publication lists below for undated mentions.</small>"}</details>`}function Al(p,u,h){let x=new Set(u.flatMap(O=>O.sources)),y=[...x].map(O=>{let Y=u.filter(F=>F.sources.includes(O));return{name:O,latest:Math.max(...Y.map(F=>F.published)),breakins:Y.filter(F=>!F.topic).length,robberies:Y.filter(F=>F.topic).length}}).sort((O,Y)=>Y.latest-O.latest),M=u.filter(O=>O.published>=de()-7*ke).length,D=h?u.length?M?x.size<2?"Single-source coverage":"Multiple sources reporting":"Older local coverage":"No local news matches":"Sources unavailable",_=[...p.breakins||[],...p.robberies||[]].filter(O=>O.district).sort((O,Y)=>Y.published-O.published);return`<div class="local-watch"><b>${D}</b>
 <small>Break-in and robbery mentions in this place or radius \xB7 ${M} published in 7 days \xB7 ${x.size} feeds in 30 days. Overlap and missing reports are possible. This does not measure safety.</small>
 ${y.length?`<details class="contributors"><summary>Feeds with local mentions \xB7 ${x.size}</summary><small>One story can appear in multiple feeds. These figures count publications.</small><div class="scroll">${y.map(O=>`<div class="digest"><b>${I(O.name)}</b><span>Break-ins \xB7 ${O.breakins} \xB7 Robberies \xB7 ${O.robberies}</span><small>Last published ${ce(O.latest)} SAST</small></div>`).join("")}</div></details>`:""}
 <small>Archive pace \xB7 ${{fast:"Catch up",paused:"Paused",gentle:"Gentle"}[p.pace]||"Gentle"}</small>
 ${p.scope&&p.scope!=="radius"?`<details class="precinct"><summary>Additional precinct mentions \xB7 ${_.length}</summary>
 <small>Outside this radius \xB7 ${p.districts?.length?"Selected precinct first \xB7 "+I(p.districts.join(" \xB7 ")):"No matching boundary. Radius only."}</small>
 <small>Public place centres within approximate police boundaries. This list contains unverified news, separate from SAPS statistics.</small>
 <div class="scroll">${_.map(O=>`<div class="digest"><b>${I(O.place)} \xB7 ${I(O.topic||"Break-in mention")}</b><span>${I(O.district)}</span><small>${I(O.sources.join(" + "))} \xB7 Published ${ce(O.published)} SAST</small></div>`).join("")}</div></details>`:""}
 </div>`}function g0(p){let u=p.briefing,h=p.monitoring;if(!u)return"<small>Enable national news to check local mentions.</small>";let x=Object.entries(u.feeds).filter(([j])=>j!=="alerts.live"),y=x.filter(([,j])=>j.status==="Available").length,M=j=>j.area===h.province&&j.place===h.name,D=j=>j.centre&&nA(h,j.centre)[0]<=h.radius,_=u.groups.filter(j=>!j.sources.includes("alerts.live")&&(M(j)||D(j))),O=u.breakins||_.filter(j=>j.topic==="Housebreaking").map(j=>({...j,published:j.latest})),Y=(u.robberies||[]).filter(j=>M(j)||D(j)),F=O.filter(M),oe=O.filter(j=>!M(j)&&D(j)),W=j=>y||j.length?j.reduce((ie,se)=>ie+(se.count||1),0):"\u2014";return`<div class="benchmark"><strong>Local break-in check</strong>
  <small>${I(h.place)} \xB7 Exact name and province \xB7 Published within 30 days</small>
  <div class="source-info"><b>${W(F)} \xB7 Break-in mentions</b><span>${W(F.filter(j=>j.residential))} \xB7 Possible residential</span><span>${y}/${x.length} \xB7 RSS feeds available</span></div>
  ${y<x.length?"<small>Unavailable sources may show cached results.</small>":""}
  <small>${F.length?"Latest mention \xB7 "+ce(F[0].published)+" SAST":"Local break-ins may be missing from public news."} Individual cases cannot be inferred from these counts.</small>
  ${Al(u,[...F,...oe,...Y],y)}
  ${el(F,oe,y)}
  ${Xn(u,h)}
  <details class="archive-info"><summary>Archive details</summary>${d0(u)}</details>
  ${m0(F)}
  ${F.length?or(F):""}
  <details><summary>Other places within ${Number(h.radius)} km \xB7 ${W(oe)} ${W(oe)===1?"mention":"mentions"}</summary><small>Separate from exact matches \xB7 Distance to public place centres</small>${or(oe)}</details>
  ${u.robberies?c0(Y,y,"Separate robbery mentions",j=>M(j)?"Selected place":"Nearby centre"):""}
  ${_.length?`<details><summary>Area news \xB7 All topics</summary><div class="scroll">${_.map(j=>`<p>${I(j.place)} \xB7 ${I(j.topic)} \xD7 ${Number(j.count)}<small>${I(j.sources.join(" + "))} \xB7 ${ce(j.latest)} SAST</small></p>`).join("")}</div></details>`:""}</div>`}function x0(p){let u=ce(de()-(Number(p.dateDays||30)-1)*ke).slice(0,10);return(p.data.online?.[Ra]?.dated||[]).filter(h=>h.date>=u&&EA(p.active,{...h,category:"other"}))}function b0(p){let u=p.data.online?.[Ra],h=x0(p);return`<div class="split"><div><strong>FORGE Map \xB7 Date only</strong><br><small>${u?I(u.status)+" \xB7 Last successful check \xB7 "+ce(u.checked):"Disabled"} \xB7 Unverified \xB7 SAST</small></div>
 ${me("dateDays","Calendar days including today",{7:"7 days",30:"30 days",90:"90 days",365:"365 days"},p.dateDays||30)}</div>
 <small>Approximate location \xB7 Unknown time \xB7 Watch radius, uncertainty, watch categories and calendar days apply. Excluded from timed reports and alerts.</small>
 <details class="dated"><summary>Matching reports \xB7 ${h.length} / ${u?.dated?.length||0}</summary><div class="scroll">${h.map(x=>`<p>${I(x.date)} \xB7 ${I(x.province)} \xB7 \xB1${x.uncertainty_m} m \xB7 ${nA(p.origin,x)[0].toFixed(1)} km ${p.nearby?"from phone":p.area==="monitoring"?"from centre":"from home"}</p>`).join("")}</div></details>`}function v0(p,u){for(let h of x0(p))L.circle([h.lat,h.lon],{radius:Math.max(800,h.uncertainty_m),color:"#ffbf6a",weight:2,dashArray:"5 4",fillOpacity:.28,bubblingMouseEvents:!1}).bindPopup(`FORGE Map \xB7 ${I(h.date)} \xB7 ${I(h.province)}<br>Unknown time \xB7 Unverified<br>Source uncertainty \xB7 ${h.uncertainty_m} m<br>Rounded location \xB7 Minimum circle 800 m`).addTo(u)}var w0=p=>{let u=p.data.online?.[Ra]?.dated;return!u?.length&&!p.data.briefing?"":`<div class="source-info">${u?.length?pe("datedMap","Date-only reports \xB7 "+u.length,"Map","link"):""}${p.data.briefing?pe("newsMap","News by place","Map","link"):""}</div>`},$A={murder:["Murder","Murder"],homeRobbery:["Home robbery","Home invasion / robbery"],kidnapping:["Kidnapping","Kidnapping"],shooting:["Shooting","Shooting"],hijacking:["Hijacking","Hijacking"],armedRobbery:["Armed robbery","Armed robbery"]},tl=Object.fromEntries(Object.entries($A).map(([p,[,u]])=>[p,u]));function y0(p){return p.map(u=>({...u,latest:u.published,count:1}))}function ir(p,u){let[h]=$A[u],x=p.data.briefing;return((u==="homeRobbery"||u==="armedRobbery")&&x.robberies?y0(x.robberies):x.groups).filter(D=>D.topic===h&&D.place&&!D.sources.includes("alerts.live")&&D.latest>=de()-30*ke&&QA(p,D))}function k0(p){return`<strong>News by place</strong>
 <small>RSS mentions \xB7 Published within 30 days \xB7 Public place centres only. Shading represents mentions, never incident locations. Uses the selected radius. Choose All reports for national coverage. Incident filters do not apply.</small>
 ${me("newsScope","News map filter",{all:"All news topics",breakins:"Break-in mentions",robberies:"Robbery mentions",...tl,dated:"Break-ins with a reported date",residential:"Possible residential break-ins"},p.newsScope||"all")}
 ${p.newsScope==="dated"?"<small>Reported date in the past 30 SAST calendar days. Publication time is separate.</small>":""}
 ${Object.hasOwn($A,p.newsScope)?"<small>Only named places are included. Public feeds can miss reports. Home invasions are grouped with home robberies.</small>":""}
 <small id="mappedNews">Matching places\u2026</small>`}function rl(p){let u=p.data.briefing,h=p.newsScope||"all";if(!u)return[];if(Object.hasOwn($A,h))return ir(p,h);let x=h==="all",y=x?u.groups.filter(M=>M.place&&!M.sources.includes("alerts.live")&&!(u.robberies&&["Robbery","Armed robbery","Home robbery"].includes(M.topic))):[];if(u.robberies&&(x||h==="robberies")&&y.push(...y0(u.robberies)),u.breakins&&(x||["breakins","residential","dated"].includes(h))){let M=p.data.briefing.breakins.filter(_=>p.newsScope==="dated"?ar(_):p.newsScope==="residential"?_.residential:!0),D=new Set(M.map(_=>_.place+"|"+_.area));for(let _=y.length-1;_>=0;_--){let O=y[_];O.topic==="Housebreaking"&&D.has(O.place+"|"+O.area)&&y.splice(_,1)}for(let _ of M)y.push({..._,topic:"Break-in mention",latest:_.published,count:1})}return y.filter(M=>QA(p,M))}async function C0(p,u){let[h]=await FA();if(p.map!==u)return;let x=rl(p),y=new Map;for(let _ of x){let O=_.place+"|"+_.area;y.has(O)||y.set(O,[]),y.get(O).push(_)}let M=new Map;for(let[_,O,Y,F,oe]of h){let W=_+"|"+O;if(!oe&&y.has(W)){let j=M.get(W);M.has(W)?j&&(j[0]!==Y||j[1]!==F)&&M.set(W,null):M.set(W,[Y,F])}}for(let[_,O]of M){if(!O){M.delete(_);continue}let Y=y.get(_),F=Y.reduce((W,j)=>W+j.count,0),oe=Y.map(W=>`${I(W.topic)} \xD7 ${W.count} \xB7 Published ${ce(W.latest)} SAST${W.reported_day?"<br>Reported date "+I(W.reported_day):""}<br>${I(W.sources.join(" + "))}`).join("<br>");L.circle(O,{radius:2500,color:"#b492ff",dashArray:"4 5",weight:2,fillOpacity:Math.min(.65,.17+F*.05),bubblingMouseEvents:!1}).bindTooltip(I(Y[0].place)+" \xB7 "+F,{permanent:!0,direction:"top"}).bindPopup(`<b>${I(Y[0].place)} \xB7 News mentions</b><br>${oe}<br>Illustrative 2.5 km circle at place centre`).addTo(u)}let D=p.root.querySelector("#mappedNews");D&&(D.textContent=`Places mapped ${p.active?"in selected area":"nationwide"} \xB7 ${M.size} / ${y.size} \xB7 Choose All reports for the national view. Unresolved places remain in Overview.`)}function S0(p){let u=p.data.briefing;if(!u)return"";let h=Object.entries(u.feeds).filter(([D])=>D!=="alerts.live"),x=h.filter(([,D])=>D.status==="Available"),y=x.filter(([,D])=>!D.published||de()-D.published>7*ke),M=u.eligible&&u.eligible<=de();return`<div class="scope-status rss-health"><strong>RSS \xB7 ${x.length}/${h.length} connected</strong><span class="${y.length?"amber":"mint"}">${y.length} older than 7 days or undated</span><small>Local coverage varies \xB7 ${I(u.feeds["alerts.live"]?.status||"Unavailable")} \xB7 alerts.live</small>
 ${p.data.admin?M?pe("refresh","Refresh news","RefreshCw","link"):`<small>${u.eligible?"Refresh available "+ce(u.eligible)+" SAST":"Automatic retries pending"}</small>`:""}</div>`}function M0(p,u){let h=p.data.briefing;if(!h)return"";let x=p.active,M=[...(h.breakins||[]).map(D=>({...D,topic:"Break-in mention",latest:D.published})),...(h.robberies||[]).map(D=>({...D,latest:D.published})),...h.groups.filter(D=>!(h.robberies&&["Home robbery","Robbery","Armed robbery"].includes(D.topic))&&D.topic!=="Housebreaking"&&!D.sources.includes("alerts.live")&&D.place)].filter(D=>D.latest>de()-Math.min(30,p.days)*ke&&(!x||D.centre&&nA(x,D.centre)[0]<=x.radius||p.area==="monitoring"&&(D.district||D.place===x.name&&D.area===x.province))).map(D=>({time:D.latest,html:`<div class="digest"><strong>${I(D.topic)} \xB7 ${I(D.place)}</strong><small>${D.district&&p.area==="monitoring"?"Precinct \xB7 "+I(D.district)+" \xB7 ":""}RSS \xB7 Latest publication ${ce(D.latest)}${D.reported_day?" \xB7 Reported date "+I(D.reported_day):""} \xB7 ${I(D.sources.join(" + "))}</small></div>`}));if(p.data.admin&&!x)for(let D of p.data.signals||[])D.time>de()-p.days*ke&&M.push({time:D.time,html:`<div class="digest"><strong>Private signal \xB7 ${I(D.kind.replaceAll("_"," "))}</strong><small>${I(D.source)} \xB7 ${ce(D.time)} SAST \xB7 No location</small></div>`});for(let D of u.slice(0,60))M.push({time:D.time,html:p.row(D)});return`<section><details><summary>Reports and news timeline</summary><small>SAST \xB7 Report occurrence or publication. Private signals appear only in All reports for admins. RSS uses public centres and the selected period up to 30 days. Other filters apply to incidents only. Unverified.</small><div class="scroll">${M.sort((D,_)=>_.time-D.time).slice(0,60).map(D=>D.html).join("")||"No matches for these filters"}</div></details></section>`}var LA=(function(p){p=p||{};var u=typeof p<"u"?p:{},h={},x;for(x in u)u.hasOwnProperty(x)&&(h[x]=u[x]);var y=[],M="";function D(Q){return u.locateFile?u.locateFile(Q,M):M+Q}var _;typeof document<"u"&&document.currentScript&&(M=document.currentScript.src),M.indexOf("blob:")!==0?M=M.substr(0,M.lastIndexOf("/")+1):M="",_=function(q,ae,N){var e=new XMLHttpRequest;e.open("GET",q,!0),e.responseType="arraybuffer",e.onload=function(){if(e.status==200||e.status==0&&e.response){ae(e.response);return}var Te=hr(q);if(Te){ae(Te.buffer);return}N()},e.onerror=N,e.send(null)};var O=u.print||console.log.bind(console),Y=u.printErr||console.warn.bind(console);for(x in h)h.hasOwnProperty(x)&&(u[x]=h[x]);h=null,u.arguments&&(y=u.arguments);var F=0,oe=function(Q){F=Q},W=function(){return F},j=8;function ie(Q,q,ae,N){switch(ae=ae||"i8",ae.charAt(ae.length-1)==="*"&&(ae="i32"),ae){case"i1":bA[Q>>0]=q;break;case"i8":bA[Q>>0]=q;break;case"i16":JA[Q>>1]=q;break;case"i32":Ue[Q>>2]=q;break;case"i64":cr=[q>>>0,(nt=q,+ji(nt)>=1?nt>0?(Wi(+Vi(nt/4294967296),4294967295)|0)>>>0:~~+qi((nt-+(~~nt>>>0))/4294967296)>>>0:0)],Ue[Q>>2]=cr[0],Ue[Q+4>>2]=cr[1];break;case"float":vt[Q>>2]=q;break;case"double":IA[Q>>3]=q;break;default:et("invalid type for setValue: "+ae)}}function se(Q,q,ae){switch(q=q||"i8",q.charAt(q.length-1)==="*"&&(q="i32"),q){case"i1":return bA[Q>>0];case"i8":return bA[Q>>0];case"i16":return JA[Q>>1];case"i32":return Ue[Q>>2];case"i64":return Ue[Q>>2];case"float":return vt[Q>>2];case"double":return IA[Q>>3];default:et("invalid type for getValue: "+q)}return null}var fe=!1;function Ce(Q,q){Q||et("Assertion failed: "+q)}function Ae(Q){var q=u["_"+Q];return Ce(q,"Cannot call unknown function "+Q+", make sure it is exported"),q}function Se(Q,q,ae,N,e){var Qe={string:function(Me){var Oe=0;if(Me!=null&&Me!==0){var Qt=(Me.length<<2)+1;Oe=mo(Qt),lA(Me,Oe,Qt)}return Oe},array:function(Me){var Oe=mo(Me.length);return zA(Me,Oe),Oe}};function Te(Me){return q==="string"?Le(Me):q==="boolean"?!!Me:Me}var k=Ae(Q),ze=[],mA=0;if(N)for(var AA=0;AA<N.length;AA++){var Ke=Qe[ae[AA]];Ke?(mA===0&&(mA=us()),ze[AA]=Ke(N[AA])):ze[AA]=N[AA]}var qe=k.apply(null,ze);return qe=Te(qe),mA!==0&&fs(mA),qe}function $e(Q,q,ae,N){ae=ae||[];var e=ae.every(function(Te){return Te==="number"}),Qe=q!=="string";return Qe&&e&&!N?Ae(Q):function(){return Se(Q,q,ae,arguments,N)}}var ve=typeof TextDecoder<"u"?new TextDecoder("utf8"):void 0;function Ge(Q,q,ae){for(var N=q+ae,e=q;Q[e]&&!(e>=N);)++e;if(e-q>16&&Q.subarray&&ve)return ve.decode(Q.subarray(q,e));for(var Qe="";q<e;){var Te=Q[q++];if(!(Te&128)){Qe+=String.fromCharCode(Te);continue}var k=Q[q++]&63;if((Te&224)==192){Qe+=String.fromCharCode((Te&31)<<6|k);continue}var ze=Q[q++]&63;if((Te&240)==224?Te=(Te&15)<<12|k<<6|ze:Te=(Te&7)<<18|k<<12|ze<<6|Q[q++]&63,Te<65536)Qe+=String.fromCharCode(Te);else{var mA=Te-65536;Qe+=String.fromCharCode(55296|mA>>10,56320|mA&1023)}}return Qe}function Le(Q,q){return Q?Ge(fA,Q,q):""}function xA(Q,q,ae,N){if(!(N>0))return 0;for(var e=ae,Qe=ae+N-1,Te=0;Te<Q.length;++Te){var k=Q.charCodeAt(Te);if(k>=55296&&k<=57343){var ze=Q.charCodeAt(++Te);k=65536+((k&1023)<<10)|ze&1023}if(k<=127){if(ae>=Qe)break;q[ae++]=k}else if(k<=2047){if(ae+1>=Qe)break;q[ae++]=192|k>>6,q[ae++]=128|k&63}else if(k<=65535){if(ae+2>=Qe)break;q[ae++]=224|k>>12,q[ae++]=128|k>>6&63,q[ae++]=128|k&63}else{if(ae+3>=Qe)break;q[ae++]=240|k>>18,q[ae++]=128|k>>12&63,q[ae++]=128|k>>6&63,q[ae++]=128|k&63}}return q[ae]=0,ae-e}function lA(Q,q,ae){return xA(Q,fA,q,ae)}var KA=typeof TextDecoder<"u"?new TextDecoder("utf-16le"):void 0;function zA(Q,q){bA.set(Q,q)}function DA(Q,q){return Q%q>0&&(Q+=q-Q%q),Q}var wA,bA,fA,JA,pr,Ue,NA,vt,IA;function ro(Q){wA=Q,u.HEAP8=bA=new Int8Array(Q),u.HEAP16=JA=new Int16Array(Q),u.HEAP32=Ue=new Int32Array(Q),u.HEAPU8=fA=new Uint8Array(Q),u.HEAPU16=pr=new Uint16Array(Q),u.HEAPU32=NA=new Uint32Array(Q),u.HEAPF32=vt=new Float32Array(Q),u.HEAPF64=IA=new Float64Array(Q)}var Oi=5271296,ao=28384,oo=u.TOTAL_MEMORY||33554432;u.buffer?wA=u.buffer:wA=new ArrayBuffer(oo),oo=wA.byteLength,ro(wA),Ue[ao>>2]=Oi;function Ot(Q){for(;Q.length>0;){var q=Q.shift();if(typeof q=="function"){q();continue}var ae=q.func;typeof ae=="number"?q.arg===void 0?u.dynCall_v(ae):u.dynCall_vi(ae,q.arg):ae(q.arg===void 0?null:q.arg)}}var io=[],Fi=[],Qi=[],so=[];function zi(){if(u.preRun)for(typeof u.preRun=="function"&&(u.preRun=[u.preRun]);u.preRun.length;)Gi(u.preRun.shift());Ot(io)}function Ni(){Ot(Fi)}function Ii(){Ot(Qi)}function Hi(){if(u.postRun)for(typeof u.postRun=="function"&&(u.postRun=[u.postRun]);u.postRun.length;)Ui(u.postRun.shift());Ot(so)}function Gi(Q){io.unshift(Q)}function Ui(Q){so.unshift(Q)}var ji=Math.abs,qi=Math.ceil,Vi=Math.floor,Wi=Math.min,XA=0,dr=null,wt=null;function Yi(Q){XA++,u.monitorRunDependencies&&u.monitorRunDependencies(XA)}function Zi(Q){if(XA--,u.monitorRunDependencies&&u.monitorRunDependencies(XA),XA==0&&(dr!==null&&(clearInterval(dr),dr=null),wt)){var q=wt;wt=null,q()}}u.preloadedImages={},u.preloadedAudios={};var TA=null,mr="data:application/octet-stream;base64,";function no(Q){return String.prototype.startsWith?Q.startsWith(mr):Q.indexOf(mr)===0}var nt,cr;TA="data:application/octet-stream;base64,AAAAAAAAAAAAAAAAAQAAAAIAAAADAAAABAAAAAUAAAAGAAAAAQAAAAQAAAADAAAABgAAAAUAAAACAAAAAAAAAAIAAAADAAAAAQAAAAQAAAAGAAAAAAAAAAUAAAADAAAABgAAAAQAAAAFAAAAAAAAAAEAAAACAAAABAAAAAUAAAAGAAAAAAAAAAIAAAADAAAAAQAAAAUAAAACAAAAAAAAAAEAAAADAAAABgAAAAQAAAAGAAAAAAAAAAUAAAACAAAAAQAAAAQAAAADAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAEAAAAAAAAABQAAAAAAAAAAAAAAAAAAAAIAAAADAAAAAAAAAAAAAAACAAAAAAAAAAEAAAADAAAAAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAABAAAAAYAAAAAAAAABQAAAAAAAAAAAAAABAAAAAUAAAAAAAAAAAAAAAAAAAACAAAAAAAAAAYAAAAAAAAABgAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAgAAAAMAAAAEAAAABQAAAAYAAAABAAAAAgAAAAMAAAAEAAAABQAAAAYAAAAAAAAAAgAAAAMAAAAEAAAABQAAAAYAAAAAAAAAAQAAAAMAAAAEAAAABQAAAAYAAAAAAAAAAQAAAAIAAAAEAAAABQAAAAYAAAAAAAAAAQAAAAIAAAADAAAABQAAAAYAAAAAAAAAAQAAAAIAAAADAAAABAAAAAYAAAAAAAAAAQAAAAIAAAADAAAABAAAAAUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAwAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAgAAAAIAAAAAAAAAAAAAAAYAAAAAAAAAAwAAAAIAAAADAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAFAAAABAAAAAAAAAABAAAAAAAAAAAAAAAFAAAABQAAAAAAAAAAAAAAAAAAAAYAAAAAAAAABAAAAAAAAAAGAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAAFAAAAAgAAAAQAAAADAAAACAAAAAEAAAAHAAAABgAAAAkAAAAAAAAAAwAAAAIAAAACAAAABgAAAAoAAAALAAAAAAAAAAEAAAAFAAAAAwAAAA0AAAABAAAABwAAAAQAAAAMAAAAAAAAAAQAAAB/AAAADwAAAAgAAAADAAAAAAAAAAwAAAAFAAAAAgAAABIAAAAKAAAACAAAAAAAAAAQAAAABgAAAA4AAAALAAAAEQAAAAEAAAAJAAAAAgAAAAcAAAAVAAAACQAAABMAAAADAAAADQAAAAEAAAAIAAAABQAAABYAAAAQAAAABAAAAAAAAAAPAAAACQAAABMAAAAOAAAAFAAAAAEAAAAHAAAABgAAAAoAAAALAAAAGAAAABcAAAAFAAAAAgAAABIAAAALAAAAEQAAABcAAAAZAAAAAgAAAAYAAAAKAAAADAAAABwAAAANAAAAGgAAAAQAAAAPAAAAAwAAAA0AAAAaAAAAFQAAAB0AAAADAAAADAAAAAcAAAAOAAAAfwAAABEAAAAbAAAACQAAABQAAAAGAAAADwAAABYAAAAcAAAAHwAAAAQAAAAIAAAADAAAABAAAAASAAAAIQAAAB4AAAAIAAAABQAAABYAAAARAAAACwAAAA4AAAAGAAAAIwAAABkAAAAbAAAAEgAAABgAAAAeAAAAIAAAAAUAAAAKAAAAEAAAABMAAAAiAAAAFAAAACQAAAAHAAAAFQAAAAkAAAAUAAAADgAAABMAAAAJAAAAKAAAABsAAAAkAAAAFQAAACYAAAATAAAAIgAAAA0AAAAdAAAABwAAABYAAAAQAAAAKQAAACEAAAAPAAAACAAAAB8AAAAXAAAAGAAAAAsAAAAKAAAAJwAAACUAAAAZAAAAGAAAAH8AAAAgAAAAJQAAAAoAAAAXAAAAEgAAABkAAAAXAAAAEQAAAAsAAAAtAAAAJwAAACMAAAAaAAAAKgAAAB0AAAArAAAADAAAABwAAAANAAAAGwAAACgAAAAjAAAALgAAAA4AAAAUAAAAEQAAABwAAAAfAAAAKgAAACwAAAAMAAAADwAAABoAAAAdAAAAKwAAACYAAAAvAAAADQAAABoAAAAVAAAAHgAAACAAAAAwAAAAMgAAABAAAAASAAAAIQAAAB8AAAApAAAALAAAADUAAAAPAAAAFgAAABwAAAAgAAAAHgAAABgAAAASAAAANAAAADIAAAAlAAAAIQAAAB4AAAAxAAAAMAAAABYAAAAQAAAAKQAAACIAAAATAAAAJgAAABUAAAA2AAAAJAAAADMAAAAjAAAALgAAAC0AAAA4AAAAEQAAABsAAAAZAAAAJAAAABQAAAAiAAAAEwAAADcAAAAoAAAANgAAACUAAAAnAAAANAAAADkAAAAYAAAAFwAAACAAAAAmAAAAfwAAACIAAAAzAAAAHQAAAC8AAAAVAAAAJwAAACUAAAAZAAAAFwAAADsAAAA5AAAALQAAACgAAAAbAAAAJAAAABQAAAA8AAAALgAAADcAAAApAAAAMQAAADUAAAA9AAAAFgAAACEAAAAfAAAAKgAAADoAAAArAAAAPgAAABwAAAAsAAAAGgAAACsAAAA+AAAALwAAAEAAAAAaAAAAKgAAAB0AAAAsAAAANQAAADoAAABBAAAAHAAAAB8AAAAqAAAALQAAACcAAAAjAAAAGQAAAD8AAAA7AAAAOAAAAC4AAAA8AAAAOAAAAEQAAAAbAAAAKAAAACMAAAAvAAAAJgAAACsAAAAdAAAARQAAADMAAABAAAAAMAAAADEAAAAeAAAAIQAAAEMAAABCAAAAMgAAADEAAAB/AAAAPQAAAEIAAAAhAAAAMAAAACkAAAAyAAAAMAAAACAAAAAeAAAARgAAAEMAAAA0AAAAMwAAAEUAAAA2AAAARwAAACYAAAAvAAAAIgAAADQAAAA5AAAARgAAAEoAAAAgAAAAJQAAADIAAAA1AAAAPQAAAEEAAABLAAAAHwAAACkAAAAsAAAANgAAAEcAAAA3AAAASQAAACIAAAAzAAAAJAAAADcAAAAoAAAANgAAACQAAABIAAAAPAAAAEkAAAA4AAAARAAAAD8AAABNAAAAIwAAAC4AAAAtAAAAOQAAADsAAABKAAAATgAAACUAAAAnAAAANAAAADoAAAB/AAAAPgAAAEwAAAAsAAAAQQAAACoAAAA7AAAAPwAAAE4AAABPAAAAJwAAAC0AAAA5AAAAPAAAAEgAAABEAAAAUAAAACgAAAA3AAAALgAAAD0AAAA1AAAAMQAAACkAAABRAAAASwAAAEIAAAA+AAAAKwAAADoAAAAqAAAAUgAAAEAAAABMAAAAPwAAAH8AAAA4AAAALQAAAE8AAAA7AAAATQAAAEAAAAAvAAAAPgAAACsAAABUAAAARQAAAFIAAABBAAAAOgAAADUAAAAsAAAAVgAAAEwAAABLAAAAQgAAAEMAAABRAAAAVQAAADEAAAAwAAAAPQAAAEMAAABCAAAAMgAAADAAAABXAAAAVQAAAEYAAABEAAAAOAAAADwAAAAuAAAAWgAAAE0AAABQAAAARQAAADMAAABAAAAALwAAAFkAAABHAAAAVAAAAEYAAABDAAAANAAAADIAAABTAAAAVwAAAEoAAABHAAAAWQAAAEkAAABbAAAAMwAAAEUAAAA2AAAASAAAAH8AAABJAAAANwAAAFAAAAA8AAAAWAAAAEkAAABbAAAASAAAAFgAAAA2AAAARwAAADcAAABKAAAATgAAAFMAAABcAAAANAAAADkAAABGAAAASwAAAEEAAAA9AAAANQAAAF4AAABWAAAAUQAAAEwAAABWAAAAUgAAAGAAAAA6AAAAQQAAAD4AAABNAAAAPwAAAEQAAAA4AAAAXQAAAE8AAABaAAAATgAAAEoAAAA7AAAAOQAAAF8AAABcAAAATwAAAE8AAABOAAAAPwAAADsAAABdAAAAXwAAAE0AAABQAAAARAAAAEgAAAA8AAAAYwAAAFoAAABYAAAAUQAAAFUAAABeAAAAZQAAAD0AAABCAAAASwAAAFIAAABgAAAAVAAAAGIAAAA+AAAATAAAAEAAAABTAAAAfwAAAEoAAABGAAAAZAAAAFcAAABcAAAAVAAAAEUAAABSAAAAQAAAAGEAAABZAAAAYgAAAFUAAABXAAAAZQAAAGYAAABCAAAAQwAAAFEAAABWAAAATAAAAEsAAABBAAAAaAAAAGAAAABeAAAAVwAAAFMAAABmAAAAZAAAAEMAAABGAAAAVQAAAFgAAABIAAAAWwAAAEkAAABjAAAAUAAAAGkAAABZAAAAYQAAAFsAAABnAAAARQAAAFQAAABHAAAAWgAAAE0AAABQAAAARAAAAGoAAABdAAAAYwAAAFsAAABJAAAAWQAAAEcAAABpAAAAWAAAAGcAAABcAAAAUwAAAE4AAABKAAAAbAAAAGQAAABfAAAAXQAAAE8AAABaAAAATQAAAG0AAABfAAAAagAAAF4AAABWAAAAUQAAAEsAAABrAAAAaAAAAGUAAABfAAAAXAAAAE8AAABOAAAAbQAAAGwAAABdAAAAYAAAAGgAAABiAAAAbgAAAEwAAABWAAAAUgAAAGEAAAB/AAAAYgAAAFQAAABnAAAAWQAAAG8AAABiAAAAbgAAAGEAAABvAAAAUgAAAGAAAABUAAAAYwAAAFAAAABpAAAAWAAAAGoAAABaAAAAcQAAAGQAAABmAAAAUwAAAFcAAABsAAAAcgAAAFwAAABlAAAAZgAAAGsAAABwAAAAUQAAAFUAAABeAAAAZgAAAGUAAABXAAAAVQAAAHIAAABwAAAAZAAAAGcAAABbAAAAYQAAAFkAAAB0AAAAaQAAAG8AAABoAAAAawAAAG4AAABzAAAAVgAAAF4AAABgAAAAaQAAAFgAAABnAAAAWwAAAHEAAABjAAAAdAAAAGoAAABdAAAAYwAAAFoAAAB1AAAAbQAAAHEAAABrAAAAfwAAAGUAAABeAAAAcwAAAGgAAABwAAAAbAAAAGQAAABfAAAAXAAAAHYAAAByAAAAbQAAAG0AAABsAAAAXQAAAF8AAAB1AAAAdgAAAGoAAABuAAAAYgAAAGgAAABgAAAAdwAAAG8AAABzAAAAbwAAAGEAAABuAAAAYgAAAHQAAABnAAAAdwAAAHAAAABrAAAAZgAAAGUAAAB4AAAAcwAAAHIAAABxAAAAYwAAAHQAAABpAAAAdQAAAGoAAAB5AAAAcgAAAHAAAABkAAAAZgAAAHYAAAB4AAAAbAAAAHMAAABuAAAAawAAAGgAAAB4AAAAdwAAAHAAAAB0AAAAZwAAAHcAAABvAAAAcQAAAGkAAAB5AAAAdQAAAH8AAABtAAAAdgAAAHEAAAB5AAAAagAAAHYAAAB4AAAAbAAAAHIAAAB1AAAAeQAAAG0AAAB3AAAAbwAAAHMAAABuAAAAeQAAAHQAAAB4AAAAeAAAAHMAAAByAAAAcAAAAHkAAAB3AAAAdgAAAHkAAAB0AAAAeAAAAHcAAAB1AAAAcQAAAHYAAAAAAAAAAAAAAAAAAAAFAAAAAAAAAAAAAAABAAAABQAAAAEAAAAAAAAAAAAAAAEAAAAAAAAAAQAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFAAAAAAAAAAAAAAAFAAAAAAAAAAAAAAACAAAABQAAAAEAAAAAAAAA/////wEAAAAAAAAAAwAAAAQAAAACAAAAAAAAAAAAAAABAAAAAAAAAAEAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAMAAAAFAAAABQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUAAAAAAAAAAAAAAAUAAAAAAAAAAAAAAAAAAAAFAAAAAQAAAAAAAAAAAAAAAQAAAAMAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAEAAAADAAAAAAAAAAAAAAABAAAAAAAAAAMAAAADAAAAAwAAAAAAAAAAAAAAAAAAAAAAAAAFAAAAAAAAAAAAAAADAAAABQAAAAEAAAAAAAAAAAAAAAEAAAAAAAAAAQAAAAAAAAABAAAAAAAAAP////8DAAAAAAAAAAUAAAACAAAAAAAAAAAAAAAFAAAAAAAAAAAAAAAEAAAABQAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUAAAAAAAAAAAAAAAMAAAADAAAAAwAAAAMAAAAAAAAAAwAAAAAAAAAAAAAAAAAAAAMAAAAFAAAABQAAAAAAAAAAAAAAAwAAAAMAAAADAAAAAAAAAAAAAAAAAAAAAAAAAAMAAAADAAAAAwAAAAAAAAADAAAAAAAAAAAAAAAAAAAAAAAAAAMAAAAFAAAABQAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAQAAAAAAAAABAAAAAAAAAAMAAAADAAAAAwAAAAAAAAADAAAAAAAAAAAAAAD/////AwAAAAAAAAAFAAAAAgAAAAAAAAAAAAAAAAAAAAAAAAADAAAAAAAAAAAAAAADAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFAAAAAAAAAAAAAAADAAAAAAAAAAAAAAAAAAAAAwAAAAMAAAAAAAAAAAAAAAEAAAAAAAAAAQAAAAAAAAABAAAAAAAAAAAAAAABAAAAAwAAAAAAAAAAAAAAAQAAAAAAAAADAAAAAwAAAAMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUAAAAAAAAAAAAAAAMAAAADAAAAAwAAAAMAAAAAAAAAAwAAAAAAAAAAAAAAAQAAAAMAAAAAAAAAAAAAAAEAAAAAAAAAAwAAAAMAAAADAAAAAwAAAAAAAAADAAAAAAAAAAAAAAADAAAAAAAAAAMAAAAAAAAAAwAAAAAAAAAAAAAAAAAAAAMAAAAAAAAAAAAAAAMAAAAAAAAAAwAAAAAAAAAAAAAAAAAAAAMAAAADAAAAAAAAAP////8DAAAAAAAAAAUAAAACAAAAAAAAAAAAAAADAAAAAAAAAAAAAAADAAAAAwAAAAAAAAAAAAAAAwAAAAAAAAAAAAAAAwAAAAMAAAAAAAAAAAAAAAAAAAAAAAAAAwAAAAUAAAAFAAAAAAAAAAAAAAAAAAAAAAAAAAMAAAAFAAAABQAAAAAAAAAAAAAAAwAAAAMAAAADAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAwAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAwAAAAAAAAAAAAAAAwAAAAMAAAAAAAAAAAAAAAAAAAADAAAAAAAAAAMAAAAAAAAAAAAAAAMAAAADAAAAAwAAAAAAAAADAAAAAAAAAAAAAAADAAAAAwAAAAMAAAAAAAAAAwAAAAAAAAAAAAAA/////wMAAAAAAAAABQAAAAIAAAAAAAAAAAAAAAAAAAAAAAAAAwAAAAAAAAAAAAAAAwAAAAAAAAADAAAAAAAAAAAAAAAAAAAAAwAAAAMAAAAAAAAAAAAAAAMAAAAAAAAAAwAAAAAAAAADAAAAAAAAAAMAAAADAAAAAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwAAAAAAAAADAAAAAAAAAAMAAAAAAAAAAAAAAAMAAAAAAAAAAAAAAAMAAAADAAAAAAAAAAMAAAADAAAAAwAAAAAAAAAAAAAAAwAAAAAAAAAAAAAAAAAAAAMAAAAAAAAAAwAAAAAAAAAAAAAA/////wMAAAAAAAAABQAAAAIAAAAAAAAAAAAAAAMAAAADAAAAAwAAAAMAAAADAAAAAAAAAAAAAAADAAAAAwAAAAMAAAADAAAAAwAAAAAAAAAAAAAAAwAAAAMAAAADAAAAAwAAAAAAAAADAAAAAAAAAAMAAAADAAAAAwAAAAMAAAAAAAAAAwAAAAAAAAD/////AwAAAAAAAAAFAAAAAgAAAAAAAAAAAAAAAAAAAAAAAAADAAAAAAAAAAAAAAADAAAAAAAAAAMAAAADAAAAAwAAAAAAAAADAAAAAAAAAAAAAAADAAAAAAAAAAAAAAAAAAAAAwAAAAMAAAAAAAAAAwAAAAAAAAAAAAAAAwAAAAMAAAAAAAAAAAAAAAMAAAADAAAAAwAAAAAAAAAAAAAAAAAAAAAAAAADAAAAAAAAAAAAAAADAAAAAwAAAAAAAAAAAAAAAAAAAAMAAAAAAAAAAAAAAAMAAAADAAAAAAAAAAAAAAAAAAAAAwAAAAAAAAADAAAAAAAAAAAAAAD/////AwAAAAAAAAAFAAAAAgAAAAAAAAAAAAAAAwAAAAMAAAADAAAAAAAAAAAAAAADAAAAAAAAAAMAAAADAAAAAwAAAAAAAAAAAAAAAwAAAAAAAAAAAAAAAAAAAAMAAAAAAAAAAAAAAAMAAAAAAAAAAwAAAAAAAAAAAAAAAAAAAAMAAAADAAAAAAAAAAAAAAAAAAAAAwAAAAAAAAAFAAAAAAAAAAAAAAADAAAAAwAAAAMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAADAAAAAQAAAAAAAAABAAAAAAAAAAAAAAABAAAAAwAAAAEAAAAAAAAAAQAAAAAAAAAAAAAAAwAAAAAAAAADAAAAAAAAAAMAAAAAAAAAAAAAAAMAAAAAAAAAAwAAAAAAAAADAAAAAAAAAP////8DAAAAAAAAAAUAAAACAAAAAAAAAAAAAAAAAAAAAwAAAAAAAAAAAAAAAwAAAAMAAAAAAAAAAAAAAAAAAAADAAAAAAAAAAMAAAAAAAAAAAAAAAMAAAAAAAAAAAAAAAMAAAADAAAAAAAAAAAAAAADAAAAAwAAAAMAAAADAAAAAwAAAAAAAAAAAAAAAAAAAAAAAAADAAAAAAAAAAUAAAAAAAAAAAAAAAMAAAADAAAAAwAAAAMAAAADAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAwAAAAMAAAADAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwAAAAAAAAAFAAAAAAAAAAAAAAAFAAAAAAAAAAAAAAAFAAAABQAAAAAAAAAAAAAAAAAAAAMAAAAAAAAAAAAAAAMAAAADAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAMAAAAAAAAAAwAAAAAAAAAAAAAA/////wMAAAAAAAAABQAAAAIAAAAAAAAAAAAAAAMAAAADAAAAAwAAAAAAAAAAAAAAAwAAAAAAAAAFAAAAAAAAAAAAAAAFAAAABQAAAAAAAAAAAAAAAAAAAAEAAAADAAAAAQAAAAAAAAABAAAAAAAAAAMAAAADAAAAAwAAAAAAAAAAAAAAAwAAAAAAAAADAAAAAwAAAAMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAADAAAAAQAAAAAAAAABAAAAAAAAAAMAAAADAAAAAwAAAAMAAAADAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAEAAAAAAAAAAwAAAAUAAAABAAAAAAAAAP////8DAAAAAAAAAAUAAAACAAAAAAAAAAAAAAAFAAAAAAAAAAAAAAAFAAAABQAAAAAAAAAAAAAAAAAAAAEAAAAAAAAABAAAAAUAAAABAAAAAAAAAAMAAAADAAAAAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMAAAAAAAAABQAAAAAAAAAAAAAAAAAAAAAAAAADAAAAAAAAAAUAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAIAAAAFAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAEAAAADAAAAAQAAAAAAAAABAAAAAAAAAAUAAAAAAAAAAAAAAAUAAAAFAAAAAAAAAAAAAAD/////AQAAAAAAAAADAAAABAAAAAIAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAUAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAAAAAAFAAAAAAAAAAAAAAAFAAAABQAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAQAAAAUAAAABAAAAAAAAAAAAAAABAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgAAAAEAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIAAAAAAAAAAAAAAAEAAAD//////////wEAAAABAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAQAAAAEAAAAAAAAAAAAAAAAAAAADAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwAAAAEAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAsAAAACAAAAAAAAAAAAAAABAAAAAgAAAAYAAAAEAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAYAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAgAAAAAAAAABAAAAAQAAAAAAAAAAAAAAAAAAAAcAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAACAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAYAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAKAAAAAgAAAAAAAAAAAAAAAQAAAAEAAAAFAAAABgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAALAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAEAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAMAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAABAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAABwAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAsAAAABAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAHAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACgAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwAAAACAAAAAAAAAAAAAAABAAAAAwAAAAcAAAAGAAAAAQAAAAAAAAABAAAAAAAAAAAAAAAAAAAABwAAAAEAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAADAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAwAAAAAAAAABAAAAAQAAAAAAAAAAAAAAAAAAAAQAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAGAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAFAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAADgAAAAIAAAAAAAAAAAAAAAEAAAAAAAAACQAAAAUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACgAAAAEAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAAAAAAAQAAAAEAAAAAAAAAAAAAAAAAAAAMAAAAAQAAAAEAAAAAAAAAAAAAAAAAAAAAAAAABwAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAsAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAKAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADQAAAAIAAAAAAAAAAAAAAAEAAAAEAAAACAAAAAoAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAALAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAACQAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAgAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAGAAAAAgAAAAAAAAAAAAAAAQAAAAsAAAAPAAAACAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAkAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAOAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQAAAAEAAAAAAAAAAQAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAQAAAAEAAAAAAAAAAAAAAAAAAAAIAAAAAQAAAAAAAAABAAAAAAAAAAAAAAAAAAAABQAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHAAAAAgAAAAAAAAAAAAAAAQAAAAwAAAAQAAAADAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAoAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAJAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADQAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAPAAAAAAAAAAEAAAABAAAAAAAAAAAAAAAAAAAADwAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAOAAAAAQAAAAEAAAAAAAAAAAAAAAAAAAAAAAAADQAAAAEAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAUAAAACAAAAAAAAAAAAAAABAAAACgAAABMAAAAIAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAkAAAABAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAOAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAEQAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAwAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEQAAAAAAAAABAAAAAQAAAAAAAAAAAAAAAAAAAA8AAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAQAAAAAQAAAAAAAAABAAAAAAAAAAAAAAAAAAAACQAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAANAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAAAAAIAAAAAAAAAAAAAAAEAAAANAAAAEQAAAA0AAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAARAAAAAQAAAAAAAAABAAAAAAAAAAAAAAAAAAAAEwAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAA4AAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAATAAAAAAAAAAEAAAABAAAAAAAAAAAAAAAAAAAAEQAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAA0AAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAARAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAkAAAACAAAAAAAAAAAAAAABAAAADgAAABIAAAAPAAAAAQAAAAAAAAABAAAAAAAAAAAAAAAAAAAADwAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABIAAAAAAAAAAQAAAAEAAAAAAAAAAAAAAAAAAAASAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAEwAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAABEAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAATAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEgAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAABIAAAABAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAATAAAAAgAAAAAAAAAAAAAAAQAAAP//////////EwAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAATAAAAAQAAAAAAAAABAAAAAAAAAAAAAAAAAAAAEgAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAASAAAAAAAAABgAAAAAAAAAIQAAAAAAAAAeAAAAAAAAACAAAAADAAAAMQAAAAEAAAAwAAAAAwAAADIAAAADAAAACAAAAAAAAAAFAAAABQAAAAoAAAAFAAAAFgAAAAAAAAAQAAAAAAAAABIAAAAAAAAAKQAAAAEAAAAhAAAAAAAAAB4AAAAAAAAABAAAAAAAAAAAAAAABQAAAAIAAAAFAAAADwAAAAEAAAAIAAAAAAAAAAUAAAAFAAAAHwAAAAEAAAAWAAAAAAAAABAAAAAAAAAAAgAAAAAAAAAGAAAAAAAAAA4AAAAAAAAACgAAAAAAAAALAAAAAAAAABEAAAADAAAAGAAAAAEAAAAXAAAAAwAAABkAAAADAAAAAAAAAAAAAAABAAAABQAAAAkAAAAFAAAABQAAAAAAAAACAAAAAAAAAAYAAAAAAAAAEgAAAAEAAAAKAAAAAAAAAAsAAAAAAAAABAAAAAEAAAADAAAABQAAAAcAAAAFAAAACAAAAAEAAAAAAAAAAAAAAAEAAAAFAAAAEAAAAAEAAAAFAAAAAAAAAAIAAAAAAAAABwAAAAAAAAAVAAAAAAAAACYAAAAAAAAACQAAAAAAAAATAAAAAAAAACIAAAADAAAADgAAAAEAAAAUAAAAAwAAACQAAAADAAAAAwAAAAAAAAANAAAABQAAAB0AAAAFAAAAAQAAAAAAAAAHAAAAAAAAABUAAAAAAAAABgAAAAEAAAAJAAAAAAAAABMAAAAAAAAABAAAAAIAAAAMAAAABQAAABoAAAAFAAAAAAAAAAEAAAADAAAAAAAAAA0AAAAFAAAAAgAAAAEAAAABAAAAAAAAAAcAAAAAAAAAGgAAAAAAAAAqAAAAAAAAADoAAAAAAAAAHQAAAAAAAAArAAAAAAAAAD4AAAADAAAAJgAAAAEAAAAvAAAAAwAAAEAAAAADAAAADAAAAAAAAAAcAAAABQAAACwAAAAFAAAADQAAAAAAAAAaAAAAAAAAACoAAAAAAAAAFQAAAAEAAAAdAAAAAAAAACsAAAAAAAAABAAAAAMAAAAPAAAABQAAAB8AAAAFAAAAAwAAAAEAAAAMAAAAAAAAABwAAAAFAAAABwAAAAEAAAANAAAAAAAAABoAAAAAAAAAHwAAAAAAAAApAAAAAAAAADEAAAAAAAAALAAAAAAAAAA1AAAAAAAAAD0AAAADAAAAOgAAAAEAAABBAAAAAwAAAEsAAAADAAAADwAAAAAAAAAWAAAABQAAACEAAAAFAAAAHAAAAAAAAAAfAAAAAAAAACkAAAAAAAAAKgAAAAEAAAAsAAAAAAAAADUAAAAAAAAABAAAAAQAAAAIAAAABQAAABAAAAAFAAAADAAAAAEAAAAPAAAAAAAAABYAAAAFAAAAGgAAAAEAAAAcAAAAAAAAAB8AAAAAAAAAMgAAAAAAAAAwAAAAAAAAADEAAAADAAAAIAAAAAAAAAAeAAAAAwAAACEAAAADAAAAGAAAAAMAAAASAAAAAwAAABAAAAADAAAARgAAAAAAAABDAAAAAAAAAEIAAAADAAAANAAAAAMAAAAyAAAAAAAAADAAAAAAAAAAJQAAAAMAAAAgAAAAAAAAAB4AAAADAAAAUwAAAAAAAABXAAAAAwAAAFUAAAADAAAASgAAAAMAAABGAAAAAAAAAEMAAAAAAAAAOQAAAAEAAAA0AAAAAwAAADIAAAAAAAAAGQAAAAAAAAAXAAAAAAAAABgAAAADAAAAEQAAAAAAAAALAAAAAwAAAAoAAAADAAAADgAAAAMAAAAGAAAAAwAAAAIAAAADAAAALQAAAAAAAAAnAAAAAAAAACUAAAADAAAAIwAAAAMAAAAZAAAAAAAAABcAAAAAAAAAGwAAAAMAAAARAAAAAAAAAAsAAAADAAAAPwAAAAAAAAA7AAAAAwAAADkAAAADAAAAOAAAAAMAAAAtAAAAAAAAACcAAAAAAAAALgAAAAMAAAAjAAAAAwAAABkAAAAAAAAAJAAAAAAAAAAUAAAAAAAAAA4AAAADAAAAIgAAAAAAAAATAAAAAwAAAAkAAAADAAAAJgAAAAMAAAAVAAAAAwAAAAcAAAADAAAANwAAAAAAAAAoAAAAAAAAABsAAAADAAAANgAAAAMAAAAkAAAAAAAAABQAAAAAAAAAMwAAAAMAAAAiAAAAAAAAABMAAAADAAAASAAAAAAAAAA8AAAAAwAAAC4AAAADAAAASQAAAAMAAAA3AAAAAAAAACgAAAAAAAAARwAAAAMAAAA2AAAAAwAAACQAAAAAAAAAQAAAAAAAAAAvAAAAAAAAACYAAAADAAAAPgAAAAAAAAArAAAAAwAAAB0AAAADAAAAOgAAAAMAAAAqAAAAAwAAABoAAAADAAAAVAAAAAAAAABFAAAAAAAAADMAAAADAAAAUgAAAAMAAABAAAAAAAAAAC8AAAAAAAAATAAAAAMAAAA+AAAAAAAAACsAAAADAAAAYQAAAAAAAABZAAAAAwAAAEcAAAADAAAAYgAAAAMAAABUAAAAAAAAAEUAAAAAAAAAYAAAAAMAAABSAAAAAwAAAEAAAAAAAAAASwAAAAAAAABBAAAAAAAAADoAAAADAAAAPQAAAAAAAAA1AAAAAwAAACwAAAADAAAAMQAAAAMAAAApAAAAAwAAAB8AAAADAAAAXgAAAAAAAABWAAAAAAAAAEwAAAADAAAAUQAAAAMAAABLAAAAAAAAAEEAAAAAAAAAQgAAAAMAAAA9AAAAAAAAADUAAAADAAAAawAAAAAAAABoAAAAAwAAAGAAAAADAAAAZQAAAAMAAABeAAAAAAAAAFYAAAAAAAAAVQAAAAMAAABRAAAAAwAAAEsAAAAAAAAAOQAAAAAAAAA7AAAAAAAAAD8AAAADAAAASgAAAAAAAABOAAAAAwAAAE8AAAADAAAAUwAAAAMAAABcAAAAAwAAAF8AAAADAAAAJQAAAAAAAAAnAAAAAwAAAC0AAAADAAAANAAAAAAAAAA5AAAAAAAAADsAAAAAAAAARgAAAAMAAABKAAAAAAAAAE4AAAADAAAAGAAAAAAAAAAXAAAAAwAAABkAAAADAAAAIAAAAAMAAAAlAAAAAAAAACcAAAADAAAAMgAAAAMAAAA0AAAAAAAAADkAAAAAAAAALgAAAAAAAAA8AAAAAAAAAEgAAAADAAAAOAAAAAAAAABEAAAAAwAAAFAAAAADAAAAPwAAAAMAAABNAAAAAwAAAFoAAAADAAAAGwAAAAAAAAAoAAAAAwAAADcAAAADAAAAIwAAAAAAAAAuAAAAAAAAADwAAAAAAAAALQAAAAMAAAA4AAAAAAAAAEQAAAADAAAADgAAAAAAAAAUAAAAAwAAACQAAAADAAAAEQAAAAMAAAAbAAAAAAAAACgAAAADAAAAGQAAAAMAAAAjAAAAAAAAAC4AAAAAAAAARwAAAAAAAABZAAAAAAAAAGEAAAADAAAASQAAAAAAAABbAAAAAwAAAGcAAAADAAAASAAAAAMAAABYAAAAAwAAAGkAAAADAAAAMwAAAAAAAABFAAAAAwAAAFQAAAADAAAANgAAAAAAAABHAAAAAAAAAFkAAAAAAAAANwAAAAMAAABJAAAAAAAAAFsAAAADAAAAJgAAAAAAAAAvAAAAAwAAAEAAAAADAAAAIgAAAAMAAAAzAAAAAAAAAEUAAAADAAAAJAAAAAMAAAA2AAAAAAAAAEcAAAAAAAAAYAAAAAAAAABoAAAAAAAAAGsAAAADAAAAYgAAAAAAAABuAAAAAwAAAHMAAAADAAAAYQAAAAMAAABvAAAAAwAAAHcAAAADAAAATAAAAAAAAABWAAAAAwAAAF4AAAADAAAAUgAAAAAAAABgAAAAAAAAAGgAAAAAAAAAVAAAAAMAAABiAAAAAAAAAG4AAAADAAAAOgAAAAAAAABBAAAAAwAAAEsAAAADAAAAPgAAAAMAAABMAAAAAAAAAFYAAAADAAAAQAAAAAMAAABSAAAAAAAAAGAAAAAAAAAAVQAAAAAAAABXAAAAAAAAAFMAAAADAAAAZQAAAAAAAABmAAAAAwAAAGQAAAADAAAAawAAAAMAAABwAAAAAwAAAHIAAAADAAAAQgAAAAAAAABDAAAAAwAAAEYAAAADAAAAUQAAAAAAAABVAAAAAAAAAFcAAAAAAAAAXgAAAAMAAABlAAAAAAAAAGYAAAADAAAAMQAAAAAAAAAwAAAAAwAAADIAAAADAAAAPQAAAAMAAABCAAAAAAAAAEMAAAADAAAASwAAAAMAAABRAAAAAAAAAFUAAAAAAAAAXwAAAAAAAABcAAAAAAAAAFMAAAAAAAAATwAAAAAAAABOAAAAAAAAAEoAAAADAAAAPwAAAAEAAAA7AAAAAwAAADkAAAADAAAAbQAAAAAAAABsAAAAAAAAAGQAAAAFAAAAXQAAAAEAAABfAAAAAAAAAFwAAAAAAAAATQAAAAEAAABPAAAAAAAAAE4AAAAAAAAAdQAAAAQAAAB2AAAABQAAAHIAAAAFAAAAagAAAAEAAABtAAAAAAAAAGwAAAAAAAAAWgAAAAEAAABdAAAAAQAAAF8AAAAAAAAAWgAAAAAAAABNAAAAAAAAAD8AAAAAAAAAUAAAAAAAAABEAAAAAAAAADgAAAADAAAASAAAAAEAAAA8AAAAAwAAAC4AAAADAAAAagAAAAAAAABdAAAAAAAAAE8AAAAFAAAAYwAAAAEAAABaAAAAAAAAAE0AAAAAAAAAWAAAAAEAAABQAAAAAAAAAEQAAAAAAAAAdQAAAAMAAABtAAAABQAAAF8AAAAFAAAAcQAAAAEAAABqAAAAAAAAAF0AAAAAAAAAaQAAAAEAAABjAAAAAQAAAFoAAAAAAAAAaQAAAAAAAABYAAAAAAAAAEgAAAAAAAAAZwAAAAAAAABbAAAAAAAAAEkAAAADAAAAYQAAAAEAAABZAAAAAwAAAEcAAAADAAAAcQAAAAAAAABjAAAAAAAAAFAAAAAFAAAAdAAAAAEAAABpAAAAAAAAAFgAAAAAAAAAbwAAAAEAAABnAAAAAAAAAFsAAAAAAAAAdQAAAAIAAABqAAAABQAAAFoAAAAFAAAAeQAAAAEAAABxAAAAAAAAAGMAAAAAAAAAdwAAAAEAAAB0AAAAAQAAAGkAAAAAAAAAdwAAAAAAAABvAAAAAAAAAGEAAAAAAAAAcwAAAAAAAABuAAAAAAAAAGIAAAADAAAAawAAAAEAAABoAAAAAwAAAGAAAAADAAAAeQAAAAAAAAB0AAAAAAAAAGcAAAAFAAAAeAAAAAEAAAB3AAAAAAAAAG8AAAAAAAAAcAAAAAEAAABzAAAAAAAAAG4AAAAAAAAAdQAAAAEAAABxAAAABQAAAGkAAAAFAAAAdgAAAAEAAAB5AAAAAAAAAHQAAAAAAAAAcgAAAAEAAAB4AAAAAQAAAHcAAAAAAAAAcgAAAAAAAABwAAAAAAAAAGsAAAAAAAAAZAAAAAAAAABmAAAAAAAAAGUAAAADAAAAUwAAAAEAAABXAAAAAwAAAFUAAAADAAAAdgAAAAAAAAB4AAAAAAAAAHMAAAAFAAAAbAAAAAEAAAByAAAAAAAAAHAAAAAAAAAAXAAAAAEAAABkAAAAAAAAAGYAAAAAAAAAdQAAAAAAAAB5AAAABQAAAHcAAAAFAAAAbQAAAAEAAAB2AAAAAAAAAHgAAAAAAAAAXwAAAAEAAABsAAAAAQAAAHIAAAAAAAAAGC1EVPsh+T8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABgtRFT7Ifk/GC1EVPsh+T8AAAAAAAAAAAAAAAAAAAAAGC1EVPsh+T8AAAAAAAAAABgtRFT7IQlAGC1EVPsh+T8AAAAAAAAAAAAAAAAAAAAAGC1EVPshCUAAAAAAAAAAABgtRFT7Ifm/GC1EVPsh+T8AAAAAAAAAAAAAAAAAAAAAGC1EVPsh+b8AAAAAAAAAAAAAAAAAAAAAGC1EVPsh+b8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABgtRFT7Ifm/GC1EVPsh+b8AAAAAAAAAAAAAAAAAAAAAGC1EVPsh+b8AAAAAAAAAABgtRFT7IQnAGC1EVPsh+b8AAAAAAAAAAAAAAAAAAAAAGC1EVPshCcAAAAAAAAAAABgtRFT7Ifk/GC1EVPsh+b8AAAAAAAAAAAAAAAAAAAAAGC1EVPsh+T8AAAAAAAAAAAAAAAAAAAAAAAAAAAMAAAAGAAAAAgAAAAUAAAABAAAABAAAAAAAAAAAAAAABQAAAAMAAAABAAAABgAAAAQAAAACAAAAAAAAAMpi5RexJsw/BlIKPVwR5T95Wyu0/QjnP5PjoT7YYcu/mBhKZ6zrwj8wRYS7NebuP3qW6geh+Ls/SLrixebL3r+pcyymN9XrPwmkNHp7xec/GWNMZVAA17+82s+x2BLiPwn2ytbJ9ek/LgEH1sMS1j8yp/2LhTfeP+SnWwtQBbu/d38gkp5X7z8ytsuHaADGPzUYObdf1+m/7IauECWhwz+cjSACjzniP76Z+wUhN9K/1+GEKzup67+/GYr/04baPw6idWOvsuc/ZedTWsRa5b/EJQOuRzi0v/OncYhHPes/h49PixY53j+i8wWfC03Nvw2idWOvsue/ZedTWsRa5T/EJQOuRzi0P/KncYhHPeu/iY9PixY53r+i8wWfC03NP9anWwtQBbs/d38gkp5X778ytsuHaADGvzUYObdf1+k/74auECWhw7+cjSACjzniv8CZ+wUhN9I/1uGEKzup6z+/GYr/04bavwmkNHp7xee/F2NMZVAA1z+82s+x2BLivwr2ytbJ9em/KwEH1sMS1r8yp/2LhTfev81i5RexJsy/BlIKPVwR5b95Wyu0/Qjnv5DjoT7YYcs/nBhKZ6zrwr8wRYS7Nebuv3OW6geh+Lu/SLrixebL3j+pcyymN9Xrv8rHIFfWehZAMBwUdlo0DECTUc17EOb2PxpVB1SWChdAzjbhb9pTDUDQhmdvECX5P9FlMKCC9+g/IIAzjELgE0DajDngMv8GQFhWDmDPjNs/y1guLh96EkAxPi8k7DIEQJCc4URlhRhA3eLKKLwkEECqpNAyTBD/P6xpjXcDiwVAFtl//cQm4z+Ibt3XKiYTQM7mCLUb3QdAoM1t8yVv7D8aLZv2Nk8UQEAJPV5nQwxAtSsfTCoE9z9TPjXLXIIWQBVanC5W9AtAYM3d7Adm9j++5mQz1FoWQBUThyaVBghAwH5muQsV7T89Q1qv82MUQJoWGOfNuBdAzrkClkmwDkDQjKq77t37Py+g0dtitsE/ZwAMTwVPEUBojepluNwBQGYbtuW+t9w/HNWIJs6MEkDTNuQUSlgEQKxktPP5TcQ/ixbLB8JjEUCwuWjXMQYCQAS/R09FkRdAowpiZjhhDkB7LmlczD/7P01iQmhhsAVAnrtTwDy84z/Z6jfQ2TgTQChOCXMnWwpAhrW3daoz8z/HYJvVPI4VQLT3ik5FcA5Angi7LOZd+z+NNVzDy5gXQBXdvVTFUA1AYNMgOeYe+T8+qHXGCwkXQKQTOKwa5AJA8gFVoEMW0T+FwzJyttIRQAEAAAD/////BwAAAP////8xAAAA/////1cBAAD/////YQkAAP////+nQQAA/////5HLAQD/////95AMAP/////B9lcAAAAAAAAAAAAAAAAAAgAAAP////8OAAAA/////2IAAAD/////rgIAAP/////CEgAA/////06DAAD/////IpcDAP/////uIRkA/////4LtrwAAAAAAAAAAAAAAAAAAAAAAAgAAAP//////////AQAAAAMAAAD//////////////////////////////////////////////////////////////////////////wEAAAAAAAAAAgAAAP///////////////wMAAAD//////////////////////////////////////////////////////////////////////////wEAAAAAAAAAAgAAAP///////////////wMAAAD//////////////////////////////////////////////////////////////////////////wEAAAAAAAAAAgAAAP///////////////wMAAAD//////////////////////////////////////////////////////////wIAAAD//////////wEAAAAAAAAA/////////////////////wMAAAD/////////////////////////////////////////////////////AwAAAP////////////////////8AAAAA/////////////////////wEAAAD///////////////8CAAAA////////////////////////////////AwAAAP////////////////////8AAAAA////////////////AgAAAAEAAAD/////////////////////////////////////////////////////AwAAAP////////////////////8AAAAA////////////////AgAAAAEAAAD/////////////////////////////////////////////////////AwAAAP////////////////////8AAAAA////////////////AgAAAAEAAAD/////////////////////////////////////////////////////AwAAAP////////////////////8AAAAA////////////////AgAAAAEAAAD/////////////////////////////////////////////////////AQAAAAIAAAD///////////////8AAAAA/////////////////////wMAAAD/////////////////////////////////////////////////////AQAAAAIAAAD///////////////8AAAAA/////////////////////wMAAAD/////////////////////////////////////////////////////AQAAAAIAAAD///////////////8AAAAA/////////////////////wMAAAD/////////////////////////////////////////////////////AQAAAAIAAAD///////////////8AAAAA/////////////////////wMAAAD///////////////////////////////8CAAAA////////////////AQAAAP////////////////////8AAAAA/////////////////////wMAAAD/////////////////////////////////////////////////////AwAAAP////////////////////8AAAAAAQAAAP//////////AgAAAP//////////////////////////////////////////////////////////AwAAAP///////////////wIAAAAAAAAAAQAAAP//////////////////////////////////////////////////////////////////////////AwAAAP///////////////wIAAAAAAAAAAQAAAP//////////////////////////////////////////////////////////////////////////AwAAAP///////////////wIAAAAAAAAAAQAAAP//////////////////////////////////////////////////////////////////////////AwAAAAEAAAD//////////wIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAAAgAAAAAAAAACAAAAAQAAAAEAAAACAAAAAgAAAAAAAAAFAAAABQAAAAAAAAACAAAAAgAAAAMAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAAAAAAAAAAIAAAABAAAAAgAAAAIAAAACAAAAAAAAAAUAAAAGAAAAAAAAAAIAAAACAAAAAwAAAAIAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAIAAAAAAAAAAgAAAAEAAAADAAAAAgAAAAIAAAAAAAAABQAAAAcAAAAAAAAAAgAAAAIAAAADAAAAAwAAAAAAAAAAAAAAAAAAAAAAAAACAAAAAgAAAAAAAAACAAAAAQAAAAQAAAACAAAAAgAAAAAAAAAFAAAACAAAAAAAAAACAAAAAgAAAAMAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAMAAAACAAAAAAAAAAIAAAABAAAAAAAAAAIAAAACAAAAAAAAAAUAAAAJAAAAAAAAAAIAAAACAAAAAwAAAAUAAAAAAAAAAAAAAAAAAAAAAAAACgAAAAIAAAACAAAAAAAAAAMAAAAOAAAAAgAAAAAAAAACAAAAAwAAAAAAAAAAAAAAAgAAAAIAAAADAAAABgAAAAAAAAAAAAAAAAAAAAAAAAALAAAAAgAAAAIAAAAAAAAAAwAAAAoAAAACAAAAAAAAAAIAAAADAAAAAQAAAAAAAAACAAAAAgAAAAMAAAAHAAAAAAAAAAAAAAAAAAAAAAAAAAwAAAACAAAAAgAAAAAAAAADAAAACwAAAAIAAAAAAAAAAgAAAAMAAAACAAAAAAAAAAIAAAACAAAAAwAAAAgAAAAAAAAAAAAAAAAAAAAAAAAADQAAAAIAAAACAAAAAAAAAAMAAAAMAAAAAgAAAAAAAAACAAAAAwAAAAMAAAAAAAAAAgAAAAIAAAADAAAACQAAAAAAAAAAAAAAAAAAAAAAAAAOAAAAAgAAAAIAAAAAAAAAAwAAAA0AAAACAAAAAAAAAAIAAAADAAAABAAAAAAAAAACAAAAAgAAAAMAAAAKAAAAAAAAAAAAAAAAAAAAAAAAAAUAAAACAAAAAgAAAAAAAAADAAAABgAAAAIAAAAAAAAAAgAAAAMAAAAPAAAAAAAAAAIAAAACAAAAAwAAAAsAAAAAAAAAAAAAAAAAAAAAAAAABgAAAAIAAAACAAAAAAAAAAMAAAAHAAAAAgAAAAAAAAACAAAAAwAAABAAAAAAAAAAAgAAAAIAAAADAAAADAAAAAAAAAAAAAAAAAAAAAAAAAAHAAAAAgAAAAIAAAAAAAAAAwAAAAgAAAACAAAAAAAAAAIAAAADAAAAEQAAAAAAAAACAAAAAgAAAAMAAAANAAAAAAAAAAAAAAAAAAAAAAAAAAgAAAACAAAAAgAAAAAAAAADAAAACQAAAAIAAAAAAAAAAgAAAAMAAAASAAAAAAAAAAIAAAACAAAAAwAAAA4AAAAAAAAAAAAAAAAAAAAAAAAACQAAAAIAAAACAAAAAAAAAAMAAAAFAAAAAgAAAAAAAAACAAAAAwAAABMAAAAAAAAAAgAAAAIAAAADAAAADwAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAAgAAAAAAAAACAAAAAQAAABMAAAACAAAAAgAAAAAAAAAFAAAACgAAAAAAAAACAAAAAgAAAAMAAAAQAAAAAAAAAAAAAAAAAAAAAAAAABEAAAACAAAAAAAAAAIAAAABAAAADwAAAAIAAAACAAAAAAAAAAUAAAALAAAAAAAAAAIAAAACAAAAAwAAABEAAAAAAAAAAAAAAAAAAAAAAAAAEgAAAAIAAAAAAAAAAgAAAAEAAAAQAAAAAgAAAAIAAAAAAAAABQAAAAwAAAAAAAAAAgAAAAIAAAADAAAAEgAAAAAAAAAAAAAAAAAAAAAAAAATAAAAAgAAAAAAAAACAAAAAQAAABEAAAACAAAAAgAAAAAAAAAFAAAADQAAAAAAAAACAAAAAgAAAAMAAAATAAAAAAAAAAAAAAAAAAAAAAAAAA8AAAACAAAAAAAAAAIAAAABAAAAEgAAAAIAAAACAAAAAAAAAAUAAAAOAAAAAAAAAAIAAAACAAAAAwAAAAIAAAABAAAAAAAAAAEAAAACAAAAAAAAAAAAAAACAAAAAQAAAAAAAAABAAAAAgAAAAEAAAAAAAAAAgAAAAAAAAAFAAAABAAAAAAAAAABAAAABQAAAAAAAAAAAAAABQAAAAQAAAAAAAAAAQAAAAUAAAAEAAAAAAAAAAUAAAAAAAAAAgAAAAEAAAAAAAAAAQAAAAIAAAAAAAAAAAAAAAIAAAABAAAAAAAAAAEAAAACAAAAAQAAAAAAAAACAAAAAgAAAAAAAAABAAAAAAAAAAAAAAAFAAAABAAAAAAAAAABAAAABQAAAAAAAAAAAAAABQAAAAQAAAAAAAAAAQAAAAUAAAAEAAAAAAAAAAUAAAAFAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAQAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAABAAAAAAAAAAABAAAAAAEAAAAAAAAAAAEAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAQAAAAAAAAAAAAEAAAAAAAAAAAAAOgehWlKfUEEz1zLi+JsiQa2og3wcMfVAWCbHorc0yEDi+Yn/Y6mbQJ11/mfsnG9At6bnG4UQQkBvMCQWKqUUQJVmwwswmOc/3hVgVBL3uj//qqOEOdGOPw/WDN4gnGE/H3ANkCUgND+AA8btKgAHPwTXBqJVSdo+XfRQAqsKrj4fc+zLYbSPQklEmCZHv2FCUP+uDso1NEKYtPhwphUHQptxnyFXYdpB7CddZAMmrkGAt1AxSTqBQUibBVdTsFNBSuX3MV+AJkFocv82SLf5QAqmgj7AY81A23VDSEnLoEDGEJVSeDFzQDYrqvBk70VA8U157pcRGUBWfEF+ZKbsP6phvycGBZRAJbod0OgwfkCp+L8jatBmQCjl3pGrPlFAfMWm114SOkButwtqS7UjQHQwbcjXyw1A8jnLuuyA9j9KwjL0VwHhPyotk0lcs8k/Q5PvEs9rsz+SfsOQEVqdPzUAKDojLoY/WJz/kcjCcD8YFu070FRZPyoLC2BdJEM/YOXQAuiMM0HIBz1bw3sdQdV46aaHRwZByatzjDPX8EDb3Jie8HXZQCJxj6ULP8NAUaG6uRAZrUCWdmou5/mVQLb9huRPm4BAhvoCHygZaUCuX/I3SPdSQC9/bC/1qTxAfKxsYQ6pJUCuslH+N14QQMS/cv7SvPg/Ol8maYKx4j8AAAAA/////wAAAAAAAAAAAAAAAAAAAAAAAAAA/////////////////////////////////////wAAAAD/////AAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAA/////wAAAAAAAAAAAQAAAAEAAAAAAAAAAAAAAP////8AAAAABQAAAAAAAAAAAAAAAAAAAAAAAAD/////BQAAAAUAAAAAAAAAAAAAAAAAAAAAAAAA/////wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP////////////////////////////////////8AAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQAAAAAAAAAFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/////////////////////////////////////AAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAABQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAABQAAAAEAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/////////////////////////////////////wAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAEAAAABAAAAAQAAAAAAAAABAAAAAAAAAAUAAAABAAAAAQAAAAAAAAAAAAAAAQAAAAEAAAAAAAAAAQAAAAEAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQEAAAAAAAEAAQAAAQEAAAAAAAEAAAABAAAAAQABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAAAAAABAAAAAAAAAAAAAAABAAAAAQAAAAEAAAAAAAAAAAAAAAEAAAAAAAAAAQAAAAEAAAABAAAAAAAAAAAAAAAAAAAAAAAAAKriWFiWZfg/Y2nmTbY/8z8MHSPSqmnjv6hnn18HR3c/quJYWJZl+D/jq5TzDdzyPwwdI9KqaeO/u0kC1eFSBECq4lhYlmX4P69pJmt7c/E/NnkJi6jSBsDESFlzKkr6P33ArMz7sfY/o2q2uqM08D+oZ59fB0d3PzEqCi3qrvK/kmm4ANp49D+4wS2wzhzvP9WJvyAnx+E/upcY75RVx7+95t+9y0T1P9L18g1caO0/k6CkRyVzAEBf99+e/GjxP6QMsuuLQ/U/PlP4Qr8q7j8Mb/GO2GMCwLl2K/DQIghAePiwytEp9D9UHrsuI/nqPzjMedJ+yuy/k6xgf58n/L+XoQtn22DzP2lzCnsYk+s/JhUSDI4P8z+8lFcBhgTcPxOqKRxEX/M/89MEdoPQ6j8OKQaXDob7vzWwNvblgAPAzGkxMcl88j9Nm4okPkbpP0vI89vxSgRAdac2Z6W2/T+6UFOMC3zyP/+2XEF3hug/QqhELwGKCMAwdlQerEoEQFcr/B+VnvE/hB1hfFzT5j8wdsE/Da64P0hIvnF/sOC/KH/hrXUg8T9bI5OQHaLlP+mYzla7td6/CtKG6iOm8b8FW3TV8oXwP8ORhtNuJ+c/q8JrTMz/AcC8PaUl+PUFwAXv9rkMT/A/m+sAswr15D+7hk/O3yvkP6c/yVsOHKI/qqAX9idJ8D/8hNz1KNPiP7xSXh3Ggvg/epbkiKr57T/23/LB1GLvP4GTTeNZi+M/W4TqlTheBcDupZgIdYUIQGwlcW3YZO8/tQvDXQ3H4j8Bt+sf9DkAQMdFie+nNvg/Z5Uh1wDX7j9h5X2d4KjhPxMJ1ZVT4Pa/evqB8xB//7+W183U9QLsPwzNxsC7AOA/af/LqCnK/r/lPceQ0FQDwHoY0nYIW+w/bHNSHrTg4D/DFcMAdabuv2sz5Ojhnve/FvLf01HN6z/tEDL2Hz/gP0bBv0KUhPA/pd7sEnMc4D8EGon4Lo7sP5NVbYtSON8/DAMC50odBkB+Z2J8MGYCQIhlM1gubOo/FssiPwWy4D8OIlGqRnkCQAd1vopp6f4/QS1keLLK6T9rfoBuT7LZP3KQbH5ugwjAjqVPXTmbBUBL/JxcqR3qP3oSeovuktg/Y6pRhJmqy7+0kwuU0Yjmv2wvsfFmQ+g/R98lJFqQ2T/IGb5gjLkCwK3mNff3kQbAqDznPFM86T+iiP0FfsvYP7fzKG6Mls0/h7+at2btzL8tsUTgk+LmP/YEIrTDINU/WmwKoVjA5L9aC02r6FHxvzzFCT/Qg+Y/nx0V97en0j8+1toJOm77P1kZ7h8KjfQ/GBbbqxgk5j9RGXM79G/SP+beHsWmweQ/9REi4eX0xD/V9s+kmMHkP+pb9yNs09A/c5ERjVDTAECqEr3OBCH7P14ILfMECOU/piRx4P8P0j+JYU//bfL0Pw62fw28B+w/l5YW2Ga45D9+CyKRbenOP5cH6fHy1/S/o/egk03++r91nTYRL/bjP3fHN6OJVdA/7xXQh1XLBcAB3g6tBdUIQKW2KnGYjeQ/SqIpagclyz8F9P3YgNL6v9H6NBsZ8QDAW2k5L5Qs4z/0axa1l6zLP1GE65Mu4wNAwfX+BYmWAEBBgJP90M3hP6/03qhPLdA/zqo5bJz2778/ESlPCTn1v7JkhGyvzuE/DM7sj5twwz/6xbXLavYGQH29RFRGkgNA7bOXVSJ54T9fEhTHO/TDP+8t+HMOiwDAxa0SbGTtA8Atii7y0mLgP4cecHFB3sM/uPUpyv+K7j8nktD1/WvhP2cWmi772d8/Fj7uU9kEvD8oKOESLzKmvwSdCqrHdNu/XCluGsvI3T929OW5md+uP9dP6rXcZNq/gXM+ggzL6b+eKjsPgJncP6i1e9aVu7E/2CnPNJyD1D/DnyGgSe+xvy8k7g9bp9s/nYmLvHn1sz9cFOwApH8IwGa6Mjy9cgZAJr95SiSW2z8rCkhOFvqdP3SIKmO/UwPAEy0zkN7bBsCds8Hg/13YP1zv413hVGi/FVtqixSn6L9XAPQGul3yv7SGu2BoCNk/n94bv7Maj79p13T6X9z3P45MPCW3WvI/rU/8/LRj1T9cgR6SXd+ZPymL2DstbPI/8s/pAkIz6z/fmoB+8efYPz2XyfWgYaa/6wys72AW/j8LZImhgrf3P729Zla/n9U/ySB8B3PBqL8O2nhevvbxv17+5A+n6fe/YrGIqEGB1T+wCEGbkhaxv989QHVE5wFAzd12PTu3/T9AHUPZY2DUP3SQDST0zq2/JCxAlIoj5T+Mhe1IJkrQP/cRpl8QhtU/amc4seFts79khiUSVaz3vxYfWtjPwf2/CHscxQqD0j/ctUBQ9my3v0POnFiyXv2/pjjn2Ju/AcDk45DwBhPRP/GjwlCrv7m/aT2ciwolBsAQOzHr/wUJQCzpq5UYvtI/gDCf3SlCwb+4i7S+mukEQBDA1f8mowFA2utnRN3KyT9T+9EYAVG6v9/IVZ0enrE/7NbRtdGfzr/8y8GpRz7LP3U0vTSk18e/JzHEcwiBB0AGm8Q7AJkEQNLciyt4Esk/gLou5zoQxr+RrOfM91oBwEzd36KybgTAgLou5zoQxj/S3IsreBLJv1gCch0OHO8/FD+RxSLN4j91NL00pNfHP/zLwalHPsu/nL7/By4Pyr8tSP5h7CPiv1P70RgBUbo/2utnRN3Kyb/KfllfCpUIwLkP5zj+NwdAgDCf3SlCwT8s6auVGL7Sv2aFPlaC4eC/XrS5UVH77b/xo8JQq7+5P+TjkPAGE9G/Q30/RYbn1z8FF/ISafuLv9y1QFD2bLc/CHscxQqD0r/fi+tPROX0P6vRc+19ie0/amc4seFtsz/3EaZfEIbVv77TYpahl/o/DDsu0CaC9D90kA0k9M6tP0AdQ9ljYNS/CCI0rxjZA8BgfCaLthgHwLAIQZuSFrE/YrGIqEGB1b8kvQ982+rsv4J8EWu7jPS/ySB8B3PBqD+9vWZWv5/VvwrAByWcJgBAxFujmE9a+j89l8n1oGGmP9+agH7x59i/N03cuJUt9L8X9v4GdIz6v1yBHpJd35m/rU/8/LRj1b8mz69sydf/vyu5idMqVQLAn94bv7Majz8AhrtgaAjZv+aCE66WZ/q/lA1Mgz/p/79c7+Nd4VRoP52zweD/Xdi/TJZpMTb4AkDLWZShPOb/PysKSE4W+p2/Jr95SiSW27/PkmbE7zjnP6UAiCDmMNI/nYmLvHn1s78vJO4PW6fbv5MWA2vqSrQ/V5WLwPB51b+otXvWlbuxv54qOw+Amdy/1keqzYeRBsApIEMHgZIIQHb05bmZ366/XCluGsvI3b8W44a9X9UFQEeQtDM4rwJAFj7uU9kEvL9nFpou+9nfv3Co+JcyyQhAcdkCX2KzBUCHHnBxQd7Dvy2KLvLSYuC/o6+5YTt/AcCHCNDW+8YEwF8SFMc79MO/7bOXVSJ54b9E/pfA2S3xPzD9xaBb0uQ/DM7sj5tww7+yZIRsr87hv7c4c0SEXNG/Tr79/9M+5r+v9N6oTy3Qv5uAk/3QzeG/XcI1OVQkAUAQSV9Z7Qr9P/RrFrWXrMu/W2k5L5Qs479Zo2IBM/vkv6FuipzkFvG/SqIpagcly7+ltipxmI3kv0pmis91cfc/gWQecsRh8D93xzejiVXQv3WdNhEv9uO/D7mgYy612j+PyVPNaT2jv34LIpFt6c6/l5YW2Ga45L+LUp+2A2z9P39i5xSpRfc/piRx4P8P0r9eCC3zBAjlv5n4OKmIUf2/jj/kUAwgAsDqW/cjbNPQv9X2z6SYweS/aTdljlWd8L94R8vZ8SL3v1EZczv0b9K/GBbbqxgk5r9XdfyikfEDwPILMvas0gfAnx0V97en0r88xQk/0IPmvxGErZ681fa/9kCaiOy2/b/2BCK0wyDVvy2xROCT4ua/+5EBLOXxA0B7p53+BnkAQKKI/QV+y9i/qDznPFM86b/snWGNkkgHwC+ByugkUwdAR98lJFqQ2b9sL7HxZkPovyJNGM67oek/HzNy6BqA1D96EnqL7pLYv0v8nFypHeq/axL/u1FnB0AkSEHvxn8DQGt+gG5Pstm/QS1keLLK6b/Sk/O6mtGzPxU8pLcPNty/FssiPwWy4L+IZTNYLmzqvw4szKfSouq/G+XJHY1a87+TVW2LUjjfvwQaifgujuy/3VARaoMl2L9NFodfK+/qv+0QMvYfP+C/FvLf01HN67+ETOQysd8AwH71iI/eGgXAbHNSHrTg4L96GNJ2CFvsv6BnExReeAFA5CakvxSl+j8MzcbAuwDgv5bXzdT1Auy/uVq8/8x58z+uvPMNqzTnP2HlfZ3gqOG/Z5Uh1wDX7r8PUbMSo2P7P9VfBrXlxPI/tQvDXQ3H4r9sJXFt2GTvvyDssGgO0PG/WxT/uE4N+r+Bk03jWYvjv/bf8sHUYu+/rUXN8hUe3j9m5HB1yZCzv/yE3PUo0+K/qqAX9idJ8L9mByqLMMH5v4kHC7KQowHAm+sAswr15L8F7/a5DE/wv2JLsGADFwTAKQjVGovZCMDDkYbTbifnvwVbdNXyhfC/malhH7yI7D+oevd0GWDZP1sjk5AdouW/KH/hrXUg8b8KWmrpQ0sFQAzEAF/pTgBAhB1hfFzT5r9XK/wflZ7xv18hRuqKXAjA/5rUd9v1BED/tlxBd4bov7pQU4wLfPK/4pnwn0T/sj/c277XPF3jv02biiQ+Rum/zGkxMcl88r8Yk0HhJVzjv62yUUFRjfS/89MEdoPQ6r8TqikcRF/zvxQxghHovfY/cfM1eFWE5j9pcwp7GJPrv5ehC2fbYPO/KUV2nGg0/795OhmUaqEFwFQeuy4j+eq/ePiwytEp9L8DuqWfW+8BQLytJylXHPY/PlP4Qr8q7r+kDLLri0P1vxT4ShWL+Oo/DMsWg0zlv7/S9fINXGjtv73m373LRPW/+xg/Gaxd8b94MdQEfW0AwLjBLbDOHO+/kmm4ANp49L+cShSMMbAEwKyjUgWirAdAo2q2uqM08L99wKzM+7H2v3RdlNBXFgnA8S9+ewyV/z+vaSZre3Pxv6riWFiWZfi/2J7VSZZ60j+LES81zPn3v+OrlPMN3PK/quJYWJZl+L/OZbufkEcEQLCNB/1lPOO/Y2nmTbY/87+q4lhYlmX4v7CNB/1lPOO/zmW7n5BHBEBwKD1Aa57LP/XsSsw7RbU/PMDPJGsfoD/TqningGKIPzFtCLYmb3I/qYfrJr7eWz9pQmleXRFFP0rWlJkA2i8/pCvcttgTGD9Dt8IWbjMCPyCG4GRlhOs+1JI2GhDN1D7ns8cGvXK/Pi8m8UTJxac+hNTfA2z4kT7GI8kjLyt7Pv//////HwAI//////8zEAj/////fzIgCP////9vMjAI/////2MyQAj///8/YjJQCP///zdiMmAI////M2IycAj//78zYjKACP//qzNiMpAI/3+rM2IyoAj/D6szYjKwCP8DqzNiMsAIvwOrM2Iy0AifA6szYjLgCJkDqzNiMvAI//////8/Dwj//////ysfCP////9/KS8I/////z8pPwj/////OSlPCP///z84KV8I////Dzgpbwj///8OOCl/CP//Hw44KY8I//8PDjgpnwj/fw0OOCmvCP8PDQ44Kb8I/w0NDjgpzwj/DA0OOCnfCMcMDQ44Ke8IxAwNDjgp/wgHAAAABwAAAAEAAAACAAAABAAAAAMAAAAAAAAAAAAAAAcAAAADAAAAAQAAAAIAAAAFAAAABAAAAAAAAAAAAAAABAAAAAQAAAAAAAAAAgAAAAEAAAADAAAADgAAAAYAAAALAAAAAgAAAAcAAAABAAAAGAAAAAUAAAAKAAAAAQAAAAYAAAAAAAAAJgAAAAcAAAAMAAAAAwAAAAgAAAACAAAAMQAAAAkAAAAOAAAAAAAAAAUAAAAEAAAAOgAAAAgAAAANAAAABAAAAAkAAAADAAAAPwAAAAsAAAAGAAAADwAAAAoAAAAQAAAASAAAAAwAAAAHAAAAEAAAAAsAAAARAAAAUwAAAAoAAAAFAAAAEwAAAA4AAAAPAAAAYQAAAA0AAAAIAAAAEQAAAAwAAAASAAAAawAAAA4AAAAJAAAAEgAAAA0AAAATAAAAdQAAAA8AAAATAAAAEQAAABIAAAAQAAAABgAAAAIAAAADAAAABQAAAAQAAAAAAAAAAAAAAAAAAAAGAAAAAgAAAAMAAAABAAAABQAAAAQAAAAAAAAAAAAAAAcAAAAFAAAAAwAAAAQAAAABAAAAAAAAAAIAAAAAAAAAAgAAAAMAAAABAAAABQAAAAQAAAAGAAAAAAAAAAAAAAAYLURU+yH5PxgtRFT7Ifm/GC1EVPshCUAYLURU+yEJwGFsZ29zLmMAaDNOZWlnaGJvclJvdGF0aW9ucwBjZWxsc1RvTXVsdGlQb2x5LmMAY2VsbFRvRWRnZUFyY3MAAAEDAgQABAMFAQJjYW5jZWxBcmNQYWlycwBjcmVhdGVTb3J0YWJsZUxvb3AAZGlyZWN0ZWRFZGdlLmMAZGlyZWN0ZWRFZGdlVG9Cb3VuZGFyeQBhZGphY2VudEZhY2VEaXJbdG1wRmlqay5mYWNlXVtmaWprLmZhY2VdID09IEtJAGZhY2VpamsuYwBfZmFjZUlqa1BlbnRUb0NlbGxCb3VuZGFyeQBhZGphY2VudEZhY2VEaXJbY2VudGVySUpLLmZhY2VdW2ZhY2UyXSA9PSBLSQBfZmFjZUlqa1RvQ2VsbEJvdW5kYXJ5AGgzSW5kZXguYwBjb21wYWN0Q2VsbHMAdmVjM1RvQ2VsbABjZWxsVG9DaGlsZFBvcwB2YWxpZGF0ZUNoaWxkUG9zAHJldkRpciAhPSBJTlZBTElEX0RJR0lUAGxvY2FsaWouYwBjZWxsVG9Mb2NhbElqawBiYXNlQ2VsbCAhPSBvcmlnaW5CYXNlQ2VsbAAhKG9yaWdpbk9uUGVudCAmJiBpbmRleE9uUGVudCkAYmFzZUNlbGwgPT0gb3JpZ2luQmFzZUNlbGwALi4vaW5jbHVkZS9jb29yZGlqay5oAF91cEFwN0NoZWNrZWQAX3VwQXA3ckNoZWNrZWQAYmFzZUNlbGwgIT0gSU5WQUxJRF9CQVNFX0NFTEwAbG9jYWxJamtUb0NlbGwAIV9pc0Jhc2VDZWxsUGVudGFnb24oYmFzZUNlbGwpAGJhc2VDZWxsUm90YXRpb25zID49IDAAZ3JpZFBhdGhDZWxsc0ludGVycG9sYXRlAHBvbHlmaWxsLmMAaXRlclN0ZXBQb2x5Z29uQ29tcGFjdAAwAHZlcnRleC5jAHZlcnRleFJvdGF0aW9ucwBjZWxsVG9WZXJ0ZXg=";var Ki=28400;function Ji(Q){return Q}function lo(Q){var q=/\b__Z[\w\d_]+/g;return Q.replace(q,function(ae){var N=ae;return ae===N?ae:N+" ["+ae+"]"})}function fo(){var Q=new Error;if(!Q.stack){try{throw new Error(0)}catch(q){Q=q}if(!Q.stack)return"(no stack trace available)"}return Q.stack.toString()}function Xi(){var Q=fo();return u.extraStackTrace&&(Q+=`
`+u.extraStackTrace()),lo(Q)}function es(Q,q,ae,N){et("Assertion failed: "+Le(Q)+", at: "+[q?Le(q):"unknown filename",ae,N?Le(N):"unknown function"])}function uo(){return bA.length}function As(Q,q,ae){fA.set(fA.subarray(q,q+ae),Q)}function ts(Q){return u.___errno_location&&(Ue[u.___errno_location()>>2]=Q),Q}function rs(Q){et("OOM")}function po(Q){try{var q=new ArrayBuffer(Q);return q.byteLength!=Q?void 0:(new Int8Array(q).set(bA),ls(q),ro(q),1)}catch{}}function as(Q){var q=uo(),ae=16777216,N=2147483648-ae;if(Q>N)return!1;for(var e=16777216,Qe=Math.max(q,e);Qe<Q;)Qe<=536870912?Qe=DA(2*Qe,ae):Qe=Math.min(DA((3*Qe+2147483648)/4,ae),N);var Te=po(Qe);return!!Te}var os=typeof atob=="function"?atob:function(Q){var q="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=",ae="",N,e,Qe,Te,k,ze,mA,AA=0;Q=Q.replace(/[^A-Za-z0-9\+\/\=]/g,"");do Te=q.indexOf(Q.charAt(AA++)),k=q.indexOf(Q.charAt(AA++)),ze=q.indexOf(Q.charAt(AA++)),mA=q.indexOf(Q.charAt(AA++)),N=Te<<2|k>>4,e=(k&15)<<4|ze>>2,Qe=(ze&3)<<6|mA,ae=ae+String.fromCharCode(N),ze!==64&&(ae=ae+String.fromCharCode(e)),mA!==64&&(ae=ae+String.fromCharCode(Qe));while(AA<Q.length);return ae};function is(Q){try{for(var q=os(Q),ae=new Uint8Array(q.length),N=0;N<q.length;++N)ae[N]=q.charCodeAt(N);return ae}catch{throw new Error("Converting base64 string to bytes failed.")}}function hr(Q){if(no(Q))return is(Q.slice(mr.length))}var ss={Math,Int8Array,Int32Array,Uint8Array,Float32Array,Float64Array},ns={a:et,b:oe,c:W,d:es,e:ts,f:uo,g:As,h:as,i:rs,j:Ji,k:lo,l:po,m:fo,n:Xi,o:Ki,p:ao},Z=(function(Q,q,ae){"almost asm";var N=new Q.Int8Array(ae),e=new Q.Int32Array(ae),Qe=new Q.Uint8Array(ae),Te=new Q.Float32Array(ae),k=new Q.Float64Array(ae),ze=q.o|0,mA=q.p|0,AA=Q.Math.floor,Ke=Q.Math.abs,qe=Q.Math.sqrt,Me=Q.Math.cos,Oe=Q.Math.sin,Qt=Q.Math.tan,ps=Q.Math.acos,yt=Q.Math.asin,xo=Q.Math.atan,uA=Q.Math.atan2,lt=Q.Math.ceil,cA=Q.Math.imul,br=Q.Math.min,ds=Q.Math.max,RA=Q.Math.clz32,ms=q.a,we=q.b,w=q.c,Be=q.d,bo=q.e,cs=q.f,hs=q.g,gs=q.h,xs=q.i,v=28416;function bs(A){return N=new Int8Array(A),Qe=new Uint8Array(A),e=new Int32Array(A),Te=new Float32Array(A),k=new Float64Array(A),ae=A,!0}function vs(A){A=A|0;var t=0;return t=v,v=v+A|0,v=v+15&-16,t|0}function ws(){return v|0}function ys(A){A=A|0,v=A}function ks(A,t){A=A|0,t=t|0,v=A}function Cs(A,t){A=A|0,t=t|0;var r=0,o=0,a=0;return(A|0)<0?(t=2,t|0):(A|0)>13780509?(t=Ht(15,t)|0,t|0):(r=((A|0)<0)<<31>>31,a=He(A|0,r|0,3,0)|0,o=w()|0,r=X(A|0,r|0,1,0)|0,r=He(a|0,o|0,r|0,w()|0)|0,r=X(r|0,w()|0,1,0)|0,A=w()|0,e[t>>2]=r,e[t+4>>2]=A,t=0,t|0)}function vo(A,t,r,o){return A=A|0,t=t|0,r=r|0,o=o|0,wo(A,t,r,o,0)|0}function wo(A,t,r,o,a){A=A|0,t=t|0,r=r|0,o=o|0,a=a|0;var i=0,s=0,n=0,l=0,f=0;if(l=v,v=v+16|0,s=l,!(yo(A,t,r,o,a)|0))return o=0,v=l,o|0;do if((r|0)>=0){if((r|0)>13780509){if(i=Ht(15,s)|0,i|0)break;n=s,s=e[n>>2]|0,n=e[n+4>>2]|0}else i=((r|0)<0)<<31>>31,f=He(r|0,i|0,3,0)|0,n=w()|0,i=X(r|0,i|0,1,0)|0,i=He(f|0,n|0,i|0,w()|0)|0,i=X(i|0,w()|0,1,0)|0,n=w()|0,e[s>>2]=i,e[s+4>>2]=n,s=i;if(jA(o|0,0,s<<3|0)|0,a|0){jA(a|0,0,s<<2|0)|0,i=PA(A,t,r,o,a,s,n,0)|0;break}i=pA(s,4)|0,i?(f=PA(A,t,r,o,i,s,n,0)|0,te(i),i=f):i=13}else i=2;while(!1);return f=i,v=l,f|0}function yo(A,t,r,o,a){A=A|0,t=t|0,r=r|0,o=o|0,a=a|0;var i=0,s=0,n=0,l=0,f=0,d=0,m=0,c=0,g=0,b=0,S=0;if(S=v,v=v+16|0,g=S,b=S+8|0,c=g,e[c>>2]=A,e[c+4>>2]=t,(r|0)<0)return b=2,v=S,b|0;if(i=o,e[i>>2]=A,e[i+4>>2]=t,i=(a|0)!=0,i&&(e[a>>2]=0),Fe(A,t)|0)return b=9,v=S,b|0;e[b>>2]=0;e:do if((r|0)>=1)if(i)for(d=1,f=0,m=0,c=1,i=A;;){if(!(f|m)){if(i=Je(i,t,4,b,g)|0,i|0)break e;if(t=g,i=e[t>>2]|0,t=e[t+4>>2]|0,Fe(i,t)|0){i=9;break e}}if(i=Je(i,t,e[26864+(m<<2)>>2]|0,b,g)|0,i|0)break e;if(t=g,i=e[t>>2]|0,t=e[t+4>>2]|0,A=o+(d<<3)|0,e[A>>2]=i,e[A+4>>2]=t,e[a+(d<<2)>>2]=c,A=f+1|0,s=(A|0)==(c|0),n=m+1|0,l=(n|0)==6,Fe(i,t)|0){i=9;break e}if(c=c+(l&s&1)|0,(c|0)>(r|0)){i=0;break}else d=d+1|0,f=s?0:A,m=s?l?0:n:m}else for(d=1,f=0,m=0,c=1,i=A;;){if(!(f|m)){if(i=Je(i,t,4,b,g)|0,i|0)break e;if(t=g,i=e[t>>2]|0,t=e[t+4>>2]|0,Fe(i,t)|0){i=9;break e}}if(i=Je(i,t,e[26864+(m<<2)>>2]|0,b,g)|0,i|0)break e;if(t=g,i=e[t>>2]|0,t=e[t+4>>2]|0,A=o+(d<<3)|0,e[A>>2]=i,e[A+4>>2]=t,A=f+1|0,s=(A|0)==(c|0),n=m+1|0,l=(n|0)==6,Fe(i,t)|0){i=9;break e}if(c=c+(l&s&1)|0,(c|0)>(r|0)){i=0;break}else d=d+1|0,f=s?0:A,m=s?l?0:n:m}else i=0;while(!1);return b=i,v=S,b|0}function PA(A,t,r,o,a,i,s,n){A=A|0,t=t|0,r=r|0,o=o|0,a=a|0,i=i|0,s=s|0,n=n|0;var l=0,f=0,d=0,m=0,c=0,g=0,b=0,S=0,B=0,E=0;if(S=v,v=v+16|0,g=S+8|0,b=S,l=OA(A|0,t|0,i|0,s|0)|0,d=w()|0,m=o+(l<<3)|0,B=m,E=e[B>>2]|0,B=e[B+4>>2]|0,f=(E|0)==(A|0)&(B|0)==(t|0),!((E|0)==0&(B|0)==0|f))do l=X(l|0,d|0,1,0)|0,l=UA(l|0,w()|0,i|0,s|0)|0,d=w()|0,m=o+(l<<3)|0,E=m,B=e[E>>2]|0,E=e[E+4>>2]|0,f=(B|0)==(A|0)&(E|0)==(t|0);while(!((B|0)==0&(E|0)==0|f));if(l=a+(l<<2)|0,f&&(e[l>>2]|0)<=(n|0)||(E=m,e[E>>2]=A,e[E+4>>2]=t,e[l>>2]=n,(n|0)>=(r|0)))return E=0,v=S,E|0;switch(f=n+1|0,e[g>>2]=0,l=Je(A,t,2,g,b)|0,l|0){case 9:{c=9;break}case 0:{l=b,l=PA(e[l>>2]|0,e[l+4>>2]|0,r,o,a,i,s,f)|0,l||(c=9);break}default:}e:do if((c|0)==9){switch(e[g>>2]=0,l=Je(A,t,3,g,b)|0,l|0){case 9:break;case 0:{if(l=b,l=PA(e[l>>2]|0,e[l+4>>2]|0,r,o,a,i,s,f)|0,l|0)break e;break}default:break e}switch(e[g>>2]=0,l=Je(A,t,1,g,b)|0,l|0){case 9:break;case 0:{if(l=b,l=PA(e[l>>2]|0,e[l+4>>2]|0,r,o,a,i,s,f)|0,l|0)break e;break}default:break e}switch(e[g>>2]=0,l=Je(A,t,5,g,b)|0,l|0){case 9:break;case 0:{if(l=b,l=PA(e[l>>2]|0,e[l+4>>2]|0,r,o,a,i,s,f)|0,l|0)break e;break}default:break e}switch(e[g>>2]=0,l=Je(A,t,4,g,b)|0,l|0){case 9:break;case 0:{if(l=b,l=PA(e[l>>2]|0,e[l+4>>2]|0,r,o,a,i,s,f)|0,l|0)break e;break}default:break e}switch(e[g>>2]=0,l=Je(A,t,6,g,b)|0,l|0){case 9:break;case 0:{if(l=b,l=PA(e[l>>2]|0,e[l+4>>2]|0,r,o,a,i,s,f)|0,l|0)break e;break}default:break e}return E=0,v=S,E|0}while(!1);return E=l,v=S,E|0}function Je(A,t,r,o,a){A=A|0,t=t|0,r=r|0,o=o|0,a=a|0;var i=0,s=0,n=0,l=0,f=0,d=0,m=0,c=0,g=0,b=0;if(r>>>0>6)return a=1,a|0;s=(e[o>>2]|0)%6|0,e[o>>2]=s;e:do if((s|0)>0)for(i=0;;){switch(r|0){case 1:{r=5;break}case 5:{r=4;break}case 4:{r=6;break}case 6:{r=2;break}case 2:{r=3;break}case 3:{r=1;break}default:}if(i=i+1|0,(i|0)==(s|0))break e}while(!1);if(m=U(A|0,t|0,45)|0,w()|0,d=m&127,d>>>0>121)return a=5,a|0;l=hA(A,t)|0,i=U(A|0,t|0,52)|0,w()|0,i=i&15;e:do if(!i)f=15;else{for(;;){if(s=(15-i|0)*3|0,n=U(A|0,t|0,s|0)|0,w()|0,n=n&7,(n|0)==7){t=5;break}if(b=(kA(i)|0)==0,i=i+-1|0,c=K(7,0,s|0)|0,t=t&~(w()|0),g=K(e[(b?432:16)+(n*28|0)+(r<<2)>>2]|0,0,s|0)|0,s=w()|0,r=e[(b?640:224)+(n*28|0)+(r<<2)>>2]|0,A=g|A&~c,t=s|t,!r){r=0;break e}if(!i){f=15;break e}}return t|0}while(!1);(f|0)==15&&(b=e[848+(d*28|0)+(r<<2)>>2]|0,g=K(b|0,0,45)|0,A=g|A,t=w()|0|t&-1040385,r=e[4272+(d*28|0)+(r<<2)>>2]|0,(b&127|0)==127&&(b=K(e[848+(d*28|0)+20>>2]|0,0,45)|0,t=w()|0|t&-1040385,r=e[4272+(d*28|0)+20>>2]|0,A=At(b|A,t)|0,t=w()|0,e[o>>2]=(e[o>>2]|0)+1)),n=U(A|0,t|0,45)|0,w()|0,n=n&127;e:do if(Ne(n)|0){A:do if((hA(A,t)|0)==1){if((d|0)!=(n|0))if(Mo(n,e[7696+(d*28|0)>>2]|0)|0){A=Er(A,t)|0,s=1,t=w()|0;break}else Be(27634,26928,533,26936);switch(l|0){case 3:{A=At(A,t)|0,t=w()|0,e[o>>2]=(e[o>>2]|0)+1,s=0;break A}case 5:{A=Er(A,t)|0,t=w()|0,e[o>>2]=(e[o>>2]|0)+5,s=0;break A}case 0:return b=9,b|0;default:return b=1,b|0}}else s=0;while(!1);if((r|0)>0){i=0;do A=_r(A,t)|0,t=w()|0,i=i+1|0;while((i|0)!=(r|0))}if((d|0)!=(n|0)){if(!(vr(n)|0)){if((s|0)!=0|(hA(A,t)|0)!=5)break;e[o>>2]=(e[o>>2]|0)+1;break}switch(m&127){case 8:case 118:break e;default:}(hA(A,t)|0)!=3&&(e[o>>2]=(e[o>>2]|0)+1)}}else if((r|0)>0){i=0;do A=At(A,t)|0,t=w()|0,i=i+1|0;while((i|0)!=(r|0))}while(!1);return e[o>>2]=((e[o>>2]|0)+r|0)%6|0,b=a,e[b>>2]=A,e[b+4>>2]=t,b=0,b|0}function Ss(A,t,r,o){return A=A|0,t=t|0,r=r|0,o=o|0,ko(A,t,r,o)|0?(jA(o|0,0,r*48|0)|0,o=Ms(A,t,r,o)|0,o|0):(o=0,o|0)}function ko(A,t,r,o){A=A|0,t=t|0,r=r|0,o=o|0;var a=0,i=0,s=0,n=0,l=0,f=0,d=0,m=0,c=0,g=0,b=0;if(b=v,v=v+16|0,c=b,g=b+8|0,m=c,e[m>>2]=A,e[m+4>>2]=t,(r|0)<0)return g=2,v=b,g|0;if(!r)return g=o,e[g>>2]=A,e[g+4>>2]=t,g=0,v=b,g|0;e[g>>2]=0;e:do if(Fe(A,t)|0)A=9;else{a=0,m=A;do{if(A=Je(m,t,4,g,c)|0,A|0)break e;if(t=c,m=e[t>>2]|0,t=e[t+4>>2]|0,a=a+1|0,Fe(m,t)|0){A=9;break e}}while((a|0)<(r|0));d=o,e[d>>2]=m,e[d+4>>2]=t,d=r+-1|0,f=0,A=1;do{if(a=26864+(f<<2)|0,(f|0)==5)for(s=e[a>>2]|0,i=0,a=A;;){if(A=c,A=Je(e[A>>2]|0,e[A+4>>2]|0,s,g,c)|0,A|0)break e;if((i|0)!=(d|0))if(l=c,n=e[l>>2]|0,l=e[l+4>>2]|0,A=o+(a<<3)|0,e[A>>2]=n,e[A+4>>2]=l,!(Fe(n,l)|0))A=a+1|0;else{A=9;break e}else A=a;if(i=i+1|0,(i|0)>=(r|0))break;a=A}else for(s=c,l=e[a>>2]|0,n=0,a=A,i=e[s>>2]|0,s=e[s+4>>2]|0;;){if(A=Je(i,s,l,g,c)|0,A|0)break e;if(s=c,i=e[s>>2]|0,s=e[s+4>>2]|0,A=o+(a<<3)|0,e[A>>2]=i,e[A+4>>2]=s,A=a+1|0,Fe(i,s)|0){A=9;break e}if(n=n+1|0,(n|0)>=(r|0))break;a=A}f=f+1|0}while(f>>>0<6);A=c,A=(m|0)==(e[A>>2]|0)&&(t|0)==(e[A+4>>2]|0)?0:9}while(!1);return g=A,v=b,g|0}function Ms(A,t,r,o){A=A|0,t=t|0,r=r|0,o=o|0;var a=0,i=0,s=0,n=0,l=0,f=0,d=0,m=0,c=0;if(m=v,v=v+16|0,s=m,!r)return e[o>>2]=A,e[o+4>>2]=t,o=0,v=m,o|0;do if((r|0)>=0){if((r|0)>13780509){if(a=Ht(15,s)|0,a|0)break;i=s,a=e[i>>2]|0,i=e[i+4>>2]|0}else a=((r|0)<0)<<31>>31,d=He(r|0,a|0,3,0)|0,i=w()|0,a=X(r|0,a|0,1,0)|0,a=He(d|0,i|0,a|0,w()|0)|0,a=X(a|0,w()|0,1,0)|0,i=w()|0,d=s,e[d>>2]=a,e[d+4>>2]=i;if(f=pA(a,8)|0,!f)a=13;else{if(d=pA(a,4)|0,!d){te(f),a=13;break}if(a=PA(A,t,r,f,d,a,i,0)|0,a|0){te(f),te(d);break}if(t=e[s>>2]|0,s=e[s+4>>2]|0,(s|0)>0|(s|0)==0&t>>>0>0){a=0,n=0,l=0;do A=f+(n<<3)|0,i=e[A>>2]|0,A=e[A+4>>2]|0,!((i|0)==0&(A|0)==0)&&(e[d+(n<<2)>>2]|0)==(r|0)&&(c=o+(a<<3)|0,e[c>>2]=i,e[c+4>>2]=A,a=a+1|0),n=X(n|0,l|0,1,0)|0,l=w()|0;while((l|0)<(s|0)|(l|0)==(s|0)&n>>>0<t>>>0)}te(f),te(d),a=0}}else a=2;while(!1);return c=a,v=m,c|0}function zt(A,t,r,o){A=A|0,t=t|0,r=r|0,o=o|0;var a=0,i=0,s=0,n=0,l=0,f=0;for(n=v,v=v+16|0,i=n,s=n+8|0,a=(Fe(A,t)|0)==0,a=a?1:2;;){if(e[s>>2]=0,f=(Je(A,t,a,s,i)|0)==0,l=i,f&((e[l>>2]|0)==(r|0)?(e[l+4>>2]|0)==(o|0):0)){A=4;break}if(a=a+1|0,a>>>0>=7){a=7,A=4;break}}return(A|0)==4?(v=n,a|0):0}function Bs(A,t,r,o){A=A|0,t=t|0,r=r|0,o=o|0;var a=0,i=0,s=0,n=0,l=0,f=0;if(n=v,v=v+48|0,a=n+16|0,i=n+8|0,s=n,r=_t(r)|0,r|0)return s=r,v=n,s|0;if(f=A,l=e[f+4>>2]|0,r=i,e[r>>2]=e[f>>2],e[r+4>>2]=l,Uo(i,a),r=_o(a,t,s)|0,!r){if(t=e[i>>2]|0,i=e[A+8>>2]|0,(i|0)>0){a=e[A+12>>2]|0,r=0;do t=(e[a+(r<<3)>>2]|0)+t|0,r=r+1|0;while((r|0)<(i|0))}r=s,a=e[r>>2]|0,r=e[r+4>>2]|0,i=((t|0)<0)<<31>>31,(r|0)<(i|0)|(r|0)==(i|0)&a>>>0<t>>>0?(r=s,e[r>>2]=t,e[r+4>>2]=i,r=i):t=a,l=X(t|0,r|0,12,0)|0,f=w()|0,r=s,e[r>>2]=l,e[r+4>>2]=f,r=o,e[r>>2]=l,e[r+4>>2]=f,r=0}return f=r,v=n,f|0}function Co(A,t,r,o,a,i,s){A=A|0,t=t|0,r=r|0,o=o|0,a=a|0,i=i|0,s=s|0;var n=0,l=0,f=0,d=0,m=0,c=0,g=0,b=0,S=0,B=0,E=0,C=0,T=0,P=0,z=0,G=0,R=0,$=0,ee=0,H=0,ne=0,V=0,J=0,De=0,_e=0,oA=0,ye=0,Ee=0,dA=0;if(_e=v,v=v+64|0,ne=_e+48|0,V=_e+32|0,J=_e+24|0,z=_e+8|0,G=_e,l=e[A>>2]|0,(l|0)<=0)return De=0,v=_e,De|0;for(R=A+4|0,$=ne+8|0,ee=V+8|0,H=z+8|0,n=0,T=0;;){f=e[R>>2]|0,C=f+(T<<4)|0,e[ne>>2]=e[C>>2],e[ne+4>>2]=e[C+4>>2],e[ne+8>>2]=e[C+8>>2],e[ne+12>>2]=e[C+12>>2],(T|0)==(l+-1|0)?(e[V>>2]=e[f>>2],e[V+4>>2]=e[f+4>>2],e[V+8>>2]=e[f+8>>2],e[V+12>>2]=e[f+12>>2]):(C=f+(T+1<<4)|0,e[V>>2]=e[C>>2],e[V+4>>2]=e[C+4>>2],e[V+8>>2]=e[C+8>>2],e[V+12>>2]=e[C+12>>2]),l=Hs(ne,V,o,J)|0;e:do if(l)f=0,n=l;else if(l=J,f=e[l>>2]|0,l=e[l+4>>2]|0,(l|0)>0|(l|0)==0&f>>>0>0){E=0,C=0;A:for(;;){if(ye=1/(+(f>>>0)+4294967296*+(l|0)),dA=+k[ne>>3],l=Xe(f|0,l|0,E|0,C|0)|0,Ee=+(l>>>0)+4294967296*+(w()|0),oA=+(E>>>0)+4294967296*+(C|0),k[z>>3]=ye*(dA*Ee)+ye*(+k[V>>3]*oA),k[H>>3]=ye*(+k[$>>3]*Ee)+ye*(+k[ee>>3]*oA),l=$r(z,o,G)|0,l|0){n=l;break}B=G,S=e[B>>2]|0,B=e[B+4>>2]|0,c=OA(S|0,B|0,t|0,r|0)|0,d=w()|0,l=s+(c<<3)|0,m=l,f=e[m>>2]|0,m=e[m+4>>2]|0;t:do if((f|0)==0&(m|0)==0)P=l,De=16;else for(g=0,b=0;;){if((g|0)>(r|0)|(g|0)==(r|0)&b>>>0>t>>>0){n=1;break A}if((f|0)==(S|0)&(m|0)==(B|0))break t;if(l=X(c|0,d|0,1,0)|0,c=UA(l|0,w()|0,t|0,r|0)|0,d=w()|0,b=X(b|0,g|0,1,0)|0,g=w()|0,l=s+(c<<3)|0,m=l,f=e[m>>2]|0,m=e[m+4>>2]|0,(f|0)==0&(m|0)==0){P=l,De=16;break}}while(!1);if((De|0)==16&&(De=0,!((S|0)==0&(B|0)==0))&&(b=P,e[b>>2]=S,e[b+4>>2]=B,b=i+(e[a>>2]<<3)|0,e[b>>2]=S,e[b+4>>2]=B,b=a,b=X(e[b>>2]|0,e[b+4>>2]|0,1,0)|0,S=w()|0,B=a,e[B>>2]=b,e[B+4>>2]=S),E=X(E|0,C|0,1,0)|0,C=w()|0,l=J,f=e[l>>2]|0,l=e[l+4>>2]|0,!((l|0)>(C|0)|(l|0)==(C|0)&f>>>0>E>>>0)){f=1;break e}}f=0}else f=1;while(!1);if(T=T+1|0,!f){De=21;break}if(l=e[A>>2]|0,(T|0)>=(l|0)){n=0,De=21;break}}return(De|0)==21?(v=_e,n|0):0}function Ds(A,t,r,o){A=A|0,t=t|0,r=r|0,o=o|0;var a=0,i=0,s=0,n=0,l=0,f=0,d=0,m=0,c=0,g=0,b=0,S=0,B=0,E=0,C=0,T=0,P=0,z=0,G=0,R=0,$=0,ee=0,H=0,ne=0,V=0,J=0,De=0,_e=0,oA=0,ye=0,Ee=0;if(Ee=v,v=v+112|0,De=Ee+80|0,l=Ee+72|0,_e=Ee,oA=Ee+56|0,a=_t(r)|0,a|0)return ye=a,v=Ee,ye|0;if(f=A+8|0,ye=Ie((e[f>>2]<<5)+32|0)|0,!ye)return ye=13,v=Ee,ye|0;if(zr(A,ye),a=_t(r)|0,!a){if(V=A,J=e[V+4>>2]|0,a=l,e[a>>2]=e[V>>2],e[a+4>>2]=J,Uo(l,De),a=_o(De,t,_e)|0,a)V=0,J=0;else{if(a=e[l>>2]|0,i=e[f>>2]|0,(i|0)>0){s=e[A+12>>2]|0,r=0;do a=(e[s+(r<<3)>>2]|0)+a|0,r=r+1|0;while((r|0)!=(i|0));r=a}else r=a;a=_e,i=e[a>>2]|0,a=e[a+4>>2]|0,s=((r|0)<0)<<31>>31,(a|0)<(s|0)|(a|0)==(s|0)&i>>>0<r>>>0?(a=_e,e[a>>2]=r,e[a+4>>2]=s,a=s):r=i,V=X(r|0,a|0,12,0)|0,J=w()|0,a=_e,e[a>>2]=V,e[a+4>>2]=J,a=0}if(!a){if(r=pA(V,8)|0,!r)return te(ye),ye=13,v=Ee,ye|0;if(n=pA(V,8)|0,!n)return te(ye),te(r),ye=13,v=Ee,ye|0;H=De,e[H>>2]=0,e[H+4>>2]=0,H=A,ne=e[H+4>>2]|0,a=l,e[a>>2]=e[H>>2],e[a+4>>2]=ne,a=Co(l,V,J,t,De,r,n)|0;e:do if(a)te(r),te(n),te(ye);else{A:do if((e[f>>2]|0)>0){for(s=A+12|0,i=0;a=Co((e[s>>2]|0)+(i<<3)|0,V,J,t,De,r,n)|0,i=i+1|0,!(a|0);)if((i|0)>=(e[f>>2]|0))break A;te(r),te(n),te(ye);break e}while(!1);(J|0)>0|(J|0)==0&V>>>0>0&&jA(n|0,0,V<<3|0)|0,ne=De,H=e[ne+4>>2]|0;A:do if((H|0)>0|(H|0)==0&(e[ne>>2]|0)>>>0>0){R=r,$=n,ee=r,H=n,ne=r,a=r,P=r,z=n,G=n,r=n;t:for(;;){for(B=0,E=0,C=0,T=0,i=0,s=0;;){n=_e,l=n+56|0;do e[n>>2]=0,n=n+4|0;while((n|0)<(l|0));if(t=R+(B<<3)|0,f=e[t>>2]|0,t=e[t+4>>2]|0,yo(f,t,1,_e,0)|0){n=_e,l=n+56|0;do e[n>>2]=0,n=n+4|0;while((n|0)<(l|0));n=pA(7,4)|0,n|0&&(PA(f,t,1,_e,n,7,0,0)|0,te(n))}for(S=0;;){b=_e+(S<<3)|0,g=e[b>>2]|0,b=e[b+4>>2]|0;r:do if((g|0)==0&(b|0)==0)n=i,l=s;else{if(d=OA(g|0,b|0,V|0,J|0)|0,f=w()|0,n=o+(d<<3)|0,t=n,l=e[t>>2]|0,t=e[t+4>>2]|0,!((l|0)==0&(t|0)==0)){m=0,c=0;do{if((m|0)>(J|0)|(m|0)==(J|0)&c>>>0>V>>>0)break t;if((l|0)==(g|0)&(t|0)==(b|0)){n=i,l=s;break r}n=X(d|0,f|0,1,0)|0,d=UA(n|0,w()|0,V|0,J|0)|0,f=w()|0,c=X(c|0,m|0,1,0)|0,m=w()|0,n=o+(d<<3)|0,t=n,l=e[t>>2]|0,t=e[t+4>>2]|0}while(!((l|0)==0&(t|0)==0))}if((g|0)==0&(b|0)==0){n=i,l=s;break}pt(g,b,oA)|0,Nr(A,ye,oA)|0&&(c=X(i|0,s|0,1,0)|0,s=w()|0,m=n,e[m>>2]=g,e[m+4>>2]=b,i=$+(i<<3)|0,e[i>>2]=g,e[i+4>>2]=b,i=c),n=i,l=s}while(!1);if(S=S+1|0,S>>>0>=7)break;i=n,s=l}if(B=X(B|0,E|0,1,0)|0,E=w()|0,C=X(C|0,T|0,1,0)|0,T=w()|0,s=De,i=e[s>>2]|0,s=e[s+4>>2]|0,(T|0)<(s|0)|(T|0)==(s|0)&C>>>0<i>>>0)i=n,s=l;else break}if((s|0)>0|(s|0)==0&i>>>0>0){i=0,s=0;do T=R+(i<<3)|0,e[T>>2]=0,e[T+4>>2]=0,i=X(i|0,s|0,1,0)|0,s=w()|0,T=De,C=e[T+4>>2]|0;while((s|0)<(C|0)|((s|0)==(C|0)?i>>>0<(e[T>>2]|0)>>>0:0))}if(T=De,e[T>>2]=n,e[T+4>>2]=l,(l|0)>0|(l|0)==0&n>>>0>0)S=r,B=G,E=ne,C=z,T=$,r=P,G=a,z=ee,P=S,a=B,ne=H,H=E,ee=C,$=R,R=T;else break A}te(ee),te(H),te(ye),a=1;break e}else a=n;while(!1);te(ye),te(r),te(a),a=0}while(!1);return ye=a,v=Ee,ye|0}}return te(ye),ye=a,v=Ee,ye|0}function Ps(A,t,r){A=A|0,t=t|0,r=r|0;var o=0,a=0,i=0,s=0,n=0,l=0,f=0;if(n=v,v=v+16|0,s=n,A=Us(A,t,((t|0)<0)<<31>>31,s)|0,A|0)return s=A,v=n,s|0;if(i=Mn(s,r)|0,r=s+4|0,(e[s>>2]|0)>0){t=0;do{if(a=e[r>>2]|0,o=a+(t<<4)+4|0,te(e[o>>2]|0),e[o>>2]=0,e[a+(t<<4)>>2]=0,o=a+(t<<4)+8|0,a=a+(t<<4)+12|0,(e[o>>2]|0)>0){A=0;do l=e[a>>2]|0,f=l+(A<<3)+4|0,te(e[f>>2]|0),e[f>>2]=0,e[l+(A<<3)>>2]=0,A=A+1|0;while((A|0)<(e[o>>2]|0))}te(e[a>>2]|0),e[a>>2]=0,e[o>>2]=0,t=t+1|0}while((t|0)<(e[s>>2]|0))}return te(e[r>>2]|0),e[r>>2]=0,e[s>>2]=0,f=i,v=n,f|0}function yA(A,t){A=A|0,t=t|0;var r=0,o=0,a=0,i=0,s=0,n=0,l=0,f=0,d=0,m=0;if(s=e[A>>2]|0,(s|0)<=0)return a=0,o=0,s=a<0,o=12.566370614359172-o,o=a+o,a=s?o:a,k[t>>3]=a,0;if(i=e[A+4>>2]|0,A=(s|0)!=1&1,n=+k[i>>3]*.5+.7853981633974483,a=+k[i+(A<<4)>>3]*.5+.7853981633974483,r=+Oe(+n)*+Oe(+a),o=+k[i+(A<<4)+8>>3]-+k[i+8>>3],r=+uA(+(+Oe(+o)*r),+(+Me(+n)*+Me(+a)+ +Me(+o)*r))*-2,o=r+0,r=o-r,(s|0)==1)return n=o,a=r,s=n<0,a=12.566370614359172-a,a=n+a,n=s?a:n,k[t>>3]=n,0;for(A=1,a=o;d=A,A=A+1|0,m=(A|0)%(s|0)|0,f=+k[i+(d<<4)>>3]*.5+.7853981633974483,l=+k[i+(m<<4)>>3]*.5+.7853981633974483,o=+Oe(+f)*+Oe(+l),n=+k[i+(m<<4)+8>>3]-+k[i+(d<<4)+8>>3],r=+uA(+(+Oe(+n)*o),+(+Me(+f)*+Me(+l)+ +Me(+n)*o))*-2-r,o=a+r,r=o-a-r,!((A|0)>=(s|0));)a=o;return m=o<0,f=12.566370614359172-r,f=o+f,f=m?f:o,k[t>>3]=f,0}function _s(A,t,r){A=A|0,t=t|0,r=r|0;var o=0,a=0,i=0,s=0;return s=v,v=v+192|0,o=s+176|0,a=s,i=s+168|0,A=tt(A,t,a)|0,A|0?(i=A,v=s,i|0):(e[i>>2]=e[a>>2],e[i+4>>2]=a+8,e[o>>2]=e[i>>2],e[o+4>>2]=e[i+4>>2],yA(o,r)|0,i=0,v=s,i|0)}function Es(A,t,r){A=A|0,t=t|0,r=r|0;var o=0,a=0,i=0,s=0;return s=v,v=v+192|0,o=s+176|0,a=s,i=s+168|0,A=tt(A,t,a)|0,A?(i=A,v=s,i|0):(e[i>>2]=e[a>>2],e[i+4>>2]=a+8,e[o>>2]=e[i>>2],e[o+4>>2]=e[i+4>>2],yA(o,r)|0,k[r>>3]=+k[r>>3]*4058973249931477e-8,i=0,v=s,i|0)}function $s(A,t,r){A=A|0,t=t|0,r=r|0;var o=0,a=0,i=0,s=0;return s=v,v=v+192|0,o=s+176|0,a=s,i=s+168|0,A=tt(A,t,a)|0,A?(i=A,v=s,i|0):(e[i>>2]=e[a>>2],e[i+4>>2]=a+8,e[o>>2]=e[i>>2],e[o+4>>2]=e[i+4>>2],yA(o,r)|0,k[r>>3]=+k[r>>3]*4058973249931477e-8*1e6,i=0,v=s,i|0)}function Ne(A){return A=A|0,A>>>0>121?(A=0,A|0):(A=e[7696+(A*28|0)+16>>2]|0,A|0)}function vr(A){return A=A|0,(A|0)==4|(A|0)==117|0}function So(A){return A=A|0,e[11120+((e[A>>2]|0)*216|0)+((e[A+4>>2]|0)*72|0)+((e[A+8>>2]|0)*24|0)+(e[A+12>>2]<<3)>>2]|0}function Ls(A){return A=A|0,e[11120+((e[A>>2]|0)*216|0)+((e[A+4>>2]|0)*72|0)+((e[A+8>>2]|0)*24|0)+(e[A+12>>2]<<3)+4>>2]|0}function Ts(A,t){A=A|0,t=t|0,A=7696+(A*28|0)|0,e[t>>2]=e[A>>2],e[t+4>>2]=e[A+4>>2],e[t+8>>2]=e[A+8>>2],e[t+12>>2]=e[A+12>>2]}function Rs(A,t){A=A|0,t=t|0;var r=0,o=0;if(t>>>0>20)return t=-1,t|0;do if((e[11120+(t*216|0)>>2]|0)!=(A|0))if((e[11120+(t*216|0)+8>>2]|0)!=(A|0))if((e[11120+(t*216|0)+16>>2]|0)!=(A|0))if((e[11120+(t*216|0)+24>>2]|0)!=(A|0))if((e[11120+(t*216|0)+32>>2]|0)!=(A|0))if((e[11120+(t*216|0)+40>>2]|0)!=(A|0))if((e[11120+(t*216|0)+48>>2]|0)!=(A|0))if((e[11120+(t*216|0)+56>>2]|0)!=(A|0))if((e[11120+(t*216|0)+64>>2]|0)!=(A|0))if((e[11120+(t*216|0)+72>>2]|0)!=(A|0))if((e[11120+(t*216|0)+80>>2]|0)!=(A|0))if((e[11120+(t*216|0)+88>>2]|0)!=(A|0))if((e[11120+(t*216|0)+96>>2]|0)!=(A|0))if((e[11120+(t*216|0)+104>>2]|0)!=(A|0))if((e[11120+(t*216|0)+112>>2]|0)!=(A|0))if((e[11120+(t*216|0)+120>>2]|0)!=(A|0))if((e[11120+(t*216|0)+128>>2]|0)!=(A|0))if((e[11120+(t*216|0)+136>>2]|0)==(A|0))A=2,r=1,o=2;else{if((e[11120+(t*216|0)+144>>2]|0)==(A|0)){A=0,r=2,o=0;break}if((e[11120+(t*216|0)+152>>2]|0)==(A|0)){A=0,r=2,o=1;break}if((e[11120+(t*216|0)+160>>2]|0)==(A|0)){A=0,r=2,o=2;break}if((e[11120+(t*216|0)+168>>2]|0)==(A|0)){A=1,r=2,o=0;break}if((e[11120+(t*216|0)+176>>2]|0)==(A|0)){A=1,r=2,o=1;break}if((e[11120+(t*216|0)+184>>2]|0)==(A|0)){A=1,r=2,o=2;break}if((e[11120+(t*216|0)+192>>2]|0)==(A|0)){A=2,r=2,o=0;break}if((e[11120+(t*216|0)+200>>2]|0)==(A|0)){A=2,r=2,o=1;break}if((e[11120+(t*216|0)+208>>2]|0)==(A|0)){A=2,r=2,o=2;break}else A=-1;return A|0}else A=2,r=1,o=1;else A=2,r=1,o=0;else A=1,r=1,o=2;else A=1,r=1,o=1;else A=1,r=1,o=0;else A=0,r=1,o=2;else A=0,r=1,o=1;else A=0,r=1,o=0;else A=2,r=0,o=2;else A=2,r=0,o=1;else A=2,r=0,o=0;else A=1,r=0,o=2;else A=1,r=0,o=1;else A=1,r=0,o=0;else A=0,r=0,o=2;else A=0,r=0,o=1;else A=0,r=0,o=0;while(!1);return t=e[11120+(t*216|0)+(r*72|0)+(A*24|0)+(o<<3)+4>>2]|0,t|0}function Mo(A,t){return A=A|0,t=t|0,(e[7696+(A*28|0)+20>>2]|0)==(t|0)?(t=1,t|0):(t=(e[7696+(A*28|0)+24>>2]|0)==(t|0),t|0)}function wr(A,t){return A=A|0,t=t|0,e[848+(A*28|0)+(t<<2)>>2]|0}function yr(A,t){return A=A|0,t=t|0,(e[848+(A*28|0)>>2]|0)==(t|0)?(t=0,t|0):(e[848+(A*28|0)+4>>2]|0)==(t|0)?(t=1,t|0):(e[848+(A*28|0)+8>>2]|0)==(t|0)?(t=2,t|0):(e[848+(A*28|0)+12>>2]|0)==(t|0)?(t=3,t|0):(e[848+(A*28|0)+16>>2]|0)==(t|0)?(t=4,t|0):(e[848+(A*28|0)+20>>2]|0)==(t|0)?(t=5,t|0):((e[848+(A*28|0)+24>>2]|0)==(t|0)?6:7)|0}function Os(){return 122}function Fs(A){A=A|0;var t=0,r=0,o=0;t=0;do K(t|0,0,45)|0,o=w()|0|134225919,r=A+(t<<3)|0,e[r>>2]=-1,e[r+4>>2]=o,t=t+1|0;while((t|0)!=122);return 0}function Qs(A){A=A|0;var t=0,r=0,o=0;return o=+k[A+16>>3],r=+k[A+24>>3],t=o-r,+(o<r?t+6.283185307179586:t)}function zs(A){return A=A|0,+k[A+16>>3]<+k[A+24>>3]|0}function Ns(A){return A=A|0,+(+k[A>>3]-+k[A+8>>3])}function Bo(A,t){A=A|0,t=t|0;var r=0,o=0,a=0;return r=+k[t>>3],!(r>=+k[A+8>>3])||!(r<=+k[A>>3])?(t=0,t|0):(o=+k[A+16>>3],r=+k[A+24>>3],a=+k[t+8>>3],t=a>=r,A=a<=o&1,o<r?t&&(A=1):t||(A=0),t=(A|0)!=0,t|0)}function kr(A,t){A=A|0,t=t|0;var r=0,o=0,a=0,i=0,s=0,n=0,l=0,f=0,d=0;return+k[A>>3]<+k[t+8>>3]||+k[A+8>>3]>+k[t>>3]?(o=0,o|0):(i=+k[A+16>>3],r=A+24|0,d=+k[r>>3],s=i<d,o=t+16|0,f=+k[o>>3],a=t+24|0,l=+k[a>>3],n=f<l,t=d-f<l-i,A=s?n|t?1:2:0,t=n?s?1:t?2:1:0,i=+vA(i,A),i<+vA(+k[a>>3],t)||(d=+vA(+k[r>>3],A),d>+vA(+k[o>>3],t))?(n=0,n|0):(n=1,n|0))}function Is(A,t,r,o){A=A|0,t=t|0,r=r|0,o=o|0;var a=0,i=0,s=0,n=0,l=0;i=+k[A+16>>3],l=+k[A+24>>3],A=i<l,n=+k[t+16>>3],s=+k[t+24>>3],a=n<s,t=l-n<s-i,e[r>>2]=A?a|t?1:2:0,e[o>>2]=a?A?1:t?2:1:0}function Do(A,t){A=A|0,t=t|0;var r=0,o=0,a=0,i=0,s=0,n=0,l=0,f=0,d=0;return+k[A>>3]<+k[t>>3]||+k[A+8>>3]>+k[t+8>>3]?(o=0,o|0):(o=A+16|0,l=+k[o>>3],i=+k[A+24>>3],s=l<i,r=t+16|0,d=+k[r>>3],a=t+24|0,f=+k[a>>3],n=d<f,t=i-d<f-l,A=s?n|t?1:2:0,t=n?s?1:t?2:1:0,i=+vA(i,A),i<=+vA(+k[a>>3],t)?(d=+vA(+k[o>>3],A),n=d>=+vA(+k[r>>3],t),n|0):(n=0,n|0))}function Po(A,t){A=A|0,t=t|0;var r=0,o=0,a=0,i=0,s=0,n=0;a=v,v=v+176|0,o=a,e[o>>2]=4,n=+k[t>>3],k[o+8>>3]=n,i=+k[t+16>>3],k[o+16>>3]=i,k[o+24>>3]=n,n=+k[t+24>>3],k[o+32>>3]=n,s=+k[t+8>>3],k[o+40>>3]=s,k[o+48>>3]=n,k[o+56>>3]=s,k[o+64>>3]=i,t=o+72|0,r=t+96|0;do e[t>>2]=0,t=t+4|0;while((t|0)<(r|0));MA(A|0,o|0,168)|0,v=a}function _o(A,t,r){A=A|0,t=t|0,r=r|0;var o=0,a=0,i=0,s=0,n=0,l=0,f=0,d=0,m=0,c=0,g=0,b=0,S=0,B=0;b=v,v=v+288|0,d=b+264|0,m=b+96|0,f=b,n=f,l=n+96|0;do e[n>>2]=0,n=n+4|0;while((n|0)<(l|0));return t=Tr(t,f)|0,t|0?(g=t,v=b,g|0):(l=f,f=e[l>>2]|0,l=e[l+4>>2]|0,pt(f,l,d)|0,tt(f,l,m)|0,s=+Bt(d,m+8|0),k[d>>3]=+k[A>>3],l=d+8|0,k[l>>3]=+k[A+16>>3],k[m>>3]=+k[A+8>>3],f=m+8|0,k[f>>3]=+k[A+24>>3],a=+Bt(d,m),B=+k[l>>3]-+k[f>>3],i=+Ke(+B),S=+k[d>>3]-+k[m>>3],o=+Ke(+S),!(B==0|S==0)&&(B=+r0(+i,+o),B=+lt(+(a*a/+Yt(+(B/+Yt(+i,+o)),3)/(s*(s*2.59807621135)*.8))),k[ze>>3]=B,c=~~B>>>0,g=+Ke(B)>=1?B>0?~~+br(+AA(B/4294967296),4294967295)>>>0:~~+lt((B-+(~~B>>>0))/4294967296)>>>0:0,(e[ze+4>>2]&2146435072|0)!=2146435072)?(m=(c|0)==0&(g|0)==0,t=r,e[t>>2]=m?1:c,e[t+4>>2]=m?0:g,t=0):t=1,g=t,v=b,g|0)}function Hs(A,t,r,o){A=A|0,t=t|0,r=r|0,o=o|0;var a=0,i=0,s=0,n=0,l=0,f=0,d=0;f=v,v=v+288|0,s=f+264|0,n=f+96|0,l=f,a=l,i=a+96|0;do e[a>>2]=0,a=a+4|0;while((a|0)<(i|0));return r=Tr(r,l)|0,r|0?(o=r,v=f,o|0):(r=l,a=e[r>>2]|0,r=e[r+4>>2]|0,pt(a,r,s)|0,tt(a,r,n)|0,d=+Bt(s,n+8|0),d=+lt(+(+Bt(A,t)/(d*2))),k[ze>>3]=d,r=~~d>>>0,a=+Ke(d)>=1?d>0?~~+br(+AA(d/4294967296),4294967295)>>>0:~~+lt((d-+(~~d>>>0))/4294967296)>>>0:0,(e[ze+4>>2]&2146435072|0)==2146435072?(o=1,v=f,o|0):(l=(r|0)==0&(a|0)==0,e[o>>2]=l?1:r,e[o+4>>2]=l?0:a,o=0,v=f,o|0))}function Gs(A,t){A=A|0,t=+t;var r=0,o=0,a=0,i=0,s=0,n=0,l=0,f=0,d=0;i=A+16|0,s=+k[i>>3],r=A+24|0,a=+k[r>>3],o=s-a,o=s<a?o+6.283185307179586:o,f=+k[A>>3],n=A+8|0,l=+k[n>>3],d=f-l,o=(o*t-o)*.5,t=(d*t-d)*.5,f=f+t,k[A>>3]=f>1.5707963267948966?1.5707963267948966:f,t=l-t,k[n>>3]=t<-1.5707963267948966?-1.5707963267948966:t,t=s+o,t=t>3.141592653589793?t+-6.283185307179586:t,k[i>>3]=t<-3.141592653589793?t+6.283185307179586:t,t=a-o,t=t>3.141592653589793?t+-6.283185307179586:t,k[r>>3]=t<-3.141592653589793?t+6.283185307179586:t}function Us(A,t,r,o){A=A|0,t=t|0,r=r|0,o=o|0;var a=0,i=0,s=0,n=0,l=0,f=0,d=0,m=0,c=0,g=0,b=0,S=0,B=0,E=0,C=0,T=0,P=0,z=0,G=0,R=0,$=0,ee=0,H=0,ne=0,V=0,J=0;if(J=v,v=v+224|0,ee=J,z=J+48|0,l=(r|0)>0|(r|0)==0&t>>>0>0,l&(r>>>0>0|(r|0)==0&t>>>0>17895697))return V=14,v=J,V|0;if((r|0)<0)return V=2,v=J,V|0;if((t|0)==0&(r|0)==0)return e[o>>2]=0,e[o+4>>2]=0,V=0,v=J,V|0;for(a=A,a=Br(e[a>>2]|0,e[a+4>>2]|0)|0,s=0,n=0;;){if(i=A+(s<<3)|0,V=i,!(It(e[V>>2]|0,e[V+4>>2]|0)|0)){a=5,H=159;break}if(V=i,V=(Br(e[V>>2]|0,e[V+4>>2]|0)|0)==(a|0),s=X(s|0,n|0,1,0)|0,n=w()|0,!V){a=12,H=159;break}if(!((n|0)<(r|0)|(n|0)==(r|0)&s>>>0<t>>>0)){H=8;break}}if((H|0)==8){do if((r|0)>0|(r|0)==0&t>>>0>1){if(a=t<<3,s=Ie(a)|0,!s)return V=13,v=J,V|0;for(MA(s|0,A|0,a|0)|0,jt(s,t,8,1),a=1,i=0;ne=s+(a<<3)|0,V=s+(a+-1<<3)|0,V=(e[ne>>2]|0)==(e[V>>2]|0)?(e[ne+4>>2]|0)==(e[V+4>>2]|0):0,a=X(a|0,i|0,1,0)|0,i=w()|0,!V;)if(!((i|0)<(r|0)|(i|0)==(r|0)&a>>>0<t>>>0)){H=14;break}if((H|0)==14){te(s);break}return te(s),V=10,v=J,V|0}while(!1);if(a=He(t|0,r|0,6,0)|0,i=w()|0,l){s=0,n=0;do V=A+(n<<3)|0,V=((Fe(e[V>>2]|0,e[V+4>>2]|0)|0)!=0)<<31>>31,a=X(a|0,i|0,V|0,((V|0)<0)<<31>>31|0)|0,i=w()|0,n=X(n|0,s|0,1,0)|0,s=w()|0;while((s|0)<(r|0)|(s|0)==(r|0)&n>>>0<t>>>0);P=a,T=i}else P=a,T=i;if(E=He(P|0,T|0,10,0)|0,C=w()|0,ne=Ie(P<<5)|0,!ne)return V=13,v=J,V|0;if(V=pA(E,4)|0,!V)return te(ne),V=13,v=J,V|0;e:do if(l){for($=A,Cr(e[$>>2]|0,e[$+4>>2]|0,ee)|0,g=ne,b=0,S=0,a=0,B=0;;){l=ee,l=(e[l>>2]|0)==0&(e[l+4>>2]|0)==0,i=l?26990:26995,s=l?5:6,n=0,l=ee+((l&1)<<3)|0,f=X(s|0,n|0,-1,-1)|0,d=w()|0,m=0,c=0;do R=l+(m<<3)|0,G=e[R+4>>2]|0,$=g+(m<<5)|0,e[$>>2]=e[R>>2],e[$+4>>2]=G,N[g+(m<<5)+9>>0]=0,N[g+(m<<5)+8>>0]=0,e[g+(m<<5)+20>>2]=g,$=g+(m<<5)+24|0,e[$>>2]=1,e[$+4>>2]=0,$=N[i+m>>0]|0,G=X(f|0,d|0,m|0,c|0)|0,G=OA(G|0,w()|0,s|0,n|0)|0,w()|0,G=N[i+G>>0]|0,m=X(m|0,c|0,1,0)|0,c=w()|0,R=N[i+((m|0)==(s|0)&(c|0)==(n|0)?0:m)>>0]|0,$=$&255,e[g+($<<5)+16>>2]=g+((G&255)<<5),e[g+($<<5)+12>>2]=g+((R&255)<<5);while(c>>>0<n>>>0|(c|0)==(n|0)&m>>>0<s>>>0);if(b=X(b|0,S|0,1,0)|0,S=w()|0,a=X(s|0,n|0,a|0,B|0)|0,B=w()|0,!((S|0)<(r|0)|(S|0)==(r|0)&b>>>0<t>>>0))break e;$=A+(b<<3)|0,Cr(e[$>>2]|0,e[$+4>>2]|0,ee)|0||(g=ne+(a<<5)|0)}Be(27634,26956,108,26975)}while(!1);if((T|0)>0|(T|0)==0&P>>>0>0){n=0,l=0;do{if(i=ne+(n<<5)|0,s=e[i>>2]|0,i=e[i+4>>2]|0,a=U(s|0,i|0,30)|0,i=He(a^s|0,(w()|0)^i|0,484763065,-1084733587)|0,s=w()|0,a=U(i|0,s|0,27)|0,s=He(a^i|0,(w()|0)^s|0,321982955,-1798288965)|0,i=w()|0,a=U(s|0,i|0,31)|0,i=OA(a^s|0,(w()|0)^i|0,E|0,C|0)|0,s=w()|0,a=V+(i<<2)|0,e[a>>2]|0)do a=X(i|0,s|0,1,0)|0,i=UA(a|0,w()|0,E|0,C|0)|0,s=w()|0,a=V+(i<<2)|0;while((e[a>>2]|0)!=0);e[a>>2]=ne+(n<<5),n=X(n|0,l|0,1,0)|0,l=w()|0}while((l|0)<(T|0)|(l|0)==(T|0)&n>>>0<P>>>0);m=0,c=0;do{if(n=ne+(m<<5)|0,l=ne+(m<<5)+9|0,!(N[l>>0]|0)){if($=n,$o(e[$>>2]|0,e[$+4>>2]|0,ee)|0){H=39;break}d=ee,f=e[d>>2]|0,d=e[d+4>>2]|0,i=U(f|0,d|0,30)|0,i=He(i^f|0,(w()|0)^d|0,484763065,-1084733587)|0,s=w()|0,a=U(i|0,s|0,27)|0,s=He(a^i|0,(w()|0)^s|0,321982955,-1798288965)|0,i=w()|0,a=U(s|0,i|0,31)|0,i=OA(a^s|0,(w()|0)^i|0,E|0,C|0)|0,s=w()|0,a=e[V+(i<<2)>>2]|0;e:do if(a|0){for(;$=a,!((e[$>>2]|0)==(f|0)&&(e[$+4>>2]|0)==(d|0));)if(a=X(i|0,s|0,1,0)|0,i=UA(a|0,w()|0,E|0,C|0)|0,s=w()|0,a=e[V+(i<<2)>>2]|0,!a)break e;N[l>>0]=1,N[a+9>>0]=1,i=a+16|0,$=ne+(m<<5)+12|0,e[(e[$>>2]|0)+16>>2]=e[i>>2],r=a+12|0,R=e[ne+(m<<5)+16>>2]|0,e[R+12>>2]=e[r>>2],e[(e[r>>2]|0)+16>>2]=R,e[(e[i>>2]|0)+12>>2]=e[$>>2],i=Nt(n)|0,$=Nt(a)|0,a=i+24|0,r=e[a+4>>2]|0,R=$+24|0,G=e[R+4>>2]|0,R=(r|0)<(G|0)|((r|0)==(G|0)?(e[a>>2]|0)>>>0<(e[R>>2]|0)>>>0:0),a=R?i:$,i=R?$:i,(i|0)!=(a|0)&&(G=a+24|0,$=i+24|0,R=$,G=X(e[R>>2]|0,e[R+4>>2]|0,e[G>>2]|0,e[G+4>>2]|0)|0,R=w()|0,e[$>>2]=G,e[$+4>>2]=R,e[a+20>>2]=i)}while(!1)}m=X(m|0,c|0,1,0)|0,c=w()|0}while((c|0)<(T|0)|(c|0)==(T|0)&m>>>0<P>>>0);(H|0)==39&&Be(27634,26956,258,27001),a=0,i=0;do N[ne+(a<<5)+8>>0]=0,a=X(a|0,i|0,1,0)|0,i=w()|0;while((i|0)<(T|0)|(i|0)==(T|0)&a>>>0<P>>>0);for(f=0,s=0,l=0,d=0;;){if(a=ne+(f<<5)|0,(N[ne+(f<<5)+8>>0]|0)==0&&(N[ne+(f<<5)+9>>0]|0)==0){n=a,i=e[n>>2]|0,n=e[n+4>>2]|0;do N[a+8>>0]=1,a=e[a+12>>2]|0,$=a;while(!((e[$>>2]|0)==(i|0)&&(e[$+4>>2]|0)==(n|0)));s=X(s|0,l|0,1,0)|0,n=w()|0}else n=l;if(f=X(f|0,d|0,1,0)|0,d=w()|0,(d|0)<(T|0)|(d|0)==(T|0)&f>>>0<P>>>0)l=n;else break}a=0,i=0;do N[ne+(a<<5)+8>>0]=0,a=X(a|0,i|0,1,0)|0,i=w()|0;while((i|0)<(T|0)|(i|0)==(T|0)&a>>>0<P>>>0);R=s,G=n,a=1}else R=0,G=0,a=0;$=Ie(R*24|0)|0;e:do if($|0){A:do if(a){A=0,E=0,r=0,t=0;t:for(;;){if(a=ne+(A<<5)|0,(N[ne+(A<<5)+8>>0]|0)==0&&(N[ne+(A<<5)+9>>0]|0)==0){B=a,S=e[B>>2]|0,B=e[B+4>>2]|0,i=0,s=0;do i=X(i|0,s|0,2,0)|0,s=w()|0,a=e[a+12>>2]|0,C=a;while(!((e[C>>2]|0)==(S|0)&&(e[C+4>>2]|0)==(B|0)));if(b=Ie(i<<4)|0,!b)break;i=S,s=B,g=0,c=0,n=0,l=0;do{if(kt(i,s,z)|0){H=69;break t}if(C=e[z>>2]|0,d=C+-1|0,m=((d|0)<0)<<31>>31,(C|0)>1){s=n,f=0,i=l,n=0;do C=b+(s<<4)|0,l=z+8+(f<<4)|0,e[C>>2]=e[l>>2],e[C+4>>2]=e[l+4>>2],e[C+8>>2]=e[l+8>>2],e[C+12>>2]=e[l+12>>2],s=X(s|0,i|0,1,0)|0,i=w()|0,f=X(f|0,n|0,1,0)|0,n=w()|0;while((n|0)<(m|0)|(n|0)==(m|0)&f>>>0<d>>>0);n=s,l=i}g=X(g|0,c|0,d|0,m|0)|0,c=w()|0,N[a+8>>0]=1,a=e[a+12>>2]|0,s=a,i=e[s>>2]|0,s=e[s+4>>2]|0}while(!((i|0)==(S|0)&(s|0)==(B|0)));if(i=qn(b,g<<4)|0,!i){H=75;break}B=Nt(a)|0,C=e[B+4>>2]|0,a=$+(r*24|0)|0,e[a>>2]=e[B>>2],e[a+4>>2]=C,a=$+(r*24|0)+16|0,e[a>>2]=g,e[$+(r*24|0)+20>>2]=i,e[ee>>2]=e[a>>2],e[ee+4>>2]=e[a+4>>2],yA(ee,$+(r*24|0)+8|0)|0,i=X(r|0,E|0,1,0)|0,a=w()|0}else i=r,a=E;if(A=X(A|0,t|0,1,0)|0,t=w()|0,(t|0)<(T|0)|(t|0)==(T|0)&A>>>0<P>>>0)E=a,r=i;else break A}if((H|0)==69?Be(27634,26956,351,27016):(H|0)==75&&te(b),(E|0)>0|(E|0)==0&r>>>0>0)for(n=0,l=0,a=r,s=E;i=e[$+(n*24|0)+20>>2]|0,i?(te(i),i=E,a=r):i=s,n=X(n|0,l|0,1,0)|0,l=w()|0,(l|0)<(i|0)|(l|0)==(i|0)&n>>>0<a>>>0;)s=i;te($);break e}while(!1);jt($,R,24,2);A:do if((R|0)==0&(G|0)==0){if(C=Ie(192)|0,C|0){if(e[C+16>>2]=0,e[C+20>>2]=0,c=C+8|0,e[c>>2]=3,a=Ie(48)|0,g=C+12|0,e[g>>2]=a,a|0){e[a>>2]=e[3860],e[a+4>>2]=e[3861],e[a+8>>2]=e[3862],e[a+12>>2]=e[3863],m=a+16|0,e[m>>2]=e[3864],e[m+4>>2]=e[3865],e[m+8>>2]=e[3866],e[m+12>>2]=e[3867],m=a+32|0,e[m>>2]=e[3868],e[m+4>>2]=e[3869],e[m+8>>2]=e[3870],e[m+12>>2]=e[3871],e[ee>>2]=e[c>>2],e[ee+4>>2]=e[c+4>>2],yA(ee,C)|0,e[C+40>>2]=0,e[C+44>>2]=0,m=C+32|0,e[m>>2]=3,a=Ie(48)|0,b=C+36|0,e[b>>2]=a;do if(!a)n=0,l=1;else{if(e[a>>2]=e[3872],e[a+4>>2]=e[3873],e[a+8>>2]=e[3874],e[a+12>>2]=e[3875],d=a+16|0,e[d>>2]=e[3876],e[d+4>>2]=e[3877],e[d+8>>2]=e[3878],e[d+12>>2]=e[3879],d=a+32|0,e[d>>2]=e[3880],e[d+4>>2]=e[3881],e[d+8>>2]=e[3882],e[d+12>>2]=e[3883],e[ee>>2]=e[m>>2],e[ee+4>>2]=e[m+4>>2],yA(ee,C+24|0)|0,e[C+64>>2]=0,e[C+68>>2]=0,d=C+56|0,e[d>>2]=3,a=Ie(48)|0,S=C+60|0,e[S>>2]=a,!a){n=0,l=2;break}if(e[a>>2]=e[3884],e[a+4>>2]=e[3885],e[a+8>>2]=e[3886],e[a+12>>2]=e[3887],f=a+16|0,e[f>>2]=e[3888],e[f+4>>2]=e[3889],e[f+8>>2]=e[3890],e[f+12>>2]=e[3891],f=a+32|0,e[f>>2]=e[3892],e[f+4>>2]=e[3893],e[f+8>>2]=e[3894],e[f+12>>2]=e[3895],e[ee>>2]=e[d>>2],e[ee+4>>2]=e[d+4>>2],yA(ee,C+48|0)|0,e[C+88>>2]=0,e[C+92>>2]=0,f=C+80|0,e[f>>2]=3,a=Ie(48)|0,B=C+84|0,e[B>>2]=a,!a){n=0,l=3;break}if(e[a>>2]=e[3896],e[a+4>>2]=e[3897],e[a+8>>2]=e[3898],e[a+12>>2]=e[3899],l=a+16|0,e[l>>2]=e[3900],e[l+4>>2]=e[3901],e[l+8>>2]=e[3902],e[l+12>>2]=e[3903],l=a+32|0,e[l>>2]=e[3904],e[l+4>>2]=e[3905],e[l+8>>2]=e[3906],e[l+12>>2]=e[3907],e[ee>>2]=e[f>>2],e[ee+4>>2]=e[f+4>>2],yA(ee,C+72|0)|0,e[C+112>>2]=0,e[C+116>>2]=0,l=C+104|0,e[l>>2]=3,a=Ie(48)|0,A=C+108|0,e[A>>2]=a,!a){n=0,l=4;break}if(e[a>>2]=e[3908],e[a+4>>2]=e[3909],e[a+8>>2]=e[3910],e[a+12>>2]=e[3911],n=a+16|0,e[n>>2]=e[3912],e[n+4>>2]=e[3913],e[n+8>>2]=e[3914],e[n+12>>2]=e[3915],n=a+32|0,e[n>>2]=e[3916],e[n+4>>2]=e[3917],e[n+8>>2]=e[3918],e[n+12>>2]=e[3919],e[ee>>2]=e[l>>2],e[ee+4>>2]=e[l+4>>2],yA(ee,C+96|0)|0,e[C+136>>2]=0,e[C+140>>2]=0,n=C+128|0,e[n>>2]=3,a=Ie(48)|0,t=C+132|0,e[t>>2]=a,!a){n=0,l=5;break}if(e[a>>2]=e[3920],e[a+4>>2]=e[3921],e[a+8>>2]=e[3922],e[a+12>>2]=e[3923],s=a+16|0,e[s>>2]=e[3924],e[s+4>>2]=e[3925],e[s+8>>2]=e[3926],e[s+12>>2]=e[3927],s=a+32|0,e[s>>2]=e[3928],e[s+4>>2]=e[3929],e[s+8>>2]=e[3930],e[s+12>>2]=e[3931],e[ee>>2]=e[n>>2],e[ee+4>>2]=e[n+4>>2],yA(ee,C+120|0)|0,e[C+160>>2]=0,e[C+164>>2]=0,s=C+152|0,e[s>>2]=3,a=Ie(48)|0,r=C+156|0,e[r>>2]=a,!a){n=0,l=6;break}if(e[a>>2]=e[3932],e[a+4>>2]=e[3933],e[a+8>>2]=e[3934],e[a+12>>2]=e[3935],i=a+16|0,e[i>>2]=e[3936],e[i+4>>2]=e[3937],e[i+8>>2]=e[3938],e[i+12>>2]=e[3939],i=a+32|0,e[i>>2]=e[3940],e[i+4>>2]=e[3941],e[i+8>>2]=e[3942],e[i+12>>2]=e[3943],e[ee>>2]=e[s>>2],e[ee+4>>2]=e[s+4>>2],yA(ee,C+144|0)|0,e[C+184>>2]=0,e[C+188>>2]=0,i=C+176|0,e[i>>2]=3,a=Ie(48)|0,E=C+180|0,e[E>>2]=a,!a){n=0,l=7;break}if(e[a>>2]=e[3944],e[a+4>>2]=e[3945],e[a+8>>2]=e[3946],e[a+12>>2]=e[3947],z=a+16|0,e[z>>2]=e[3948],e[z+4>>2]=e[3949],e[z+8>>2]=e[3950],e[z+12>>2]=e[3951],a=a+32|0,e[a>>2]=e[3952],e[a+4>>2]=e[3953],e[a+8>>2]=e[3954],e[a+12>>2]=e[3955],e[ee>>2]=e[i>>2],e[ee+4>>2]=e[i+4>>2],yA(ee,C+168|0)|0,jt(C,8,24,3),a=Ie(128)|0,e[o+4>>2]=a,a|0){e[o>>2]=8,e[a>>2]=e[c>>2],e[a+4>>2]=e[c+4>>2],e[a+8>>2]=e[c+8>>2],e[a+12>>2]=e[c+12>>2],H=a+16|0,e[H>>2]=e[m>>2],e[H+4>>2]=e[m+4>>2],e[H+8>>2]=e[m+8>>2],e[H+12>>2]=e[m+12>>2],H=a+32|0,e[H>>2]=e[d>>2],e[H+4>>2]=e[d+4>>2],e[H+8>>2]=e[d+8>>2],e[H+12>>2]=e[d+12>>2],H=a+48|0,e[H>>2]=e[f>>2],e[H+4>>2]=e[f+4>>2],e[H+8>>2]=e[f+8>>2],e[H+12>>2]=e[f+12>>2],H=a+64|0,e[H>>2]=e[l>>2],e[H+4>>2]=e[l+4>>2],e[H+8>>2]=e[l+8>>2],e[H+12>>2]=e[l+12>>2],H=a+80|0,e[H>>2]=e[n>>2],e[H+4>>2]=e[n+4>>2],e[H+8>>2]=e[n+8>>2],e[H+12>>2]=e[n+12>>2],H=a+96|0,e[H>>2]=e[s>>2],e[H+4>>2]=e[s+4>>2],e[H+8>>2]=e[s+8>>2],e[H+12>>2]=e[s+12>>2],H=a+112|0,e[H>>2]=e[i>>2],e[H+4>>2]=e[i+4>>2],e[H+8>>2]=e[i+8>>2],e[H+12>>2]=e[i+12>>2],te(C),H=158;break A}a=e[g>>2]|0,a|0&&te(a),a=e[b>>2]|0,a|0&&te(a),a=e[S>>2]|0,a|0&&te(a),a=e[B>>2]|0,a|0&&te(a),a=e[A>>2]|0,a|0&&te(a),a=e[t>>2]|0,a|0&&te(a),a=e[r>>2]|0,a|0&&te(a),a=e[E>>2]|0,a|0&&te(a),te(C);break A}while(!1);a=0,s=0;do i=e[C+(a*24|0)+12>>2]|0,i|0&&te(i),a=X(a|0,s|0,1,0)|0,s=w()|0;while(s>>>0<n>>>0|(s|0)==(n|0)&a>>>0<l>>>0)}te(C),H=152}}else{if((G|0)>0|(G|0)==0&R>>>0>0){s=0,n=0,l=0,i=0,a=0,f=0;do z=$+(s*24|0)|0,ee=n,n=e[z>>2]|0,H=l,l=e[z+4>>2]|0,i=X(i|0,a|0,((n|0)!=(ee|0)|(l|0)!=(H|0))&1|0,0)|0,a=w()|0,s=X(s|0,f|0,1,0)|0,f=w()|0;while((f|0)<(G|0)|(f|0)==(G|0)&s>>>0<R>>>0);B=i,S=a}else B=0,S=0;if(A=Ie(B*24|0)|0,A){t:do if((G|0)>=0){for(c=0,g=0,i=0,s=0,b=0,n=0;;){if(!((c|0)==(R|0)&(g|0)==(G|0))&&(ee=$+(i*24|0)|0,H=$+(c*24|0)|0,(e[ee>>2]|0)==(e[H>>2]|0)?(e[ee+4>>2]|0)==(e[H+4>>2]|0):0))a=b;else{if(d=$+(i*24|0)|0,H=Xe(c|0,g|0,i|0,s|0)|0,ee=w()|0,m=X(H|0,ee|0,-1,-1)|0,s=w()|0,(ee|0)>0|(ee|0)==0&H>>>0>1){if(a=Ie(m<<3)|0,!a)break;l=0,f=0;do H=l,l=X(l|0,f|0,1,0)|0,f=w()|0,z=d+(l*24|0)+16|0,ee=e[z+4>>2]|0,H=a+(H<<3)|0,e[H>>2]=e[z>>2],e[H+4>>2]=ee;while((f|0)<(s|0)|(f|0)==(s|0)&l>>>0<m>>>0)}else a=0;ee=$+(i*24|0)+16|0,H=e[ee+4>>2]|0,s=A+(n*24|0)+8|0,e[s>>2]=e[ee>>2],e[s+4>>2]=H,e[A+(n*24|0)+16>>2]=m,e[A+(n*24|0)+20>>2]=a,k[A+(n*24|0)>>3]=+k[$+(i*24|0)+8>>3],n=X(n|0,b|0,1,0)|0,i=c,s=g,a=w()|0}if(H=c,c=X(c|0,g|0,1,0)|0,ee=g,g=w()|0,(ee|0)<(G|0)|(ee|0)==(G|0)&H>>>0<R>>>0)b=a;else break t}if((b|0)>0|(b|0)==0&n>>>0>0){a=0,s=0;do i=e[A+(a*24|0)+20>>2]|0,i|0&&te(i),a=X(a|0,s|0,1,0)|0,s=w()|0;while((s|0)<(b|0)|(s|0)==(b|0)&a>>>0<n>>>0)}te(A),H=152;break A}while(!1);if(jt(A,B,24,3),a=Ie(B<<4)|0,s=o+4|0,e[s>>2]=a,a){e[o>>2]=B;do if((S|0)>0|(S|0)==0&B>>>0>0){if(o=A+8|0,e[a>>2]=e[o>>2],e[a+4>>2]=e[o+4>>2],e[a+8>>2]=e[o+8>>2],e[a+12>>2]=e[o+12>>2],(B|0)==1&(S|0)==0||(o=a+16|0,H=A+32|0,e[o>>2]=e[H>>2],e[o+4>>2]=e[H+4>>2],e[o+8>>2]=e[H+8>>2],e[o+12>>2]=e[H+12>>2],!((S|0)>0|(S|0)==0&B>>>0>2)))break;a=2,i=0;do o=(e[s>>2]|0)+(a<<4)|0,H=A+(a*24|0)+8|0,e[o>>2]=e[H>>2],e[o+4>>2]=e[H+4>>2],e[o+8>>2]=e[H+8>>2],e[o+12>>2]=e[H+12>>2],a=X(a|0,i|0,1,0)|0,i=w()|0;while((i|0)<(S|0)|(i|0)==(S|0)&a>>>0<B>>>0)}while(!1);te(A),H=158;break}else{if((S|0)>0|(S|0)==0&B>>>0>0){a=0,s=0;do i=e[A+(a*24|0)+20>>2]|0,i|0&&te(i),a=X(a|0,s|0,1,0)|0,s=w()|0;while((s|0)<(S|0)|(s|0)==(S|0)&a>>>0<B>>>0)}te(A),H=152;break}}else H=152}while(!1);if((H|0)==158)return te(ne),te(V),te($),V=0,v=J,V|0;if((H|0)==152&&(G|0)>0|(G|0)==0&R>>>0>0)for(n=0,l=0,a=R,s=G;i=e[$+(n*24|0)+20>>2]|0,i?(te(i),i=G,a=R):i=s,n=X(n|0,l|0,1,0)|0,l=w()|0,(l|0)<(i|0)|(l|0)==(i|0)&n>>>0<a>>>0;)s=i;return te($),te(ne),te(V),V=13,v=J,V|0}while(!1);return te(ne),te(V),V=13,v=J,V|0}else if((H|0)==159)return v=J,a|0;return 0}function js(A,t){A=A|0,t=t|0;var r=0,o=0;return o=A,A=e[o>>2]|0,o=e[o+4>>2]|0,r=t,t=e[r>>2]|0,r=e[r+4>>2]|0,(o>>>0<r>>>0|(o|0)==(r|0)&A>>>0<t>>>0?-1:(o>>>0>r>>>0|(o|0)==(r|0)&A>>>0>t>>>0)&1)|0}function Nt(A){A=A|0;var t=0,r=0;return t=A+20|0,r=e[t>>2]|0,(r|0)==(A|0)?A|0:(r=Nt(r)|0,e[t>>2]=r,r|0)}function qs(A,t){A=A|0,t=t|0;var r=0,o=0,a=0,i=0,s=0,n=0;return n=A,s=e[n>>2]|0,n=e[n+4>>2]|0,i=t,a=e[i>>2]|0,i=e[i+4>>2]|0,n>>>0<i>>>0|(n|0)==(i|0)&s>>>0<a>>>0?(t=-1,t|0):n>>>0>i>>>0|(n|0)==(i|0)&s>>>0>a>>>0?(t=1,t|0):(o=+k[A+8>>3],r=+k[t+8>>3],o<r?(t=-1,t|0):(t=o>r&1,t|0))}function Vs(A,t){A=A|0,t=t|0;var r=0,o=0;return o=+k[A>>3],r=+k[t>>3],(o>r?-1:o<r&1)|0}function Ws(A,t,r,o,a){A=A|0,t=t|0,r=r|0,o=o|0,a=a|0;var i=0,s=0,n=0,l=0,f=0,d=0,m=0;if(m=v,v=v+64|0,d=m,n=m+56|0,!(!0&(t&2013265920|0)==134217728&(!0&(o&2013265920|0)==134217728)))return a=5,v=m,a|0;if((A|0)==(r|0)&(t|0)==(o|0))return e[a>>2]=0,a=0,v=m,a|0;if(s=U(A|0,t|0,52)|0,w()|0,s=s&15,f=U(r|0,o|0,52)|0,w()|0,(s|0)!=(f&15|0))return a=12,v=m,a|0;if(i=s+-1|0,s>>>0>1){Pr(A,t,i,d)|0,Pr(r,o,i,n)|0,f=d,l=e[f>>2]|0,f=e[f+4>>2]|0;e:do if((l|0)==(e[n>>2]|0)&&(f|0)==(e[n+4>>2]|0)){s=(s^15)*3|0,i=U(A|0,t|0,s|0)|0,w()|0,i=i&7,s=U(r|0,o|0,s|0)|0,w()|0,s=s&7;do if((i|0)==0|(s|0)==0)e[a>>2]=1,i=0;else if((i|0)==7)i=5;else{if((i|0)==1|(s|0)==1&&Fe(l,f)|0){i=5;break}if((e[15824+(i<<2)>>2]|0)!=(s|0)&&(e[15856+(i<<2)>>2]|0)!=(s|0))break e;e[a>>2]=1,i=0}while(!1);return a=i,v=m,a|0}while(!1)}i=d,s=i+56|0;do e[i>>2]=0,i=i+4|0;while((i|0)<(s|0));return vo(A,t,1,d)|0,t=d,!((e[t>>2]|0)==(r|0)&&(e[t+4>>2]|0)==(o|0))&&(t=d+8|0,!((e[t>>2]|0)==(r|0)&&(e[t+4>>2]|0)==(o|0)))&&(t=d+16|0,!((e[t>>2]|0)==(r|0)&&(e[t+4>>2]|0)==(o|0)))&&(t=d+24|0,!((e[t>>2]|0)==(r|0)&&(e[t+4>>2]|0)==(o|0)))&&(t=d+32|0,!((e[t>>2]|0)==(r|0)&&(e[t+4>>2]|0)==(o|0)))&&(t=d+40|0,!((e[t>>2]|0)==(r|0)&&(e[t+4>>2]|0)==(o|0)))?(i=d+48|0,i=((e[i>>2]|0)==(r|0)?(e[i+4>>2]|0)==(o|0):0)&1):i=1,e[a>>2]=i,a=0,v=m,a|0}function Ys(A,t,r,o,a){return A=A|0,t=t|0,r=r|0,o=o|0,a=a|0,r=zt(A,t,r,o)|0,(r|0)==7?(a=11,a|0):(o=K(r|0,0,56)|0,t=t&-2130706433|(w()|0)|268435456,e[a>>2]=A|o,e[a+4>>2]=t,a=0,a|0)}function Zs(A,t,r){return A=A|0,t=t|0,r=r|0,!0&(t&2013265920|0)==268435456?(e[r>>2]=A,e[r+4>>2]=t&-2130706433|134217728,r=0,r|0):(r=6,r|0)}function Ks(A,t,r){A=A|0,t=t|0,r=r|0;var o=0,a=0,i=0;return a=v,v=v+16|0,o=a,e[o>>2]=0,!0&(t&2013265920|0)==268435456?(i=U(A|0,t|0,56)|0,w()|0,o=Je(A,t&-2130706433|134217728,i&7,o,r)|0,v=a,o|0):(o=6,v=a,o|0)}function Eo(A,t){A=A|0,t=t|0;var r=0;switch(r=U(A|0,t|0,56)|0,w()|0,r&7){case 0:case 7:return r=0,r|0;default:}return r=t&-2130706433|134217728,!(!0&(t&2013265920|0)==268435456)||!0&(t&117440512|0)==16777216&(Fe(A,r)|0)!=0?(r=0,r|0):(r=It(A,r)|0,r|0)}function Js(A,t,r){A=A|0,t=t|0,r=r|0;var o=0,a=0,i=0,s=0;return a=v,v=v+16|0,o=a,!0&(t&2013265920|0)==268435456?(i=t&-2130706433|134217728,s=r,e[s>>2]=A,e[s+4>>2]=i,e[o>>2]=0,t=U(A|0,t|0,56)|0,w()|0,o=Je(A,i,t&7,o,r+8|0)|0,v=a,o|0):(o=6,v=a,o|0)}function Cr(A,t,r){A=A|0,t=t|0,r=r|0;var o=0,a=0;return a=(Fe(A,t)|0)==0,t=t&-2130706433,o=r,e[o>>2]=a?A:0,e[o+4>>2]=a?t|285212672:0,o=r+8|0,e[o>>2]=A,e[o+4>>2]=t|301989888,o=r+16|0,e[o>>2]=A,e[o+4>>2]=t|318767104,o=r+24|0,e[o>>2]=A,e[o+4>>2]=t|335544320,o=r+32|0,e[o>>2]=A,e[o+4>>2]=t|352321536,r=r+40|0,e[r>>2]=A,e[r+4>>2]=t|369098752,0}function kt(A,t,r){A=A|0,t=t|0,r=r|0;var o=0,a=0,i=0,s=0;return s=v,v=v+16|0,a=s,i=t&-2130706433|134217728,!0&(t&2013265920|0)==268435456?(o=U(A|0,t|0,56)|0,w()|0,o=Gn(A,i,o&7)|0,(o|0)==-1?(e[r>>2]=0,i=6,v=s,i|0):(ut(A,i,a)|0&&Be(27634,27035,282,27050),t=U(A|0,t|0,52)|0,w()|0,t=t&15,Fe(A,i)|0?Sr(a,t,o,2,r):Mr(a,t,o,2,r),i=0,v=s,i|0)):(i=6,v=s,i|0)}function $o(A,t,r){A=A|0,t=t|0,r=r|0;var o=0,a=0,i=0,s=0;return s=v,v=v+16|0,o=s+8|0,a=s,i=t&-2130706433|134217728,!0&(t&2013265920|0)==268435456?(e[o>>2]=0,t=U(A|0,t|0,56)|0,w()|0,t=Je(A,i,t&7,o,a)|0,t|0?(r=t,v=s,r|0):(o=e[a>>2]|0,a=e[a+4>>2]|0,t=zt(o,a,A,i)|0,(t|0)==7?(r=11,v=s,r|0):(A=K(t|0,0,56)|0,i=a&-2130706433|(w()|0)|268435456,e[r>>2]=o|A,e[r+4>>2]=i,r=0,v=s,r|0))):(r=6,v=s,r|0)}function Xs(A,t,r){A=A|0,t=t|0,r=r|0;var o=0,a=0,i=0,s=0,n=0,l=0,f=0,d=0,m=0,c=0,g=0,b=0,S=0,B=0,E=0,C=0,T=0,P=0,z=0;e[r>>2]=0,f=+k[A>>3],d=+k[A+8>>3],l=+k[A+16>>3],a=0,i=5,o=5,A=0;do S=+k[15888+(a*24|0)>>3]-f,b=+k[15888+(a*24|0)+8>>3]-d,s=+k[15888+(a*24|0)+16>>3]-l,s=S*S+b*b+s*s,s<o&&(e[r>>2]=a,i=s,A=a,o=s),a=a+1|0;while((a|0)!=20);if(i=+ps(+(1-i*.5)),i<1e-16)l=0,s=0;else{if(P=+k[16368+(A*24|0)>>3],C=+k[15888+(A*24|0)>>3],T=+k[15888+(A*24|0)+8>>3],E=+k[15888+(A*24|0)+16>>3],z=-(E+(C*0+T*0)),s=C*z+0,S=T*z+0,z=E*z+1,B=+qe(+(z*z+(s*s+S*S))),B=B>0?1/B:0,s=s*B,S=S*B,B=z*B,z=-(f*C+d*T+l*E),b=f+C*z,o=d+T*z,f=l+E*z,d=+qe(+(f*f+(b*b+o*o))),d=d>0?1/d:0,b=b*d,o=o*d,d=f*d,o=+Mt(P-+Mt(+uA(+(d*(T*s-C*S)+(b*(E*S-T*B)+o*(C*B-E*s))),+(B*d+(s*b+S*o))))),kA(t)|0?s=+Mt(o+-.3334731722518321):s=o,o=+Qt(+i)*2.618033988749896,(t|0)>0){A=0;do o=o*2.6457513110645907,A=A+1|0;while((A|0)!=(t|0))}l=+Me(+s)*o,s=+Oe(+s)*o}t=r+4|0,g=r+12|0,e[g>>2]=0,i=+Ke(+s)*1.1547005383792515,o=+Ke(+l)+i*.5,A=~~o,a=~~i,o=o-+(A|0),i=i-+(a|0);do if(o<.5)if(o<.3333333333333333)if(e[t>>2]=A,i<(o+1)*.5){e[r+8>>2]=a;break}else{a=a+1|0,e[r+8>>2]=a;break}else if(z=1-o,a=(!(i<z)&1)+a|0,e[r+8>>2]=a,z<=i&i<o*2){A=A+1|0,e[t>>2]=A;break}else{e[t>>2]=A;break}else{if(!(o<.6666666666666666))if(A=A+1|0,e[t>>2]=A,i<o*.5){e[r+8>>2]=a;break}else{a=a+1|0,e[r+8>>2]=a;break}if(i<1-o){if(e[r+8>>2]=a,o*2+-1<i){e[t>>2]=A;break}}else a=a+1|0,e[r+8>>2]=a;A=A+1|0,e[t>>2]=A}while(!1);do if(l<0)if(a&1){c=(a+1|0)/2|0,c=Xe(A|0,((A|0)<0)<<31>>31|0,c|0,((c|0)<0)<<31>>31|0)|0,A=~~(+(A|0)-((+(c>>>0)+4294967296*+(w()|0))*2+1)),e[t>>2]=A,c=t;break}else{c=(a|0)/2|0,c=Xe(A|0,((A|0)<0)<<31>>31|0,c|0,((c|0)<0)<<31>>31|0)|0,A=~~(+(A|0)-(+(c>>>0)+4294967296*+(w()|0))*2),e[t>>2]=A,c=t;break}else c=t;while(!1);m=r+8|0,t=0-a|0,s<0?(r=A-((a<<1|1|0)/2|0)|0,e[c>>2]=r,e[m>>2]=t,a=t):r=A,A=a-r|0,t=0-r|0,(r|0)<0?(e[m>>2]=A,e[g>>2]=t,e[c>>2]=0,n=0):(A=a,n=r,t=0),r=n-A|0,a=t-A|0,(A|0)<0?(e[c>>2]=r,e[g>>2]=a,e[m>>2]=0,n=r,A=0):a=t,r=n-a|0,t=A-a|0,(a|0)<0?(e[c>>2]=r,e[m>>2]=t,e[g>>2]=0,a=0):(t=A,r=n),A=(t|0)<(r|0)?t:r,A=(a|0)<(A|0)?a:A,!((A|0)<=0)&&(e[c>>2]=r-A,e[m>>2]=t-A,e[g>>2]=a-A)}function en(A,t,r){A=A|0,t=t|0,r=r|0;var o=0,a=0,i=0,s=0;o=v,v=v+16|0,a=o,s=e[A+12>>2]|0,i=+((e[A+8>>2]|0)-s|0),k[a>>3]=+((e[A+4>>2]|0)-s|0)-i*.5,k[a+8>>3]=i*.8660254037844386,Ct(a,e[A>>2]|0,t,0,r),v=o}function Ct(A,t,r,o,a){A=A|0,t=t|0,r=r|0,o=o|0,a=a|0;var i=0,s=0,n=0,l=0,f=0,d=0,m=0,c=0,g=0,b=0,S=0,B=0;if(i=+Hn(A),i<1e-16){t=15888+(t*24|0)|0,e[a>>2]=e[t>>2],e[a+4>>2]=e[t+4>>2],e[a+8>>2]=e[t+8>>2],e[a+12>>2]=e[t+12>>2],e[a+16>>2]=e[t+16>>2],e[a+20>>2]=e[t+20>>2];return}if(s=+uA(+ +k[A+8>>3],+ +k[A>>3]),(r|0)>0){A=0;do i=i*.37796447300922725,A=A+1|0;while((A|0)!=(r|0))}n=i*.3333333333333333,o?(r=(kA(r)|0)==0,i=+xo(+((r?n:n*.37796447300922725)*.381966011250105))):(i=+xo(+(i*.381966011250105)),kA(r)|0&&(s=+Mt(s+.3334731722518321))),m=+Mt(+k[16368+(t*24|0)>>3]-s),n=+k[15888+(t*24|0)>>3],d=+k[15888+(t*24|0)+8>>3],S=+k[15888+(t*24|0)+16>>3],g=-(S+(n*0+d*0)),f=n*g+0,s=d*g+0,g=S*g+1,c=+qe(+(g*g+(f*f+s*s))),c=c>0?1/c:0,f=f*c,s=s*c,c=g*c,g=+Me(+m),m=+Oe(+m),B=+Me(+i),b=+Oe(+i),l=B*n+b*(g*f+m*(S*s-d*c)),i=B*d+b*(g*s+m*(n*c-S*f)),s=B*S+b*(g*c+m*(d*f-n*s)),n=+qe(+(s*s+(l*l+i*i))),n=n>0?1/n:0,k[a>>3]=l*n,k[a+8>>3]=i*n,k[a+16>>3]=s*n}function Sr(A,t,r,o,a){A=A|0,t=t|0,r=r|0,o=o|0,a=a|0;var i=0,s=0,n=0,l=0,f=0,d=0,m=0,c=0,g=0,b=0,S=0,B=0,E=0,C=0,T=0,P=0,z=0,G=0,R=0,$=0,ee=0,H=0,ne=0,V=0,J=0,De=0,_e=0,oA=0,ye=0,Ee=0,dA=0,Ye=0,je=0,Ze=0,Ve=0,gA=0,tA=0,rA=0,SA=0,iA=0,Re=0,rt=0;if(gA=v,v=v+256|0,i=gA+240|0,De=gA+224|0,je=gA,Ze=gA+208|0,Ve=gA+192|0,_e=gA+168|0,oA=gA+152|0,ye=gA+136|0,Ee=gA+120|0,dA=gA+104|0,Ye=gA+80|0,e[i>>2]=t,e[De>>2]=e[A>>2],e[De+4>>2]=e[A+4>>2],e[De+8>>2]=e[A+8>>2],e[De+12>>2]=e[A+12>>2],Lo(De,i,je),e[a>>2]=0,De=o+r+((o|0)==5&1)|0,(De|0)<=(r|0)){v=gA;return}P=e[i>>2]|0,T=Ze+4|0,E=Ze+8|0,C=Ze+12|0,z=Ve+8|0,G=r+5|0,R=16848+(P<<2)|0,$=_e+8|0,ee=16928+(P<<2)|0,H=oA+8|0,ne=ye+8|0,V=Ee+8|0,J=Ve+8|0,g=_e+8|0,S=_e+16|0,b=Ye+8|0,B=Ye+16|0,c=r,o=0,s=0,n=0,l=0;e:for(;;){m=je+(((c|0)%5|0)<<4)|0,e[Ze>>2]=e[m>>2],e[Ze+4>>2]=e[m+4>>2],e[Ze+8>>2]=e[m+8>>2],e[Ze+12>>2]=e[m+12>>2];do;while((ft(Ze,P,0,1)|0)==2);if((c|0)>(r|0)&(kA(t)|0)!=0){if(m=e[Ze>>2]|0,A=e[T>>2]|0,f=e[E>>2]|0,i=e[C>>2]|0,tA=+(n-l|0),k[Ve>>3]=+(s-l|0)-tA*.5,k[z>>3]=tA*.8660254037844386,l=e[17008+(m*80|0)+(o<<2)>>2]|0,d=e[18608+(m*80|0)+(l*20|0)>>2]|0,n=e[18608+(m*80|0)+(l*20|0)+16>>2]|0,(n|0)>0){s=0,o=f;do iA=i+A|0,Re=(iA|0)<0,f=o+A-(Re?iA:0)|0,SA=(f|0)<0,rA=i+o-(Re?iA:0)-(SA?f:0)|0,i=(rA|0)<0,A=(Re?0:iA)-(SA?f:0)-(i?rA:0)|0,o=(SA?0:f)-(i?rA:0)|0,rA=i?0:rA,i=(o|0)<(A|0)?o:A,i=(rA|0)<(i|0)?rA:i,f=(i|0)>0,A=A-(f?i:0)|0,o=o-(f?i:0)|0,i=rA-(f?i:0)|0,s=s+1|0;while((s|0)<(n|0))}else o=f;switch(Re=(e[R>>2]|0)*3|0,rA=(cA(Re,e[18608+(m*80|0)+(l*20|0)+4>>2]|0)|0)+A|0,f=(cA(Re,e[18608+(m*80|0)+(l*20|0)+8>>2]|0)|0)+o|0,Re=(cA(Re,e[18608+(m*80|0)+(l*20|0)+12>>2]|0)|0)+i|0,l=(rA|0)<0,f=f-(l?rA:0)|0,SA=(f|0)<0,Re=Re+(l?0-rA|0:0)+(SA?0-f|0:0)|0,iA=(Re|0)<0,rA=(l?0:rA)-(SA?f:0)-(iA?Re:0)|0,f=(SA?0:f)-(iA?Re:0)|0,Re=iA?0:Re,iA=(f|0)<(rA|0)?f:rA,iA=(Re|0)<(iA|0)?Re:iA,SA=(iA|0)>0,Re=Re-(SA?iA:0)|0,tA=+(f-(SA?iA:0)-Re|0),k[_e>>3]=+(rA-(SA?iA:0)-Re|0)-tA*.5,k[$>>3]=tA*.8660254037844386,tA=+(e[ee>>2]|0),k[oA>>3]=tA*3,k[H>>3]=0,rt=tA*-1.5,k[ye>>3]=rt,k[ne>>3]=tA*2.598076211353316,k[Ee>>3]=rt,k[V>>3]=tA*-2.598076211353316,e[17008+(d*80|0)+(m<<2)>>2]|0){case 1:{A=ye,o=oA;break}case 3:{A=Ee,o=ye;break}case 2:{A=oA,o=Ee;break}default:{A=12;break e}}Vo(Ve,_e,o,A,dA),Ct(dA,d,P,1,Ye),Re=e[a>>2]|0,tA=+yt(+ +k[B>>3]),rt=+uA(+ +k[b>>3],+ +k[Ye>>3]),k[a+8+(Re<<4)>>3]=tA,k[a+8+(Re<<4)+8>>3]=rt,e[a>>2]=(e[a>>2]|0)+1}if((c|0)<(G|0)&&(Re=e[C>>2]|0,tA=+((e[E>>2]|0)-Re|0),k[Ve>>3]=+((e[T>>2]|0)-Re|0)-tA*.5,k[J>>3]=tA*.8660254037844386,Ct(Ve,e[Ze>>2]|0,P,1,_e),Re=e[a>>2]|0,tA=+yt(+ +k[S>>3]),rt=+uA(+ +k[g>>3],+ +k[_e>>3]),k[a+8+(Re<<4)>>3]=tA,k[a+8+(Re<<4)+8>>3]=rt,e[a>>2]=(e[a>>2]|0)+1),c=c+1|0,(c|0)>=(De|0)){A=3;break}else o=e[Ze>>2]|0,s=e[T>>2]|0,n=e[E>>2]|0,l=e[C>>2]|0}if((A|0)==3){v=gA;return}else(A|0)==12&&Be(27073,27120,599,27130)}function Lo(A,t,r){A=A|0,t=t|0,r=r|0;var o=0,a=0,i=0,s=0,n=0,l=0,f=0,d=0,m=0,c=0,g=0,b=0;b=v,v=v+128|0,o=b+64|0,a=b,i=o,s=20208,n=i+60|0;do e[i>>2]=e[s>>2],i=i+4|0,s=s+4|0;while((i|0)<(n|0));i=a,s=20272,n=i+60|0;do e[i>>2]=e[s>>2],i=i+4|0,s=s+4|0;while((i|0)<(n|0));if(d=(kA(e[t>>2]|0)|0)==0,d=d?o:a,g=A+4|0,i=e[g>>2]|0,m=A+8|0,o=e[m>>2]|0,c=A+12|0,a=e[c>>2]|0,s=o+(i<<1)|0,e[g>>2]=s,o=a+(o<<1)|0,e[m>>2]=o,i=(a<<1)+i|0,e[c>>2]=i,a=o-s|0,n=i-s|0,(s|0)<0&&(e[m>>2]=a,e[c>>2]=n,e[g>>2]=0,o=a,s=0,i=n),n=s-o|0,a=i-o|0,(o|0)<0?(e[g>>2]=n,e[c>>2]=a,e[m>>2]=0,o=0):(a=i,n=s),s=n-a|0,i=o-a|0,(a|0)<0?(e[g>>2]=s,e[m>>2]=i,e[c>>2]=0,a=0):(i=o,s=n),o=(i|0)<(s|0)?i:s,o=(a|0)<(o|0)?a:o,(o|0)>0&&(a=a-o|0,i=i-o|0,s=s-o|0,e[g>>2]=s,e[m>>2]=i,e[c>>2]=a),l=(i<<1)+s|0,n=a+(s<<1)|0,e[g>>2]=n,e[m>>2]=l,i=(a<<1)+i|0,e[c>>2]=i,o=l-n|0,a=i-n|0,(n|0)<0?(e[m>>2]=o,e[c>>2]=a,e[g>>2]=0,n=0,i=a):o=l,s=n-o|0,a=i-o|0,(o|0)<0?(e[g>>2]=s,e[c>>2]=a,e[m>>2]=0,n=s,o=0):a=i,s=n-a|0,i=o-a|0,(a|0)<0?(e[g>>2]=s,e[m>>2]=i,e[c>>2]=0,a=0):(i=o,s=n),o=(i|0)<(s|0)?i:s,o=(a|0)<(o|0)?a:o,(o|0)>0&&(e[g>>2]=s-o,e[m>>2]=i-o,e[c>>2]=a-o),kA(e[t>>2]|0)|0&&(i=e[g>>2]|0,s=e[m>>2]|0,a=e[c>>2]|0,o=(s*3|0)+i|0,i=a+(i*3|0)|0,e[g>>2]=i,e[m>>2]=o,s=(a*3|0)+s|0,e[c>>2]=s,a=o-i|0,n=s-i|0,(i|0)<0?(e[m>>2]=a,e[c>>2]=n,e[g>>2]=0,o=a,l=0):(l=i,n=s),i=l-o|0,a=n-o|0,(o|0)<0?(e[g>>2]=i,e[c>>2]=a,e[m>>2]=0,l=i,s=0):(s=o,a=n),i=l-a|0,o=s-a|0,(a|0)<0?(e[g>>2]=i,e[m>>2]=o,e[c>>2]=0,s=o,a=0):i=l,o=(s|0)<(i|0)?s:i,o=(a|0)<(o|0)?a:o,(o|0)>0&&(e[g>>2]=i-o,e[m>>2]=s-o,e[c>>2]=a-o),e[t>>2]=(e[t>>2]|0)+1),e[r>>2]=e[A>>2],a=e[m>>2]|0,o=e[c>>2]|0,t=e[d+4>>2]|0,f=e[d+8>>2]|0,s=(e[d>>2]|0)+(e[g>>2]|0)|0,l=r+4|0,e[l>>2]=s,a=t+a|0,t=r+8|0,e[t>>2]=a,o=f+o|0,f=r+12|0,e[f>>2]=o,i=a-s|0,(s|0)<0&&(o=o-s|0,e[t>>2]=i,e[f>>2]=o,e[l>>2]=0,a=i,s=0),(a|0)<0&&(s=s-a|0,e[l>>2]=s,o=o-a|0,e[f>>2]=o,e[t>>2]=0,a=0),n=s-o|0,i=a-o|0,(o|0)<0?(e[l>>2]=n,e[t>>2]=i,e[f>>2]=0,s=n,o=0):i=a,a=(i|0)<(s|0)?i:s,a=(o|0)<(a|0)?o:a,(a|0)>0&&(e[l>>2]=s-a,e[t>>2]=i-a,e[f>>2]=o-a),e[r+16>>2]=e[A>>2],a=e[m>>2]|0,o=e[c>>2]|0,t=e[d+16>>2]|0,f=e[d+20>>2]|0,s=(e[d+12>>2]|0)+(e[g>>2]|0)|0,l=r+20|0,e[l>>2]=s,a=t+a|0,t=r+24|0,e[t>>2]=a,o=f+o|0,f=r+28|0,e[f>>2]=o,i=a-s|0,(s|0)<0&&(o=o-s|0,e[t>>2]=i,e[f>>2]=o,e[l>>2]=0,a=i,s=0),(a|0)<0&&(s=s-a|0,e[l>>2]=s,o=o-a|0,e[f>>2]=o,e[t>>2]=0,a=0),n=s-o|0,i=a-o|0,(o|0)<0?(e[l>>2]=n,e[t>>2]=i,e[f>>2]=0,s=n,o=0):i=a,a=(i|0)<(s|0)?i:s,a=(o|0)<(a|0)?o:a,(a|0)>0&&(e[l>>2]=s-a,e[t>>2]=i-a,e[f>>2]=o-a),e[r+32>>2]=e[A>>2],a=e[m>>2]|0,o=e[c>>2]|0,t=e[d+28>>2]|0,f=e[d+32>>2]|0,s=(e[d+24>>2]|0)+(e[g>>2]|0)|0,l=r+36|0,e[l>>2]=s,a=t+a|0,t=r+40|0,e[t>>2]=a,o=f+o|0,f=r+44|0,e[f>>2]=o,i=a-s|0,(s|0)<0&&(o=o-s|0,e[t>>2]=i,e[f>>2]=o,e[l>>2]=0,a=i,s=0),(a|0)<0&&(s=s-a|0,e[l>>2]=s,o=o-a|0,e[f>>2]=o,e[t>>2]=0,a=0),n=s-o|0,i=a-o|0,(o|0)<0?(e[l>>2]=n,e[t>>2]=i,e[f>>2]=0,s=n,o=0):i=a,a=(i|0)<(s|0)?i:s,a=(o|0)<(a|0)?o:a,(a|0)>0&&(e[l>>2]=s-a,e[t>>2]=i-a,e[f>>2]=o-a),e[r+48>>2]=e[A>>2],a=e[m>>2]|0,o=e[c>>2]|0,t=e[d+40>>2]|0,f=e[d+44>>2]|0,s=(e[d+36>>2]|0)+(e[g>>2]|0)|0,l=r+52|0,e[l>>2]=s,a=t+a|0,t=r+56|0,e[t>>2]=a,o=f+o|0,f=r+60|0,e[f>>2]=o,i=a-s|0,(s|0)<0&&(o=o-s|0,e[t>>2]=i,e[f>>2]=o,e[l>>2]=0,a=i,s=0),(a|0)<0&&(s=s-a|0,e[l>>2]=s,o=o-a|0,e[f>>2]=o,e[t>>2]=0,a=0),n=s-o|0,i=a-o|0,(o|0)<0?(e[l>>2]=n,e[t>>2]=i,e[f>>2]=0,s=n,o=0):i=a,a=(i|0)<(s|0)?i:s,a=(o|0)<(a|0)?o:a,(a|0)>0&&(e[l>>2]=s-a,e[t>>2]=i-a,e[f>>2]=o-a),e[r+64>>2]=e[A>>2],i=e[m>>2]|0,o=e[c>>2]|0,f=e[d+52>>2]|0,l=e[d+56>>2]|0,s=(e[d+48>>2]|0)+(e[g>>2]|0)|0,t=r+68|0,e[t>>2]=s,i=f+i|0,f=r+72|0,e[f>>2]=i,o=l+o|0,l=r+76|0,e[l>>2]=o,a=i-s|0,(s|0)<0?(o=o-s|0,e[f>>2]=a,e[l>>2]=o,e[t>>2]=0,i=0):(a=i,i=s),(a|0)<0&&(i=i-a|0,e[t>>2]=i,o=o-a|0,e[l>>2]=o,e[f>>2]=0,a=0),n=i-o|0,s=a-o|0,(o|0)<0?(e[t>>2]=n,e[f>>2]=s,e[l>>2]=0,i=n,o=0):s=a,a=(s|0)<(i|0)?s:i,a=(o|0)<(a|0)?o:a,(a|0)<=0){v=b;return}e[t>>2]=i-a,e[f>>2]=s-a,e[l>>2]=o-a,v=b}function ft(A,t,r,o){A=A|0,t=t|0,r=r|0,o=o|0;var a=0,i=0,s=0,n=0,l=0,f=0,d=0,m=0,c=0,g=0,b=0,S=0,B=0,E=0;if(c=e[16928+(t<<2)>>2]|0,m=(o|0)!=0,c=m?c*3|0:c,d=A+4|0,n=e[d>>2]|0,f=A+8|0,i=e[f>>2]|0,m){if(s=A+12|0,o=e[s>>2]|0,a=i+n+o|0,(a|0)==(c|0))return c=1,c|0;l=s}else l=A+12|0,a=e[l>>2]|0,o=a,a=i+n+a|0;if((a|0)<=(c|0))return c=0,c|0;do if((o|0)>0){if(a=e[A>>2]|0,(i|0)>0){a=18608+(a*80|0)+60|0,s=n;break}a=18608+(a*80|0)+40|0,r?(s=n-c|0,r=i+s|0,g=(r|0)<0,i=o+i-(g?r:0)|0,n=(i|0)<0,o=o+s-(g?r:0)-(n?i:0)|0,s=(o|0)<0,r=(g?0:r)-(n?i:0)-(s?o:0)|0,i=(n?0:i)-(s?o:0)|0,o=s?0:o,s=(i|0)<(r|0)?i:r,s=(o|0)<(s|0)?o:s,n=(s|0)>0,i=i-(n?s:0)|0,o=o-(n?s:0)|0,s=r-(n?s:0)+c|0,e[d>>2]=s,e[f>>2]=i,e[l>>2]=o):s=n}else a=18608+((e[A>>2]|0)*80|0)+20|0,s=n;while(!1);if(e[A>>2]=e[a>>2],n=e[a+16>>2]|0,(n|0)>0){r=0;do g=o+s|0,b=(g|0)<0,E=b?g:0,S=i+s-E|0,B=(S|0)<0,A=B?S:0,s=o+i-E-A|0,i=(s|0)<0,o=i?0:s,s=i?s:0,i=(B?0:S)-s|0,s=(b?0:g)-A-s|0,A=(i|0)<(s|0)?i:s,A=(o|0)<(A|0)?o:A,(A|0)>0&&(s=s-A|0,i=i-A|0,o=o-A|0),r=r+1|0;while((r|0)<(n|0));e[d>>2]=s,e[f>>2]=i,e[l>>2]=o}return S=e[16848+(t<<2)>>2]|0,S=m?S*3|0:S,B=cA(S,e[a+8>>2]|0)|0,E=cA(S,e[a+12>>2]|0)|0,s=(cA(S,e[a+4>>2]|0)|0)+s|0,e[d>>2]=s,i=B+i|0,e[f>>2]=i,o=E+o|0,e[l>>2]=o,a=i-s|0,(s|0)<0?(o=o-s|0,e[f>>2]=a,e[l>>2]=o,e[d>>2]=0,i=0):(a=i,i=s),(a|0)<0?(A=i-a|0,e[d>>2]=A,o=o-a|0,e[l>>2]=o,e[f>>2]=0,s=0):(A=i,s=a),i=A-o|0,a=s-o|0,(o|0)<0?(e[d>>2]=i,e[f>>2]=a,e[l>>2]=0,o=0):(a=s,i=A),s=(a|0)<(i|0)?a:i,s=(o|0)<(s|0)?o:s,(s|0)>0&&(i=i-s|0,a=a-s|0,o=o-s|0,e[d>>2]=i,e[f>>2]=a,e[l>>2]=o),m?(E=(a+i+o|0)==(c|0)?1:2,E|0):(E=2,E|0)}function An(A,t){A=A|0,t=t|0;var r=0;do r=ft(A,t,0,1)|0;while((r|0)==2);return r|0}function Mr(A,t,r,o,a){A=A|0,t=t|0,r=r|0,o=o|0,a=a|0;var i=0,s=0,n=0,l=0,f=0,d=0,m=0,c=0,g=0,b=0,S=0,B=0,E=0,C=0,T=0,P=0,z=0,G=0,R=0,$=0,ee=0,H=0,ne=0,V=0,J=0,De=0,_e=0,oA=0,ye=0,Ee=0,dA=0,Ye=0,je=0,Ze=0,Ve=0;if(Ye=v,v=v+272|0,i=Ye+256|0,s=Ye+240|0,ye=Ye,Ee=Ye+224|0,dA=Ye+208|0,H=Ye+184|0,ne=Ye+168|0,V=Ye+152|0,J=Ye+136|0,De=Ye+120|0,_e=Ye+96|0,e[i>>2]=t,e[s>>2]=e[A>>2],e[s+4>>2]=e[A+4>>2],e[s+8>>2]=e[A+8>>2],e[s+12>>2]=e[A+12>>2],To(s,i,ye),e[a>>2]=0,ee=o+r+((o|0)==6&1)|0,(ee|0)<=(r|0)){v=Ye;return}E=e[i>>2]|0,C=r+6|0,T=dA+8|0,P=H+8|0,z=16928+(E<<2)|0,G=ne+8|0,R=V+8|0,$=J+8|0,S=e[s>>2]|0,c=Ee+4|0,g=Ee+8|0,b=Ee+12|0,B=dA+8|0,l=H+8|0,d=H+16|0,f=_e+8|0,m=_e+16|0,s=0,n=r,o=-1;e:for(;;){if(i=(n|0)%6|0,A=ye+(i<<4)|0,e[Ee>>2]=e[A>>2],e[Ee+4>>2]=e[A+4>>2],e[Ee+8>>2]=e[A+8>>2],e[Ee+12>>2]=e[A+12>>2],A=s,s=ft(Ee,E,0,1)|0,(n|0)>(r|0)&(kA(t)|0)!=0&&(oA=e[Ee>>2]|0,(A|0)!=1&(oA|0)!=(o|0))){switch(Ve=(i+5|0)%6|0,A=e[ye+(Ve<<4)+12>>2]|0,je=+((e[ye+(Ve<<4)+8>>2]|0)-A|0),k[dA>>3]=+((e[ye+(Ve<<4)+4>>2]|0)-A|0)-je*.5,k[T>>3]=je*.8660254037844386,A=e[ye+(i<<4)+12>>2]|0,je=+((e[ye+(i<<4)+8>>2]|0)-A|0),k[H>>3]=+((e[ye+(i<<4)+4>>2]|0)-A|0)-je*.5,k[P>>3]=je*.8660254037844386,je=+(e[z>>2]|0),k[ne>>3]=je*3,k[G>>3]=0,Ze=je*-1.5,k[V>>3]=Ze,k[R>>3]=je*2.598076211353316,k[J>>3]=Ze,k[$>>3]=je*-2.598076211353316,e[17008+(S*80|0)+(((o|0)==(S|0)?oA:o)<<2)>>2]|0){case 1:{A=V,o=ne;break}case 3:{A=J,o=V;break}case 2:{A=ne,o=J;break}default:{A=8;break e}}Vo(dA,H,o,A,De),!(Wo(dA,De)|0)&&!(Wo(H,De)|0)&&(Ct(De,S,E,1,_e),Ve=e[a>>2]|0,je=+yt(+ +k[m>>3]),Ze=+uA(+ +k[f>>3],+ +k[_e>>3]),k[a+8+(Ve<<4)>>3]=je,k[a+8+(Ve<<4)+8>>3]=Ze,e[a>>2]=(e[a>>2]|0)+1)}if((n|0)<(C|0)&&(Ve=e[b>>2]|0,je=+((e[g>>2]|0)-Ve|0),k[dA>>3]=+((e[c>>2]|0)-Ve|0)-je*.5,k[B>>3]=je*.8660254037844386,Ct(dA,e[Ee>>2]|0,E,1,H),Ve=e[a>>2]|0,je=+yt(+ +k[d>>3]),Ze=+uA(+ +k[l>>3],+ +k[H>>3]),k[a+8+(Ve<<4)>>3]=je,k[a+8+(Ve<<4)+8>>3]=Ze,e[a>>2]=(e[a>>2]|0)+1),n=n+1|0,(n|0)>=(ee|0)){A=3;break}else o=e[Ee>>2]|0}if((A|0)==3){v=Ye;return}else(A|0)==8&&Be(27157,27120,766,27202)}function To(A,t,r){A=A|0,t=t|0,r=r|0;var o=0,a=0,i=0,s=0,n=0,l=0,f=0,d=0,m=0,c=0,g=0,b=0,S=0;S=v,v=v+160|0,o=S+80|0,a=S,i=o,s=20336,n=i+72|0;do e[i>>2]=e[s>>2],i=i+4|0,s=s+4|0;while((i|0)<(n|0));i=a,s=20416,n=i+72|0;do e[i>>2]=e[s>>2],i=i+4|0,s=s+4|0;while((i|0)<(n|0));m=(kA(e[t>>2]|0)|0)==0,m=m?o:a,b=A+4|0,i=e[b>>2]|0,c=A+8|0,o=e[c>>2]|0,g=A+12|0,a=e[g>>2]|0,s=o+(i<<1)|0,e[b>>2]=s,o=a+(o<<1)|0,e[c>>2]=o,i=(a<<1)+i|0,e[g>>2]=i,a=o-s|0,n=i-s|0,(s|0)<0&&(e[c>>2]=a,e[g>>2]=n,e[b>>2]=0,o=a,s=0,i=n),n=s-o|0,a=i-o|0,(o|0)<0?(e[b>>2]=n,e[g>>2]=a,e[c>>2]=0,o=0):(a=i,n=s),s=n-a|0,i=o-a|0,(a|0)<0?(e[b>>2]=s,e[c>>2]=i,e[g>>2]=0,a=0):(i=o,s=n),o=(i|0)<(s|0)?i:s,o=(a|0)<(o|0)?a:o,(o|0)>0&&(a=a-o|0,i=i-o|0,s=s-o|0,e[b>>2]=s,e[c>>2]=i,e[g>>2]=a),l=(i<<1)+s|0,n=a+(s<<1)|0,e[b>>2]=n,e[c>>2]=l,i=(a<<1)+i|0,e[g>>2]=i,o=l-n|0,a=i-n|0,(n|0)<0?(e[c>>2]=o,e[g>>2]=a,e[b>>2]=0,n=0,i=a):o=l,s=n-o|0,a=i-o|0,(o|0)<0?(e[b>>2]=s,e[g>>2]=a,e[c>>2]=0,n=s,o=0):a=i,s=n-a|0,i=o-a|0,(a|0)<0?(e[b>>2]=s,e[c>>2]=i,e[g>>2]=0,a=0):(i=o,s=n),o=(i|0)<(s|0)?i:s,o=(a|0)<(o|0)?a:o,(o|0)>0&&(e[b>>2]=s-o,e[c>>2]=i-o,e[g>>2]=a-o),kA(e[t>>2]|0)|0&&(i=e[b>>2]|0,s=e[c>>2]|0,a=e[g>>2]|0,o=(s*3|0)+i|0,i=a+(i*3|0)|0,e[b>>2]=i,e[c>>2]=o,s=(a*3|0)+s|0,e[g>>2]=s,a=o-i|0,n=s-i|0,(i|0)<0?(e[c>>2]=a,e[g>>2]=n,e[b>>2]=0,o=a,l=0):(l=i,n=s),i=l-o|0,a=n-o|0,(o|0)<0?(e[b>>2]=i,e[g>>2]=a,e[c>>2]=0,l=i,s=0):(s=o,a=n),i=l-a|0,o=s-a|0,(a|0)<0?(e[b>>2]=i,e[c>>2]=o,e[g>>2]=0,s=o,a=0):i=l,o=(s|0)<(i|0)?s:i,o=(a|0)<(o|0)?a:o,(o|0)>0&&(e[b>>2]=i-o,e[c>>2]=s-o,e[g>>2]=a-o),e[t>>2]=(e[t>>2]|0)+1),l=0;do e[r+(l<<4)>>2]=e[A>>2],a=e[c>>2]|0,o=e[g>>2]|0,f=e[m+(l*12|0)+4>>2]|0,d=e[m+(l*12|0)+8>>2]|0,s=(e[m+(l*12|0)>>2]|0)+(e[b>>2]|0)|0,t=r+(l<<4)+4|0,e[t>>2]=s,a=f+a|0,f=r+(l<<4)+8|0,e[f>>2]=a,o=d+o|0,d=r+(l<<4)+12|0,e[d>>2]=o,i=a-s|0,(s|0)<0&&(o=o-s|0,e[f>>2]=i,e[d>>2]=o,e[t>>2]=0,a=i,s=0),(a|0)<0&&(s=s-a|0,e[t>>2]=s,o=o-a|0,e[d>>2]=o,e[f>>2]=0,a=0),n=s-o|0,i=a-o|0,(o|0)<0?(e[t>>2]=n,e[f>>2]=i,e[d>>2]=0,s=n,o=0):i=a,a=(i|0)<(s|0)?i:s,a=(o|0)<(a|0)?o:a,(a|0)>0&&(e[t>>2]=s-a,e[f>>2]=i-a,e[d>>2]=o-a),l=l+1|0;while((l|0)!=6);v=S}function Br(A,t){return A=A|0,t=t|0,t=U(A|0,t|0,52)|0,w()|0,t&15|0}function Ro(A,t){return A=A|0,t=t|0,t=U(A|0,t|0,45)|0,w()|0,t&127|0}function tn(A,t,r,o){return A=A|0,t=t|0,r=r|0,o=o|0,(r+-1|0)>>>0>14?(o=4,o|0):(r=U(A|0,t|0,(15-r|0)*3|0)|0,w()|0,e[o>>2]=r&7,o=0,o|0)}function rn(A,t,r,o){A=A|0,t=t|0,r=r|0,o=o|0;var a=0,i=0,s=0,n=0,l=0,f=0;if(A>>>0>15)return o=4,o|0;if(t>>>0>121)return o=17,o|0;s=K(A|0,0,52)|0,a=w()|0,n=K(t|0,0,45)|0,a=a|(w()|0)|134225919;e:do if((A|0)>=1){for(n=1,s=(N[20496+t>>0]|0)!=0,i=-1;;){if(t=e[r+(n+-1<<2)>>2]|0,t>>>0>6){a=18,t=10;break}if(!((t|0)==0|s^1))if((t|0)==1){a=19,t=10;break}else s=0;if(f=(15-n|0)*3|0,l=K(7,0,f|0)|0,a=a&~(w()|0),t=K(t|0,((t|0)<0)<<31>>31|0,f|0)|0,i=t|i&~l,a=w()|0|a,(n|0)<(A|0))n=n+1|0;else break e}if((t|0)==10)return a|0}else i=-1;while(!1);return f=o,e[f>>2]=i,e[f+4>>2]=a,f=0,f|0}function It(A,t){A=A|0,t=t|0;var r=0,o=0,a=0,i=0,s=0;return!(!0&(t&-16777216|0)==134217728)||(o=U(A|0,t|0,52)|0,w()|0,o=o&15,r=U(A|0,t|0,45)|0,w()|0,r=r&127,r>>>0>121)?(A=0,A|0):(s=(o^15)*3|0,a=U(A|0,t|0,s|0)|0,s=K(a|0,w()|0,s|0)|0,a=w()|0,i=Xe(-1227133514,-1171,s|0,a|0)|0,!((s&613566756&i|0)==0&(a&4681&(w()|0)|0)==0)||(s=(o*3|0)+19|0,i=K(~A|0,~t|0,s|0)|0,s=U(i|0,w()|0,s|0)|0,!((o|0)==15|(s|0)==0&(w()|0)==0))?(s=0,s|0):!(N[20496+r>>0]|0)||(t=t&8191,(A|0)==0&(t|0)==0)?(s=1,s|0):(s=Gr(A|0,t|0,0)|0,w()|0,((63-s|0)%3|0|0)!=0|0))}function an(A,t){A=A|0,t=t|0;var r=0,o=0,a=0,i=0,s=0;return!0&(t&-16777216|0)==134217728&&(o=U(A|0,t|0,52)|0,w()|0,o=o&15,r=U(A|0,t|0,45)|0,w()|0,r=r&127,r>>>0<=121)&&(s=(o^15)*3|0,a=U(A|0,t|0,s|0)|0,s=K(a|0,w()|0,s|0)|0,a=w()|0,i=Xe(-1227133514,-1171,s|0,a|0)|0,(s&613566756&i|0)==0&(a&4681&(w()|0)|0)==0)&&(s=(o*3|0)+19|0,i=K(~A|0,~t|0,s|0)|0,s=U(i|0,w()|0,s|0)|0,(o|0)==15|(s|0)==0&(w()|0)==0)&&(!(N[20496+r>>0]|0)||(r=t&8191,(A|0)==0&(r|0)==0)||(s=Gr(A|0,r|0,0)|0,w()|0,(63-s|0)%3|0|0))||Eo(A,t)|0?(s=1,s|0):(s=(Yo(A,t)|0)!=0&1,s|0)}function Dr(A,t,r,o){A=A|0,t=t|0,r=r|0,o=o|0;var a=0,i=0,s=0,n=0;if(a=K(t|0,0,52)|0,i=w()|0,r=K(r|0,0,45)|0,r=i|(w()|0)|134225919,(t|0)<1){i=-1,o=r,t=A,e[t>>2]=i,A=A+4|0,e[A>>2]=o;return}for(i=1,a=-1;s=(15-i|0)*3|0,n=K(7,0,s|0)|0,r=r&~(w()|0),s=K(o|0,0,s|0)|0,a=a&~n|s,r=r|(w()|0),(i|0)!=(t|0);)i=i+1|0;n=A,s=n,e[s>>2]=a,n=n+4|0,e[n>>2]=r}function Pr(A,t,r,o){A=A|0,t=t|0,r=r|0,o=o|0;var a=0,i=0;if(i=U(A|0,t|0,52)|0,w()|0,i=i&15,r>>>0>15)return o=4,o|0;if((i|0)<(r|0))return o=12,o|0;if((i|0)==(r|0))return e[o>>2]=A,e[o+4>>2]=t,o=0,o|0;if(a=K(r|0,0,52)|0,a=a|A,A=w()|0|t&-15728641,(i|0)>(r|0))do t=K(7,0,(14-r|0)*3|0)|0,r=r+1|0,a=t|a,A=w()|0|A;while((r|0)<(i|0));return e[o>>2]=a,e[o+4>>2]=A,o=0,o|0}function St(A,t,r,o){A=A|0,t=t|0,r=r|0,o=o|0;var a=0,i=0,s=0;if(i=U(A|0,t|0,52)|0,w()|0,i=i&15,!((r|0)<16&(i|0)<=(r|0)))return o=4,o|0;a=r-i|0,r=U(A|0,t|0,45)|0,w()|0;e:do if(!(Ne(r&127)|0))r=HA(7,0,a,((a|0)<0)<<31>>31)|0,a=w()|0;else{A:do if(i|0){for(r=1;s=K(7,0,(15-r|0)*3|0)|0,!!((s&A|0)==0&((w()|0)&t|0)==0);)if(r>>>0<i>>>0)r=r+1|0;else break A;r=HA(7,0,a,((a|0)<0)<<31>>31)|0,a=w()|0;break e}while(!1);r=HA(7,0,a,((a|0)<0)<<31>>31)|0,r=He(r|0,w()|0,5,0)|0,r=X(r|0,w()|0,-5,-1)|0,r=GA(r|0,w()|0,6,0)|0,r=X(r|0,w()|0,1,0)|0,a=w()|0}while(!1);return s=o,e[s>>2]=r,e[s+4>>2]=a,s=0,s|0}function Fe(A,t){A=A|0,t=t|0;var r=0,o=0,a=0;if(a=U(A|0,t|0,45)|0,w()|0,!(Ne(a&127)|0))return a=0,a|0;a=U(A|0,t|0,52)|0,w()|0,a=a&15;e:do if(!a)r=0;else for(o=1;;){if(r=U(A|0,t|0,(15-o|0)*3|0)|0,w()|0,r=r&7,r|0)break e;if(o>>>0<a>>>0)o=o+1|0;else{r=0;break}}while(!1);return a=(r|0)==0&1,a|0}function on(A,t,r,o){A=A|0,t=t|0,r=r|0,o=o|0;var a=0,i=0,s=0,n=0;if(s=v,v=v+16|0,i=s,Rr(i,A,t,r),t=i,A=e[t>>2]|0,t=e[t+4>>2]|0,(A|0)==0&(t|0)==0)return v=s,0;a=0,r=0;do n=o+(a<<3)|0,e[n>>2]=A,e[n+4>>2]=t,a=X(a|0,r|0,1,0)|0,r=w()|0,Or(i),n=i,A=e[n>>2]|0,t=e[n+4>>2]|0;while(!((A|0)==0&(t|0)==0));return v=s,0}function Oo(A,t,r,o){return A=A|0,t=t|0,r=r|0,o=o|0,(o|0)<(r|0)?(r=t,o=A,we(r|0),o|0):(r=K(-1,-1,((o-r|0)*3|0)+3|0)|0,o=K(~r|0,~(w()|0)|0,(15-o|0)*3|0)|0,r=~(w()|0)&t,o=~o&A,we(r|0),o|0)}function Fo(A,t,r,o){A=A|0,t=t|0,r=r|0,o=o|0;var a=0;return a=U(A|0,t|0,52)|0,w()|0,a=a&15,(r|0)<16&(a|0)<=(r|0)?((a|0)<(r|0)&&(a=K(-1,-1,((r+-1-a|0)*3|0)+3|0)|0,a=K(~a|0,~(w()|0)|0,(15-r|0)*3|0)|0,t=~(w()|0)&t,A=~a&A),a=K(r|0,0,52)|0,r=t&-15728641|(w()|0),e[o>>2]=A|a,e[o+4>>2]=r,o=0,o|0):(o=4,o|0)}function sn(A,t,r,o){A=A|0,t=t|0,r=r|0,o=o|0;var a=0,i=0,s=0,n=0,l=0,f=0,d=0,m=0,c=0,g=0,b=0,S=0,B=0,E=0,C=0,T=0,P=0,z=0,G=0,R=0,$=0,ee=0,H=0,ne=0,V=0,J=0;if((r|0)==0&(o|0)==0)return J=0,J|0;if(a=A,i=e[a>>2]|0,a=e[a+4>>2]|0,!0&(a&15728640|0)==0){if(!((o|0)>0|(o|0)==0&r>>>0>0)||(J=t,e[J>>2]=i,e[J+4>>2]=a,(r|0)==1&(o|0)==0))return J=0,J|0;a=1,i=0;do ne=A+(a<<3)|0,V=e[ne+4>>2]|0,J=t+(a<<3)|0,e[J>>2]=e[ne>>2],e[J+4>>2]=V,a=X(a|0,i|0,1,0)|0,i=w()|0;while((i|0)<(o|0)|(i|0)==(o|0)&a>>>0<r>>>0);return a=0,a|0}if(H=r<<3,V=Ie(H)|0,!V)return J=13,J|0;if(MA(V|0,A|0,H|0)|0,ne=pA(r,8)|0,!ne)return te(V),J=13,J|0;e:for(;;){a=V,f=e[a>>2]|0,a=e[a+4>>2]|0,$=U(f|0,a|0,52)|0,w()|0,$=$&15,ee=$+-1|0,R=($|0)!=0,G=(o|0)>0|(o|0)==0&r>>>0>0;A:do if(R&G){if(C=K(ee|0,0,52)|0,T=w()|0,ee>>>0>15){if(!((f|0)==0&(a|0)==0)){J=16;break e}for(i=0,A=0;;){if(i=X(i|0,A|0,1,0)|0,A=w()|0,!((A|0)<(o|0)|(A|0)==(o|0)&i>>>0<r>>>0))break A;if(s=V+(i<<3)|0,z=e[s>>2]|0,s=e[s+4>>2]|0,!((z|0)==0&(s|0)==0)){a=s,J=16;break e}}}for(n=f,A=a,i=0,s=0;;){if(!((n|0)==0&(A|0)==0)){if(!(!0&(A&117440512|0)==0)){J=21;break e}if(d=U(n|0,A|0,52)|0,w()|0,d=d&15,(d|0)<(ee|0)){a=12,J=27;break e}if((d|0)!=(ee|0)&&(n=n|C,A=A&-15728641|T,d>>>0>=$>>>0)){l=ee;do z=K(7,0,(14-l|0)*3|0)|0,l=l+1|0,n=z|n,A=w()|0|A;while(l>>>0<d>>>0)}if(c=OA(n|0,A|0,r|0,o|0)|0,g=w()|0,l=ne+(c<<3)|0,d=l,m=e[d>>2]|0,d=e[d+4>>2]|0,!((m|0)==0&(d|0)==0)){B=0,E=0;do{if((B|0)>(o|0)|(B|0)==(o|0)&E>>>0>r>>>0){J=31;break e}if((m|0)==(n|0)&(d&-117440513|0)==(A|0)){b=U(m|0,d|0,56)|0,w()|0,b=b&7,S=b+1|0,z=U(m|0,d|0,45)|0,w()|0;t:do if(!(Ne(z&127)|0))d=7;else{if(m=U(m|0,d|0,52)|0,w()|0,m=m&15,!m){d=6;break}for(d=1;;){if(z=K(7,0,(15-d|0)*3|0)|0,!((z&n|0)==0&((w()|0)&A|0)==0)){d=7;break t}if(d>>>0<m>>>0)d=d+1|0;else{d=6;break}}}while(!1);if((b+2|0)>>>0>d>>>0){J=41;break e}z=K(S|0,0,56)|0,A=w()|0|A&-117440513,P=l,e[P>>2]=0,e[P+4>>2]=0,n=z|n}else c=X(c|0,g|0,1,0)|0,c=UA(c|0,w()|0,r|0,o|0)|0,g=w()|0;E=X(E|0,B|0,1,0)|0,B=w()|0,l=ne+(c<<3)|0,d=l,m=e[d>>2]|0,d=e[d+4>>2]|0}while(!((m|0)==0&(d|0)==0))}z=l,e[z>>2]=n,e[z+4>>2]=A}if(i=X(i|0,s|0,1,0)|0,s=w()|0,!((s|0)<(o|0)|(s|0)==(o|0)&i>>>0<r>>>0))break A;A=V+(i<<3)|0,n=e[A>>2]|0,A=e[A+4>>2]|0}}while(!1);if(z=X(r|0,o|0,5,0)|0,P=w()|0,P>>>0<0|(P|0)==0&z>>>0<11){J=85;break}if(z=GA(r|0,o|0,6,0)|0,w()|0,z=pA(z,8)|0,!z){J=48;break}do if(G){for(S=0,A=0,b=0,B=0;;){if(d=ne+(S<<3)|0,s=d,i=e[s>>2]|0,s=e[s+4>>2]|0,(i|0)==0&(s|0)==0)P=b;else{m=U(i|0,s|0,56)|0,w()|0,m=m&7,n=m+1|0,c=s&-117440513,P=U(i|0,s|0,45)|0,w()|0;A:do if(Ne(P&127)|0){if(g=U(i|0,s|0,52)|0,w()|0,g=g&15,g|0)for(l=1;;){if(P=K(7,0,(15-l|0)*3|0)|0,!((i&P|0)==0&(c&(w()|0)|0)==0))break A;if(l>>>0<g>>>0)l=l+1|0;else break}s=K(n|0,0,56)|0,i=s|i,s=w()|0|c,n=d,e[n>>2]=i,e[n+4>>2]=s,n=m+2|0}while(!1);(n|0)==7?(P=z+(A<<3)|0,e[P>>2]=i,e[P+4>>2]=s&-117440513,A=X(A|0,b|0,1,0)|0,P=w()|0):P=b}if(S=X(S|0,B|0,1,0)|0,B=w()|0,(B|0)<(o|0)|(B|0)==(o|0)&S>>>0<r>>>0)b=P;else break}if(G){if(E=ee>>>0>15,C=K(ee|0,0,52)|0,T=w()|0,!R){for(i=0,l=0,n=0,s=0;(f|0)==0&(a|0)==0||(ee=t+(i<<3)|0,e[ee>>2]=f,e[ee+4>>2]=a,i=X(i|0,l|0,1,0)|0,l=w()|0),n=X(n|0,s|0,1,0)|0,s=w()|0,!!((s|0)<(o|0)|(s|0)==(o|0)&n>>>0<r>>>0);)a=V+(n<<3)|0,f=e[a>>2]|0,a=e[a+4>>2]|0;a=P;break}for(i=0,l=0,s=0,n=0;;){do if(!((f|0)==0&(a|0)==0)){if(g=U(f|0,a|0,52)|0,w()|0,g=g&15,E|(g|0)<(ee|0)){J=80;break e}if((g|0)!=(ee|0)){if(d=f|C,m=a&-15728641|T,g>>>0>=$>>>0){c=ee;do R=K(7,0,(14-c|0)*3|0)|0,c=c+1|0,d=R|d,m=w()|0|m;while(c>>>0<g>>>0)}}else d=f,m=a;b=OA(d|0,m|0,r|0,o|0)|0,c=0,g=0,B=w()|0;do{if((c|0)>(o|0)|(c|0)==(o|0)&g>>>0>r>>>0){J=81;break e}if(R=ne+(b<<3)|0,S=e[R+4>>2]|0,(S&-117440513|0)==(m|0)&&(e[R>>2]|0)==(d|0)){J=65;break}R=X(b|0,B|0,1,0)|0,b=UA(R|0,w()|0,r|0,o|0)|0,B=w()|0,g=X(g|0,c|0,1,0)|0,c=w()|0,R=ne+(b<<3)|0}while(!((e[R>>2]|0)==(d|0)&&(e[R+4>>2]|0)==(m|0)));if((J|0)==65&&(J=0,!0&(S&117440512|0)==100663296))break;R=t+(i<<3)|0,e[R>>2]=f,e[R+4>>2]=a,i=X(i|0,l|0,1,0)|0,l=w()|0}while(!1);if(s=X(s|0,n|0,1,0)|0,n=w()|0,!((n|0)<(o|0)|(n|0)==(o|0)&s>>>0<r>>>0))break;a=V+(s<<3)|0,f=e[a>>2]|0,a=e[a+4>>2]|0}a=P}else i=0,a=P}else i=0,A=0,a=0;while(!1);if(jA(ne|0,0,H|0)|0,MA(V|0,z|0,A<<3|0)|0,te(z),(A|0)==0&(a|0)==0){J=89;break}else t=t+(i<<3)|0,o=a,r=A}if((J|0)==16)!0&(a&117440512|0)==0?(a=4,J=27):J=21;else if((J|0)==31)Be(27634,27225,620,27235);else{if((J|0)==41)return te(V),te(ne),J=10,J|0;if((J|0)==48)return te(V),te(ne),J=13,J|0;(J|0)==80?Be(27634,27225,711,27235):(J|0)==81?Be(27634,27225,723,27235):(J|0)==85&&(MA(t|0,V|0,r<<3|0)|0,J=89)}return(J|0)==21?(te(V),te(ne),J=5,J|0):(J|0)==27?(te(V),te(ne),J=a,J|0):(J|0)==89?(te(V),te(ne),J=0,J|0):0}function nn(A,t,r,o,a,i,s){A=A|0,t=t|0,r=r|0,o=o|0,a=a|0,i=i|0,s=s|0;var n=0,l=0,f=0,d=0,m=0,c=0,g=0,b=0,S=0;if(S=v,v=v+16|0,b=S,!((r|0)>0|(r|0)==0&t>>>0>0))return b=0,v=S,b|0;if((s|0)>=16)return b=12,v=S,b|0;c=0,g=0,m=0,n=0;e:for(;;){if(f=A+(c<<3)|0,l=e[f>>2]|0,f=e[f+4>>2]|0,d=U(l|0,f|0,52)|0,w()|0,(d&15|0)>(s|0)){n=12,l=11;break}if(Rr(b,l,f,s),d=b,f=e[d>>2]|0,d=e[d+4>>2]|0,(f|0)==0&(d|0)==0)l=m;else{l=m;do{if(!((n|0)<(i|0)|(n|0)==(i|0)&l>>>0<a>>>0)){l=10;break e}m=o+(l<<3)|0,e[m>>2]=f,e[m+4>>2]=d,l=X(l|0,n|0,1,0)|0,n=w()|0,Or(b),m=b,f=e[m>>2]|0,d=e[m+4>>2]|0}while(!((f|0)==0&(d|0)==0))}if(c=X(c|0,g|0,1,0)|0,g=w()|0,(g|0)<(r|0)|(g|0)==(r|0)&c>>>0<t>>>0)m=l;else{n=0,l=11;break}}return(l|0)==10?(b=14,v=S,b|0):(l|0)==11?(v=S,n|0):0}function ln(A,t,r,o,a){A=A|0,t=t|0,r=r|0,o=o|0,a=a|0;var i=0,s=0,n=0,l=0,f=0,d=0,m=0,c=0;c=v,v=v+16|0,m=c;e:do if((r|0)>0|(r|0)==0&t>>>0>0){for(f=0,s=0,i=0,d=0;;){if(l=A+(f<<3)|0,n=e[l>>2]|0,l=e[l+4>>2]|0,!((n|0)==0&(l|0)==0)&&(l=(St(n,l,o,m)|0)==0,n=m,s=X(e[n>>2]|0,e[n+4>>2]|0,s|0,i|0)|0,i=w()|0,!l)){i=12;break}if(f=X(f|0,d|0,1,0)|0,d=w()|0,!((d|0)<(r|0)|(d|0)==(r|0)&f>>>0<t>>>0))break e}return v=c,i|0}else s=0,i=0;while(!1);return e[a>>2]=s,e[a+4>>2]=i,a=0,v=c,a|0}function fn(A,t){return A=A|0,t=t|0,t=U(A|0,t|0,52)|0,w()|0,t&1|0}function hA(A,t){A=A|0,t=t|0;var r=0,o=0,a=0;if(a=U(A|0,t|0,52)|0,w()|0,a=a&15,!a)return a=0,a|0;for(o=1;;){if(r=U(A|0,t|0,(15-o|0)*3|0)|0,w()|0,r=r&7,r|0){o=5;break}if(o>>>0<a>>>0)o=o+1|0;else{r=0,o=5;break}}return(o|0)==5?r|0:0}function _r(A,t){A=A|0,t=t|0;var r=0,o=0,a=0,i=0,s=0,n=0,l=0,f=0,d=0;if(d=U(A|0,t|0,52)|0,w()|0,d=d&15,!d)return f=t,d=A,we(f|0),d|0;for(f=1,r=0;;){switch(o=(15-f|0)*3|0,n=K(7,0,o|0)|0,l=w()|0,i=A&~n,s=t&~l,A=U(A|0,t|0,o|0)|0,w()|0,A&7){case 1:{A=5;break}case 5:{A=4;break}case 4:{A=6;break}case 6:{A=2;break}case 2:{A=3;break}case 3:{A=1;break}default:A=A&7}o=K(A|0,0,o|0)|0,a=w()|0,A=o|i,t=a|s;e:do if(!r)if((o&n|0)==0&(a&l|0)==0)r=0;else if(s=U(A|0,t|0,52)|0,w()|0,s=s&15,!s)r=1;else{r=1;A:for(;;){switch(l=U(A|0,t|0,(15-r|0)*3|0)|0,w()|0,l&7){case 1:break A;case 0:break;default:{r=1;break e}}if(r>>>0<s>>>0)r=r+1|0;else{r=1;break e}}for(i=1;;){switch(a=(15-i|0)*3|0,r=U(A|0,t|0,a|0)|0,w()|0,o=K(7,0,a|0)|0,o=A&~o,t=t&~(w()|0),r&7){case 1:{A=5;break}case 5:{A=4;break}case 4:{A=6;break}case 6:{A=2;break}case 2:{A=3;break}case 3:{A=1;break}default:A=r&7}if(A=K(A|0,0,a|0)|0,A=A|o,t=w()|0|t,i>>>0<s>>>0)i=i+1|0;else{r=1;break e}}}while(!1);if(f>>>0<d>>>0)f=f+1|0;else break}return we(t|0),A|0}function At(A,t){A=A|0,t=t|0;var r=0,o=0,a=0,i=0,s=0;if(s=U(A|0,t|0,52)|0,w()|0,s=s&15,!s)return i=t,s=A,we(i|0),s|0;for(i=1;;){switch(a=(15-i|0)*3|0,r=U(A|0,t|0,a|0)|0,w()|0,o=K(7,0,a|0)|0,o=A&~o,t=t&~(w()|0),r&7){case 1:{A=5;break}case 5:{A=4;break}case 4:{A=6;break}case 6:{A=2;break}case 2:{A=3;break}case 3:{A=1;break}default:A=r&7}if(A=K(A|0,0,a|0)|0,A=A|o,t=w()|0|t,i>>>0<s>>>0)i=i+1|0;else break}return we(t|0),A|0}function un(A,t){A=A|0,t=t|0;var r=0,o=0,a=0,i=0,s=0,n=0,l=0,f=0,d=0;if(d=U(A|0,t|0,52)|0,w()|0,d=d&15,!d)return f=t,d=A,we(f|0),d|0;for(f=1,r=0;;){switch(o=(15-f|0)*3|0,n=K(7,0,o|0)|0,l=w()|0,i=A&~n,s=t&~l,A=U(A|0,t|0,o|0)|0,w()|0,A&7){case 1:{A=3;break}case 3:{A=2;break}case 2:{A=6;break}case 6:{A=4;break}case 4:{A=5;break}case 5:{A=1;break}default:A=A&7}o=K(A|0,0,o|0)|0,a=w()|0,A=o|i,t=a|s;e:do if(!r)if((o&n|0)==0&(a&l|0)==0)r=0;else if(s=U(A|0,t|0,52)|0,w()|0,s=s&15,!s)r=1;else{r=1;A:for(;;){switch(l=U(A|0,t|0,(15-r|0)*3|0)|0,w()|0,l&7){case 1:break A;case 0:break;default:{r=1;break e}}if(r>>>0<s>>>0)r=r+1|0;else{r=1;break e}}for(i=1;;){switch(r=(15-i|0)*3|0,o=K(7,0,r|0)|0,o=A&~o,a=t&~(w()|0),A=U(A|0,t|0,r|0)|0,w()|0,A&7){case 1:{A=3;break}case 3:{A=2;break}case 2:{A=6;break}case 6:{A=4;break}case 4:{A=5;break}case 5:{A=1;break}default:A=A&7}if(A=K(A|0,0,r|0)|0,A=A|o,t=w()|0|a,i>>>0<s>>>0)i=i+1|0;else{r=1;break e}}}while(!1);if(f>>>0<d>>>0)f=f+1|0;else break}return we(t|0),A|0}function Er(A,t){A=A|0,t=t|0;var r=0,o=0,a=0,i=0,s=0;if(s=U(A|0,t|0,52)|0,w()|0,s=s&15,!s)return i=t,s=A,we(i|0),s|0;for(i=1;;){switch(o=(15-i|0)*3|0,r=K(7,0,o|0)|0,r=A&~r,a=t&~(w()|0),A=U(A|0,t|0,o|0)|0,w()|0,A&7){case 1:{A=3;break}case 3:{A=2;break}case 2:{A=6;break}case 6:{A=4;break}case 4:{A=5;break}case 5:{A=1;break}default:A=A&7}if(A=K(A|0,0,o|0)|0,A=A|r,t=w()|0|a,i>>>0<s>>>0)i=i+1|0;else break}return we(t|0),A|0}function pn(A,t){A=A|0,t=t|0;var r=0,o=0,a=0,i=0,s=0,n=0,l=0,f=0,d=0,m=0,c=0,g=0,b=0,S=0,B=0,E=0,C=0,T=0,P=0,z=0,G=0,R=0;if(P=v,v=v+16|0,T=P,K(t|0,0,52)|0,r=w()|0|134225919,!t)return(e[A+4>>2]|0)>2||(e[A+8>>2]|0)>2||(e[A+12>>2]|0)>2?(C=0,T=0,we(C|0),v=P,T|0):(K(So(A)|0,0,45)|0,C=w()|0|r,T=-1,we(C|0),v=P,T|0);e[T>>2]=e[A>>2],e[T+4>>2]=e[A+4>>2],e[T+8>>2]=e[A+8>>2],e[T+12>>2]=e[A+12>>2],C=T+4|0;e:do if((t|0)>0)for(S=T+8|0,B=T+12|0,b=t,m=e[S>>2]|0,c=e[B>>2]|0,t=-1,d=e[T+4>>2]|0;;){g=b,b=b+-1|0,A=d-c|0,o=m-c|0,g&1?(i=_A(+((A*3|0)-o|0)*.14285714285714285)|0,e[C>>2]=i,A=_A(+((o<<1)+A|0)*.14285714285714285)|0,e[S>>2]=A,e[B>>2]=0,o=A-i|0,a=0-i|0,(i|0)<0?(e[S>>2]=o,e[B>>2]=a,e[C>>2]=0,A=o,s=0):(s=i,a=0),i=s-A|0,o=a-A|0,(A|0)<0?(e[C>>2]=i,e[B>>2]=o,e[S>>2]=0,s=i,i=0):(o=a,i=A),A=s-o|0,a=i-o|0,(o|0)<0?(e[C>>2]=A,e[S>>2]=a,e[B>>2]=0,i=0):(a=i,A=s,i=o),o=(a|0)<(A|0)?a:A,o=(i|0)<(o|0)?i:o,(o|0)>0&&(i=i-o|0,a=a-o|0,A=A-o|0,e[C>>2]=A,e[S>>2]=a,e[B>>2]=i),G=a+(A*3|0)|0,z=(G|0)<0,f=i+(a*3|0)-(z?G:0)|0,l=(f|0)<0,o=(i*3|0)+A-(z?G:0)-(l?f:0)|0,n=(o|0)<0,R=n?0:o,s=(l?0:f)-(n?o:0)|0,o=(z?0:G)-(l?f:0)-(n?o:0)|0,n=(s|0)<(o|0)?s:o,n=(R|0)<(n|0)?R:n,f=(n|0)>0,l=f?n:0,s=s-(f?n:0)|0,n=R-(f?n:0)|0,f=i):(n=_A(+((A<<1)+o|0)*.14285714285714285)|0,e[C>>2]=n,a=_A(+((o*3|0)-A|0)*.14285714285714285)|0,e[S>>2]=a,e[B>>2]=0,o=a-n|0,A=0-n|0,(n|0)<0?(e[S>>2]=o,e[B>>2]=A,e[C>>2]=0,a=o,n=0):A=0,s=n-a|0,o=A-a|0,(a|0)<0?(e[C>>2]=s,e[B>>2]=o,e[S>>2]=0,i=o,a=0):(i=A,s=n),A=s-i|0,o=a-i|0,(i|0)<0?(e[C>>2]=A,e[S>>2]=o,e[B>>2]=0,a=o,i=0):A=s,o=(a|0)<(A|0)?a:A,o=(i|0)<(o|0)?i:o,(o|0)>0&&(i=i-o|0,a=a-o|0,A=A-o|0,e[C>>2]=A,e[S>>2]=a,e[B>>2]=i),G=i+(A*3|0)|0,R=(G|0)<0,f=(a*3|0)+A-(R?G:0)|0,l=(f|0)<0,o=(i*3|0)+a-(R?G:0)-(l?f:0)|0,n=(o|0)<0,z=n?0:o,s=(l?0:f)-(n?o:0)|0,o=(R?0:G)-(l?f:0)-(n?o:0)|0,n=(s|0)<(o|0)?s:o,n=(z|0)<(n|0)?z:n,f=(n|0)>0,l=f?n:0,s=s-(f?n:0)|0,n=z-(f?n:0)|0,f=i),o=d+(l-o)|0,i=(o|0)<0,l=m-s-(i?o:0)|0,s=(l|0)<0,c=c-n+(i?0-o|0:0)+(s?0-l|0:0)|0,d=(c|0)<0,n=d?0:c,R=(s?0:l)-(d?c:0)|0,c=(i?0:o)-(s?l:0)-(d?c:0)|0,d=(R|0)<(c|0)?R:c,d=(n|0)<(d|0)?n:d,l=(d|0)>0,c=c-(l?d:0)|0,s=(15-g|0)*3|0,o=K(7,0,s|0)|0,o=t&~o,i=r&~(w()|0),m=(c|0)<0,G=m?c:0,R=R-(l?d:0)-G|0,z=(R|0)<0,G=(z?0-R|0:0)+(n-(l?d:0)-G)|0,r=(G|0)<0,t=r?0:G,G=r?G:0,r=(z?0:R)-G|0,G=(m?0:c)-(z?R:0)-G|0,R=(r|0)<(G|0)?r:G,R=(t|0)<(R|0)?t:R,R=(R|0)>0?R:0,t=t-R|0,r=r-R|0;A:do switch(G-R|0){case 0:switch(r|0){case 0:{t=(t|0)==0?0:(t|0)==1?1:7;break A}case 1:{t=(t|0)==0?2:(t|0)==1?3:7;break A}default:{E=36;break A}}case 1:switch(r|0){case 0:{t=(t|0)==0?4:(t|0)==1?5:7;break A}case 1:if(t){E=36;break A}else{t=6;break A}default:{E=36;break A}}default:E=36}while(!1);if((E|0)==36&&(E=0,t=7),t=K(t|0,0,s|0)|0,t=t|o,r=w()|0|i,(g|0)<=1)break e;m=a,c=f,d=A}else t=-1,A=e[C>>2]|0;while(!1);e:do if((A|0)<=2&&(e[T+8>>2]|0)<=2&&(e[T+12>>2]|0)<=2){if(o=So(T)|0,A=K(o|0,0,45)|0,t=A|t,A=w()|0|r&-1040385,l=Ls(T)|0,!(Ne(o)|0)){if((l|0)<=0)break;for(n=0;;){s=U(t|0,A|0,52)|0,w()|0,s=s&15;A:do if(s)for(i=1;;){switch(a=(15-i|0)*3|0,r=U(t|0,A|0,a|0)|0,w()|0,o=K(7,0,a|0)|0,t=t&~o,o=A&~(w()|0),r&7){case 1:{A=5;break}case 5:{A=4;break}case 4:{A=6;break}case 6:{A=2;break}case 2:{A=3;break}case 3:{A=1;break}default:A=r&7}if(A=K(A|0,0,a|0)|0,t=A|t,A=w()|0|o,i>>>0<s>>>0)i=i+1|0;else break A}while(!1);if(n=n+1|0,(n|0)==(l|0))break e}}s=U(t|0,A|0,52)|0,w()|0,s=s&15;A:do if(s){r=1;t:for(;;){switch(R=U(t|0,A|0,(15-r|0)*3|0)|0,w()|0,R&7){case 1:break t;case 0:break;default:break A}if(r>>>0<s>>>0)r=r+1|0;else break A}if(Mo(o,e[T>>2]|0)|0)for(i=1;;){switch(r=(15-i|0)*3|0,o=K(7,0,r|0)|0,o=t&~o,a=A&~(w()|0),A=U(t|0,A|0,r|0)|0,w()|0,A&7){case 1:{A=3;break}case 3:{A=2;break}case 2:{A=6;break}case 6:{A=4;break}case 4:{A=5;break}case 5:{A=1;break}default:A=A&7}if(t=K(A|0,0,r|0)|0,t=t|o,A=w()|0|a,i>>>0<s>>>0)i=i+1|0;else break A}else for(i=1;;){switch(a=(15-i|0)*3|0,r=U(t|0,A|0,a|0)|0,w()|0,o=K(7,0,a|0)|0,t=t&~o,o=A&~(w()|0),r&7){case 1:{A=5;break}case 5:{A=4;break}case 4:{A=6;break}case 6:{A=2;break}case 2:{A=3;break}case 3:{A=1;break}default:A=r&7}if(A=K(A|0,0,a|0)|0,t=A|t,A=w()|0|o,i>>>0<s>>>0)i=i+1|0;else break A}}while(!1);if((l|0)>0){r=0;do t=_r(t,A)|0,A=w()|0,r=r+1|0;while((r|0)!=(l|0))}}else t=0,A=0;while(!1);return G=A,R=t,we(G|0),v=P,R|0}function kA(A){return A=A|0,(A|0)%2|0|0}function $r(A,t,r){A=A|0,t=t|0,r=r|0;var o=0,a=0,i=0,s=0,n=0,l=0,f=0,d=0,m=0;if(d=v,v=v+64|0,n=d+24|0,l=d+48|0,f=d,t>>>0>15)return f=4,v=d,f|0;if(i=+k[A>>3],k[ze>>3]=i,(e[ze+4>>2]&2146435072|0)==2146435072||(o=+k[A+8>>3],k[ze>>3]=o,(e[ze+4>>2]&2146435072|0)==2146435072))return f=3,v=d,f|0;a=+Me(+i),m=a*+Me(+o),a=a*+Oe(+o),o=+Oe(+i),k[f>>3]=m,k[f+8>>3]=a,k[f+16>>3]=o,k[ze>>3]=m;do if((e[ze+4>>2]&2146435072|0)!=2146435072&&(k[ze>>3]=o,A=e[ze+4>>2]|0,k[ze>>3]=a,!((e[ze+4>>2]&2146435072|0)==2146435072|!0&(A&2146435072|0)==2146435072)))if(e[n>>2]=e[f>>2],e[n+4>>2]=e[f+4>>2],e[n+8>>2]=e[f+8>>2],e[n+12>>2]=e[f+12>>2],e[n+16>>2]=e[f+16>>2],e[n+20>>2]=e[f+20>>2],Xs(n,t,l),l=pn(l,t)|0,f=w()|0,e[r>>2]=l,e[r+4>>2]=f,(l|0)==0&(f|0)==0)Be(27634,27225,1073,27248);else{s=0;break}else s=2;while(!1);return f=s,v=d,f|0}function Lr(A,t,r){A=A|0,t=t|0,r=r|0;var o=0,a=0,i=0,s=0,n=0,l=0,f=0,d=0,m=0,c=0,g=0,b=0;if(g=r+4|0,b=U(A|0,t|0,52)|0,w()|0,b=b&15,c=U(A|0,t|0,45)|0,w()|0,o=(b|0)==0,Ne(c&127)|0){if(o)return b=1,b|0;o=1}else{if(o)return b=0,b|0;(e[g>>2]|0)==0&&(e[r+8>>2]|0)==0?o=(e[r+12>>2]|0)!=0&1:o=1}for(c=r+8|0,m=r+12|0,d=1,r=e[g>>2]|0,s=e[c>>2]|0,i=e[m>>2]|0;a=r*3|0,n=s*3|0,f=i*3|0,d&1?(l=s+a|0,e[g>>2]=l,i=i+n|0,e[c>>2]=i,a=f+r|0,e[m>>2]=a,r=i-l|0,s=a-l|0,(l|0)<0?(e[c>>2]=r,e[m>>2]=s,e[g>>2]=0,n=0,a=s):(r=i,n=l),s=n-r|0,i=a-r|0,(r|0)<0?(e[g>>2]=s,e[m>>2]=i,e[c>>2]=0,n=s,a=0):(i=a,a=r),r=n-i|0,s=a-i|0,(i|0)<0?(e[g>>2]=r,e[c>>2]=s,e[m>>2]=0,i=0):(s=a,r=n),a=(s|0)<(r|0)?s:r,a=(i|0)<(a|0)?i:a,(a|0)>0&&(i=i-a|0,s=s-a|0,r=r-a|0,e[g>>2]=r,e[c>>2]=s,e[m>>2]=i)):(l=n+r|0,n=i+a|0,e[g>>2]=n,e[c>>2]=l,a=f+s|0,e[m>>2]=a,r=l-n|0,i=a-n|0,(n|0)<0?(e[c>>2]=r,e[m>>2]=i,e[g>>2]=0,n=0,a=i):r=l,s=n-r|0,i=a-r|0,(r|0)<0?(e[g>>2]=s,e[m>>2]=i,e[c>>2]=0,n=s,a=0):(i=a,a=r),r=n-i|0,s=a-i|0,(i|0)<0?(e[g>>2]=r,e[c>>2]=s,e[m>>2]=0,i=0):(s=a,r=n),a=(s|0)<(r|0)?s:r,a=(i|0)<(a|0)?i:a,(a|0)>0&&(i=i-a|0,s=s-a|0,r=r-a|0,e[g>>2]=r,e[c>>2]=s,e[m>>2]=i)),a=U(A|0,t|0,(15-d|0)*3|0)|0,w()|0,a=a&7,(a+-1|0)>>>0<6&&(l=e[22032+(a*12|0)+4>>2]|0,f=e[22032+(a*12|0)+8>>2]|0,n=(e[22032+(a*12|0)>>2]|0)+r|0,e[g>>2]=n,s=l+s|0,e[c>>2]=s,r=f+i|0,e[m>>2]=r,i=s-n|0,a=r-n|0,(n|0)<0&&(e[c>>2]=i,e[m>>2]=a,e[g>>2]=0,n=0,r=a,s=i),a=n-s|0,i=r-s|0,(s|0)<0?(e[g>>2]=a,e[m>>2]=i,e[c>>2]=0,n=a,s=0):i=r,r=n-i|0,a=s-i|0,(i|0)<0?(e[g>>2]=r,e[c>>2]=a,e[m>>2]=0,s=a,i=0):r=n,a=(s|0)<(r|0)?s:r,a=(i|0)<(a|0)?i:a,(a|0)>0&&(i=i-a|0,s=s-a|0,r=r-a|0,e[g>>2]=r,e[c>>2]=s,e[m>>2]=i)),d>>>0<b>>>0;)d=d+1|0;return o|0}function ut(A,t,r){A=A|0,t=t|0,r=r|0;var o=0,a=0,i=0,s=0,n=0,l=0,f=0,d=0,m=0,c=0,g=0,b=0;if(b=v,v=v+16|0,m=b,c=U(A|0,t|0,45)|0,w()|0,c=c&127,c>>>0>121)return e[r>>2]=0,e[r+4>>2]=0,e[r+8>>2]=0,e[r+12>>2]=0,g=5,v=b,g|0;e:do if((Ne(c)|0)!=0&&(n=U(A|0,t|0,52)|0,w()|0,n=n&15,(n|0)!=0)){o=1;A:for(;;){switch(g=U(A|0,t|0,(15-o|0)*3|0)|0,w()|0,g&7){case 5:break A;case 0:break;default:{f=t;break e}}if(o>>>0<n>>>0)o=o+1|0;else{f=t;break e}}for(s=1,o=t;;){switch(t=(15-s|0)*3|0,a=K(7,0,t|0)|0,a=A&~a,i=o&~(w()|0),o=U(A|0,o|0,t|0)|0,w()|0,o&7){case 1:{o=3;break}case 3:{o=2;break}case 2:{o=6;break}case 6:{o=4;break}case 4:{o=5;break}case 5:{o=1;break}default:o=o&7}if(A=K(o|0,0,t|0)|0,A=A|a,o=w()|0|i,s>>>0<n>>>0)s=s+1|0;else{f=o;break e}}}else f=t;while(!1);if(g=7696+(c*28|0)|0,e[r>>2]=e[g>>2],e[r+4>>2]=e[g+4>>2],e[r+8>>2]=e[g+8>>2],e[r+12>>2]=e[g+12>>2],!(Lr(A,f,r)|0))return g=0,v=b,g|0;if(g=r+4|0,e[m>>2]=e[g>>2],e[m+4>>2]=e[g+4>>2],e[m+8>>2]=e[g+8>>2],l=U(A|0,f|0,52)|0,w()|0,d=l&15,l&1?(i=e[g>>2]|0,n=r+8|0,a=e[n>>2]|0,l=r+12|0,t=e[l>>2]|0,o=(a*3|0)+i|0,i=t+(i*3|0)|0,e[g>>2]=i,e[n>>2]=o,a=(t*3|0)+a|0,e[l>>2]=a,t=o-i|0,s=a-i|0,(i|0)<0&&(e[n>>2]=t,e[l>>2]=s,e[g>>2]=0,o=t,i=0,a=s),s=i-o|0,t=a-o|0,(o|0)<0?(e[g>>2]=s,e[l>>2]=t,e[n>>2]=0,o=0):(t=a,s=i),i=s-t|0,a=o-t|0,(t|0)<0?(e[g>>2]=i,e[n>>2]=a,e[l>>2]=0,t=0):(a=o,i=s),o=(a|0)<(i|0)?a:i,o=(t|0)<(o|0)?t:o,(o|0)>0&&(e[g>>2]=i-o,e[n>>2]=a-o,e[l>>2]=t-o),a=d+1|0):a=d,!(Ne(c)|0))o=0;else{e:do if(!d)o=0;else for(t=1;;){if(o=U(A|0,f|0,(15-t|0)*3|0)|0,w()|0,o=o&7,o|0)break e;if(t>>>0<d>>>0)t=t+1|0;else{o=0;break}}while(!1);o=(o|0)==4&1}if(!(ft(r,a,o,0)|0))(a|0)!=(d|0)&&(e[g>>2]=e[m>>2],e[g+4>>2]=e[m+4>>2],e[g+8>>2]=e[m+8>>2]);else{if(Ne(c)|0)do;while((ft(r,a,0,0)|0)!=0);(a|0)!=(d|0)&&(n=r+12|0,A=e[n>>2]|0,o=(e[g>>2]|0)-A|0,s=r+8|0,A=(e[s>>2]|0)-A|0,t=_A(+((o<<1)+A|0)*.14285714285714285)|0,e[g>>2]=t,o=_A(+((A*3|0)-o|0)*.14285714285714285)|0,e[s>>2]=o,e[n>>2]=0,A=o-t|0,a=0-t|0,(t|0)<0?(e[s>>2]=A,e[n>>2]=a,e[g>>2]=0,o=A,t=0):a=0,i=t-o|0,A=a-o|0,(o|0)<0?(e[g>>2]=i,e[n>>2]=A,e[s>>2]=0,t=i,o=0):A=a,i=t-A|0,a=o-A|0,(A|0)<0?(e[g>>2]=i,e[s>>2]=a,e[n>>2]=0,t=i,A=0):a=o,o=(a|0)<(t|0)?a:t,o=(A|0)<(o|0)?A:o,(o|0)>0&&(e[g>>2]=t-o,e[s>>2]=a-o,e[n>>2]=A-o))}return g=0,v=b,g|0}function pt(A,t,r){A=A|0,t=t|0,r=r|0;var o=0,a=0,i=0,s=0,n=0,l=0;return s=v,v=v+48|0,o=s+24|0,a=s,i=ut(A,t,o)|0,i?(v=s,i|0):(i=U(A|0,t|0,52)|0,w()|0,en(o,i&15,a),l=+yt(+ +k[a+16>>3]),n=+uA(+ +k[a+8>>3],+ +k[a>>3]),k[r>>3]=l,k[r+8>>3]=n,i=0,v=s,i|0)}function tt(A,t,r){A=A|0,t=t|0,r=r|0;var o=0,a=0,i=0,s=0,n=0;if(s=v,v=v+16|0,i=s,o=ut(A,t,i)|0,o|0)return i=o,v=s,i|0;o=U(A|0,t|0,45)|0,w()|0,o=(Ne(o&127)|0)==0,a=U(A|0,t|0,52)|0,w()|0,a=a&15;e:do if(!o){if(a|0)for(o=1;;){if(n=K(7,0,(15-o|0)*3|0)|0,!((n&A|0)==0&((w()|0)&t|0)==0))break e;if(o>>>0<a>>>0)o=o+1|0;else break}return Sr(i,a,0,5,r),n=0,v=s,n|0}while(!1);return Mr(i,a,0,6,r),n=0,v=s,n|0}function dn(A,t,r){A=A|0,t=t|0,r=r|0;var o=0,a=0,i=0;if(a=U(A|0,t|0,45)|0,w()|0,!(Ne(a&127)|0))return a=2,e[r>>2]=a,0;if(a=U(A|0,t|0,52)|0,w()|0,a=a&15,!a)return a=5,e[r>>2]=a,0;for(o=1;;){if(i=K(7,0,(15-o|0)*3|0)|0,!((i&A|0)==0&((w()|0)&t|0)==0)){o=2,A=6;break}if(o>>>0<a>>>0)o=o+1|0;else{o=5,A=6;break}}return(A|0)==6&&(e[r>>2]=o),0}function Qo(A,t,r){A=A|0,t=t|0,r=r|0;var o=0,a=0,i=0,s=0,n=0,l=0,f=0,d=0,m=0;m=v,v=v+128|0,f=m+112|0,i=m+96|0,d=m,a=U(A|0,t|0,52)|0,w()|0,n=a&15,e[f>>2]=n,s=U(A|0,t|0,45)|0,w()|0,s=s&127;e:do if(Ne(s)|0){if(n|0)for(o=1;;){if(l=K(7,0,(15-o|0)*3|0)|0,!((l&A|0)==0&((w()|0)&t|0)==0)){a=0;break e}if(o>>>0<n>>>0)o=o+1|0;else break}if(a&1)a=1;else return l=K(n+1|0,0,52)|0,d=w()|0|t&-15728641,f=K(7,0,(14-n|0)*3|0)|0,d=Qo((l|A)&~f,d&~(w()|0),r)|0,v=m,d|0}else a=0;while(!1);if(o=ut(A,t,i)|0,!o){a?(Lo(i,f,d),l=5):(To(i,f,d),l=6);e:do if(Ne(s)|0)if(!n)A=5;else for(o=1;;){if(s=K(7,0,(15-o|0)*3|0)|0,!((s&A|0)==0&((w()|0)&t|0)==0)){A=2;break e}if(o>>>0<n>>>0)o=o+1|0;else{A=5;break}}else A=2;while(!1);jA(r|0,-1,A<<2|0)|0;e:do if(a)for(i=0;;){if(s=d+(i<<4)|0,An(s,e[f>>2]|0)|0,s=e[s>>2]|0,n=e[r>>2]|0,(n|0)==-1|(n|0)==(s|0))o=r;else{a=0;do{if(a=a+1|0,a>>>0>=A>>>0){o=1;break e}o=r+(a<<2)|0,n=e[o>>2]|0}while(!((n|0)==-1|(n|0)==(s|0)))}if(e[o>>2]=s,i=i+1|0,i>>>0>=l>>>0){o=0;break}}else for(i=0;;){if(s=d+(i<<4)|0,ft(s,e[f>>2]|0,0,1)|0,s=e[s>>2]|0,n=e[r>>2]|0,(n|0)==-1|(n|0)==(s|0))o=r;else{a=0;do{if(a=a+1|0,a>>>0>=A>>>0){o=1;break e}o=r+(a<<2)|0,n=e[o>>2]|0}while(!((n|0)==-1|(n|0)==(s|0)))}if(e[o>>2]=s,i=i+1|0,i>>>0>=l>>>0){o=0;break}}while(!1)}return d=o,v=m,d|0}function mn(){return 12}function Tr(A,t){A=A|0,t=t|0;var r=0,o=0,a=0,i=0,s=0,n=0,l=0;if(A>>>0>15)return n=4,n|0;if(K(A|0,0,52)|0,n=w()|0|134225919,!A){r=0,o=0;do Ne(o)|0&&(K(o|0,0,45)|0,s=n|(w()|0),A=t+(r<<3)|0,e[A>>2]=-1,e[A+4>>2]=s,r=r+1|0),o=o+1|0;while((o|0)!=122);return r=0,r|0}r=0,s=0;do{if(Ne(s)|0){for(K(s|0,0,45)|0,o=1,a=-1,i=n|(w()|0);l=K(7,0,(15-o|0)*3|0)|0,a=a&~l,i=i&~(w()|0),(o|0)!=(A|0);)o=o+1|0;l=t+(r<<3)|0,e[l>>2]=a,e[l+4>>2]=i,r=r+1|0}s=s+1|0}while((s|0)!=122);return r=0,r|0}function cn(A,t,r,o){A=A|0,t=t|0,r=r|0,o=o|0;var a=0,i=0,s=0,n=0,l=0,f=0,d=0,m=0,c=0,g=0,b=0,S=0,B=0,E=0,C=0;if(C=v,v=v+16|0,B=C,E=U(A|0,t|0,52)|0,w()|0,E=E&15,r>>>0>15)return E=4,v=C,E|0;if((E|0)<(r|0))return E=12,v=C,E|0;if((E|0)!=(r|0))if(i=K(r|0,0,52)|0,i=i|A,n=w()|0|t&-15728641,(E|0)>(r|0)){l=r;do S=K(7,0,(14-l|0)*3|0)|0,l=l+1|0,i=S|i,n=w()|0|n;while((l|0)<(E|0));S=i}else S=i;else S=A,n=t;b=U(S|0,n|0,45)|0,w()|0;e:do if(Ne(b&127)|0){if(l=U(S|0,n|0,52)|0,w()|0,l=l&15,l|0)for(i=1;;){if(b=K(7,0,(15-i|0)*3|0)|0,!((b&S|0)==0&((w()|0)&n|0)==0)){f=33;break e}if(i>>>0<l>>>0)i=i+1|0;else break}if(b=o,e[b>>2]=0,e[b+4>>2]=0,(E|0)>(r|0)){for(b=t&-15728641,g=E;;){if(c=g,g=g+-1|0,g>>>0>15|(E|0)<(g|0)){f=19;break}if((E|0)!=(g|0))if(i=K(g|0,0,52)|0,i=i|A,l=w()|0|b,(E|0)<(c|0))m=i;else{f=g;do m=K(7,0,(14-f|0)*3|0)|0,f=f+1|0,i=m|i,l=w()|0|l;while((f|0)<(E|0));m=i}else m=A,l=t;if(d=U(m|0,l|0,45)|0,w()|0,!(Ne(d&127)|0))i=0;else{d=U(m|0,l|0,52)|0,w()|0,d=d&15;A:do if(!d)i=0;else for(f=1;;){if(i=U(m|0,l|0,(15-f|0)*3|0)|0,w()|0,i=i&7,i|0)break A;if(f>>>0<d>>>0)f=f+1|0;else{i=0;break}}while(!1);i=(i|0)==0&1}if(l=U(A|0,t|0,(15-c|0)*3|0)|0,w()|0,l=l&7,(l|0)==7){a=5,f=42;break}if(i=(i|0)!=0,(l|0)==1&i){a=5,f=42;break}if(m=l+(((l|0)!=0&i)<<31>>31)|0,m|0&&(f=E-c|0,f=HA(7,0,f,((f|0)<0)<<31>>31)|0,d=w()|0,i?(i=He(f|0,d|0,5,0)|0,i=X(i|0,w()|0,-5,-1)|0,i=GA(i|0,w()|0,6,0)|0,i=X(i|0,w()|0,1,0)|0,l=w()|0):(i=f,l=d),c=m+-1|0,c=He(f|0,d|0,c|0,((c|0)<0)<<31>>31|0)|0,c=X(i|0,l|0,c|0,w()|0)|0,m=w()|0,d=o,d=X(c|0,m|0,e[d>>2]|0,e[d+4>>2]|0)|0,m=w()|0,c=o,e[c>>2]=d,e[c+4>>2]=m),(g|0)<=(r|0)){f=37;break}}if((f|0)==19)Be(27634,27225,1407,27259);else if((f|0)==37){s=o,a=e[s+4>>2]|0,s=e[s>>2]|0;break}else if((f|0)==42)return v=C,a|0}else a=0,s=0}else f=33;while(!1);e:do if((f|0)==33)if(b=o,e[b>>2]=0,e[b+4>>2]=0,(E|0)>(r|0)){for(i=E;;){if(a=U(A|0,t|0,(15-i|0)*3|0)|0,w()|0,a=a&7,(a|0)==7){a=5;break}if(s=E-i|0,s=HA(7,0,s,((s|0)<0)<<31>>31)|0,a=He(s|0,w()|0,a|0,0)|0,s=w()|0,b=o,s=X(e[b>>2]|0,e[b+4>>2]|0,a|0,s|0)|0,a=w()|0,b=o,e[b>>2]=s,e[b+4>>2]=a,i=i+-1|0,(i|0)<=(r|0))break e}return v=C,a|0}else a=0,s=0;while(!1);return St(S,n,E,B)|0&&Be(27634,27225,1367,27274),E=B,B=e[E+4>>2]|0,((a|0)>-1|(a|0)==-1&s>>>0>4294967295)&((B|0)>(a|0)|((B|0)==(a|0)?(e[E>>2]|0)>>>0>s>>>0:0))?(E=0,v=C,E|0):(Be(27634,27225,1447,27259),0)}function hn(A,t,r,o,a,i){A=A|0,t=t|0,r=r|0,o=o|0,a=a|0,i=i|0;var s=0,n=0,l=0,f=0,d=0,m=0,c=0,g=0,b=0,S=0;if(m=v,v=v+16|0,s=m,a>>>0>15)return i=4,v=m,i|0;if(n=U(r|0,o|0,52)|0,w()|0,n=n&15,(n|0)>(a|0))return i=12,v=m,i|0;if(St(r,o,a,s)|0&&Be(27634,27225,1367,27274),d=s,f=e[d+4>>2]|0,!(((t|0)>-1|(t|0)==-1&A>>>0>4294967295)&((f|0)>(t|0)|((f|0)==(t|0)?(e[d>>2]|0)>>>0>A>>>0:0))))return i=2,v=m,i|0;d=a-n|0,a=K(a|0,0,52)|0,l=w()|0|o&-15728641,f=i,e[f>>2]=a|r,e[f+4>>2]=l,f=U(r|0,o|0,45)|0,w()|0;e:do if(Ne(f&127)|0){if(n|0)for(s=1;;){if(f=K(7,0,(15-s|0)*3|0)|0,!((f&r|0)==0&((w()|0)&o|0)==0))break e;if(s>>>0<n>>>0)s=s+1|0;else break}if((d|0)<1)return i=0,v=m,i|0;for(f=n^15,o=-1,l=1,s=1;;){n=d-l|0,n=HA(7,0,n,((n|0)<0)<<31>>31)|0,r=w()|0;do if(s)if(s=He(n|0,r|0,5,0)|0,s=X(s|0,w()|0,-5,-1)|0,s=GA(s|0,w()|0,6,0)|0,a=w()|0,(t|0)>(a|0)|(t|0)==(a|0)&A>>>0>s>>>0){t=X(A|0,t|0,-1,-1)|0,t=Xe(t|0,w()|0,s|0,a|0)|0,s=w()|0,c=i,b=e[c>>2]|0,c=e[c+4>>2]|0,S=(f+o|0)*3|0,g=K(7,0,S|0)|0,c=c&~(w()|0),o=GA(t|0,s|0,n|0,r|0)|0,A=w()|0,a=X(o|0,A|0,2,0)|0,S=K(a|0,w()|0,S|0)|0,c=w()|0|c,a=i,e[a>>2]=S|b&~g,e[a+4>>2]=c,A=He(o|0,A|0,n|0,r|0)|0,A=Xe(t|0,s|0,A|0,w()|0)|0,s=0,t=w()|0;break}else{S=i,g=e[S>>2]|0,S=e[S+4>>2]|0,b=K(7,0,(f+o|0)*3|0)|0,S=S&~(w()|0),s=i,e[s>>2]=g&~b,e[s+4>>2]=S,s=1;break}else g=i,a=e[g>>2]|0,g=e[g+4>>2]|0,o=(f+o|0)*3|0,c=K(7,0,o|0)|0,g=g&~(w()|0),S=GA(A|0,t|0,n|0,r|0)|0,s=w()|0,o=K(S|0,s|0,o|0)|0,g=w()|0|g,b=i,e[b>>2]=o|a&~c,e[b+4>>2]=g,s=He(S|0,s|0,n|0,r|0)|0,A=Xe(A|0,t|0,s|0,w()|0)|0,s=0,t=w()|0;while(!1);if((d|0)>(l|0))o=~l,l=l+1|0;else{t=0;break}}return v=m,t|0}while(!1);if((d|0)<1)return S=0,v=m,S|0;for(a=n^15,s=1;;)if(b=d-s|0,b=HA(7,0,b,((b|0)<0)<<31>>31)|0,S=w()|0,l=i,r=e[l>>2]|0,l=e[l+4>>2]|0,n=(a-s|0)*3|0,o=K(7,0,n|0)|0,l=l&~(w()|0),c=GA(A|0,t|0,b|0,S|0)|0,g=w()|0,n=K(c|0,g|0,n|0)|0,l=w()|0|l,f=i,e[f>>2]=n|r&~o,e[f+4>>2]=l,S=He(c|0,g|0,b|0,S|0)|0,A=Xe(A|0,t|0,S|0,w()|0)|0,t=w()|0,(d|0)<=(s|0)){t=0;break}else s=s+1|0;return v=m,t|0}function Rr(A,t,r,o){A=A|0,t=t|0,r=r|0,o=o|0;var a=0,i=0,s=0;a=U(t|0,r|0,52)|0,w()|0,a=a&15,(t|0)==0&(r|0)==0|((o|0)>15|(a|0)>(o|0))?(i=-1,t=-1,r=0,a=0):(t=Oo(t,r,a+1|0,o)|0,s=(w()|0)&-15728641,r=K(o|0,0,52)|0,r=t|r,s=s|(w()|0),t=(Fe(r,s)|0)==0,i=a,t=t?-1:o,a=s),s=A,e[s>>2]=r,e[s+4>>2]=a,e[A+8>>2]=i,e[A+12>>2]=t}function zo(A,t,r,o){A=A|0,t=t|0,r=r|0,o=o|0;var a=0,i=0;if(a=U(A|0,t|0,52)|0,w()|0,a=a&15,i=o+8|0,e[i>>2]=a,(A|0)==0&(t|0)==0|((r|0)>15|(a|0)>(r|0))){r=o,e[r>>2]=0,e[r+4>>2]=0,e[i>>2]=-1,e[o+12>>2]=-1;return}if(A=Oo(A,t,a+1|0,r)|0,i=(w()|0)&-15728641,a=K(r|0,0,52)|0,a=A|a,i=i|(w()|0),A=o,e[A>>2]=a,e[A+4>>2]=i,A=o+12|0,Fe(a,i)|0){e[A>>2]=r;return}else{e[A>>2]=-1;return}}function Or(A){A=A|0;var t=0,r=0,o=0,a=0,i=0,s=0,n=0,l=0,f=0;if(r=A,t=e[r>>2]|0,r=e[r+4>>2]|0,!((t|0)==0&(r|0)==0)&&(o=U(t|0,r|0,52)|0,w()|0,o=o&15,n=K(1,0,(o^15)*3|0)|0,t=X(n|0,w()|0,t|0,r|0)|0,r=w()|0,n=A,e[n>>2]=t,e[n+4>>2]=r,n=A+8|0,s=e[n>>2]|0,!((o|0)<(s|0)))){for(l=A+12|0,i=o;;){if((i|0)==(s|0)){o=5;break}if(f=(i|0)==(e[l>>2]|0),a=(15-i|0)*3|0,o=U(t|0,r|0,a|0)|0,w()|0,o=o&7,f&((o|0)==1&!0)){o=7;break}if(!((o|0)==7&!0)){o=10;break}if(f=K(1,0,a|0)|0,t=X(t|0,r|0,f|0,w()|0)|0,r=w()|0,f=A,e[f>>2]=t,e[f+4>>2]=r,(i|0)>(s|0))i=i+-1|0;else{o=10;break}}if((o|0)==5){f=A,e[f>>2]=0,e[f+4>>2]=0,e[n>>2]=-1,e[l>>2]=-1;return}else if((o|0)==7){s=K(1,0,a|0)|0,s=X(t|0,r|0,s|0,w()|0)|0,n=w()|0,f=A,e[f>>2]=s,e[f+4>>2]=n,e[l>>2]=i+-1;return}else if((o|0)==10)return}}function Mt(A){A=+A;var t=0;return t=A<0?A+6.283185307179586:A,+(A>=6.283185307179586?t+-6.283185307179586:t)}function vA(A,t){switch(A=+A,t=t|0,t|0){case 1:{A=A<0?A+6.283185307179586:A;break}case 2:{A=A>0?A+-6.283185307179586:A;break}default:}return+A}function gn(A,t){A=A|0,t=t|0;var r=0,o=0,a=0,i=0;return a=+k[t>>3],o=+k[A>>3],i=+Oe(+((a-o)*.5)),r=+Oe(+((+k[t+8>>3]-+k[A+8>>3])*.5)),r=i*i+r*(+Me(+a)*+Me(+o)*r),+(+uA(+ +qe(+r),+ +qe(+(1-r)))*2)}function Bt(A,t){A=A|0,t=t|0;var r=0,o=0,a=0,i=0;return a=+k[t>>3],o=+k[A>>3],i=+Oe(+((a-o)*.5)),r=+Oe(+((+k[t+8>>3]-+k[A+8>>3])*.5)),r=i*i+r*(+Me(+a)*+Me(+o)*r),+(+uA(+ +qe(+r),+ +qe(+(1-r)))*2*6371.007180918475)}function xn(A,t){A=A|0,t=t|0;var r=0,o=0,a=0,i=0;return a=+k[t>>3],o=+k[A>>3],i=+Oe(+((a-o)*.5)),r=+Oe(+((+k[t+8>>3]-+k[A+8>>3])*.5)),r=i*i+r*(+Me(+a)*+Me(+o)*r),+(+uA(+ +qe(+r),+ +qe(+(1-r)))*2*6371.007180918475*1e3)}function No(A,t){return A=A|0,t=t|0,A>>>0>15?(t=4,t|0):(k[t>>3]=+k[20624+(A<<3)>>3],t=0,t|0)}function bn(A,t){return A=A|0,t=t|0,A>>>0>15?(t=4,t|0):(k[t>>3]=+k[20752+(A<<3)>>3],t=0,t|0)}function vn(A,t){return A=A|0,t=t|0,A>>>0>15?(t=4,t|0):(k[t>>3]=+k[20880+(A<<3)>>3],t=0,t|0)}function wn(A,t){return A=A|0,t=t|0,A>>>0>15?(t=4,t|0):(k[t>>3]=+k[21008+(A<<3)>>3],t=0,t|0)}function Ht(A,t){A=A|0,t=t|0;var r=0;return A>>>0>15?(t=4,t|0):(r=HA(7,0,A,((A|0)<0)<<31>>31)|0,r=He(r|0,w()|0,120,0)|0,A=w()|0,e[t>>2]=r|2,e[t+4>>2]=A,t=0,t|0)}function yn(A,t,r){A=A|0,t=t|0,r=r|0;var o=0,a=0,i=0,s=0,n=0,l=0,f=0,d=0;if(n=v,v=v+176|0,s=n,A=kt(A,t,s)|0,A|0)return s=A,v=n,s|0;if(k[r>>3]=0,A=e[s>>2]|0,(A|0)<=1)return s=0,v=n,s|0;t=A+-1|0,A=0,o=+k[s+8>>3],a=+k[s+16>>3],i=0;do A=A+1|0,f=o,o=+k[s+8+(A<<4)>>3],d=+Oe(+((o-f)*.5)),l=a,a=+k[s+8+(A<<4)+8>>3],l=+Oe(+((a-l)*.5)),l=d*d+l*(+Me(+o)*+Me(+f)*l),i=i+ +uA(+ +qe(+l),+ +qe(+(1-l)))*2;while((A|0)<(t|0));return k[r>>3]=i,s=0,v=n,s|0}function kn(A,t,r){A=A|0,t=t|0,r=r|0;var o=0,a=0,i=0,s=0,n=0,l=0,f=0,d=0;if(n=v,v=v+176|0,s=n,A=kt(A,t,s)|0,A|0)return s=A,i=+k[r>>3],i=i*6371.007180918475,k[r>>3]=i,v=n,s|0;if(k[r>>3]=0,A=e[s>>2]|0,(A|0)<=1)return s=0,i=0,i=i*6371.007180918475,k[r>>3]=i,v=n,s|0;t=A+-1|0,A=0,o=+k[s+8>>3],a=+k[s+16>>3],i=0;do A=A+1|0,f=o,o=+k[s+8+(A<<4)>>3],d=+Oe(+((o-f)*.5)),l=a,a=+k[s+8+(A<<4)+8>>3],l=+Oe(+((a-l)*.5)),l=d*d+l*(+Me(+f)*+Me(+o)*l),i=i+ +uA(+ +qe(+l),+ +qe(+(1-l)))*2;while((A|0)!=(t|0));return k[r>>3]=i,s=0,d=i,d=d*6371.007180918475,k[r>>3]=d,v=n,s|0}function Cn(A,t,r){A=A|0,t=t|0,r=r|0;var o=0,a=0,i=0,s=0,n=0,l=0,f=0,d=0;if(n=v,v=v+176|0,s=n,A=kt(A,t,s)|0,A|0)return s=A,i=+k[r>>3],i=i*6371.007180918475,i=i*1e3,k[r>>3]=i,v=n,s|0;if(k[r>>3]=0,A=e[s>>2]|0,(A|0)<=1)return s=0,i=0,i=i*6371.007180918475,i=i*1e3,k[r>>3]=i,v=n,s|0;t=A+-1|0,A=0,o=+k[s+8>>3],a=+k[s+16>>3],i=0;do A=A+1|0,f=o,o=+k[s+8+(A<<4)>>3],d=+Oe(+((o-f)*.5)),l=a,a=+k[s+8+(A<<4)+8>>3],l=+Oe(+((a-l)*.5)),l=d*d+l*(+Me(+f)*+Me(+o)*l),i=i+ +uA(+ +qe(+l),+ +qe(+(1-l)))*2;while((A|0)!=(t|0));return k[r>>3]=i,s=0,d=i,d=d*6371.007180918475,d=d*1e3,k[r>>3]=d,v=n,s|0}function Sn(A){A=A|0;var t=0,r=0,o=0,a=0,i=0,s=0,n=0;if(A)for(i=A+4|0,s=A+8|0,o=1,a=A;;){if(t=e[a>>2]|0,t|0)do{if(r=e[t>>2]|0,r|0)do n=r,r=e[r+16>>2]|0,te(n);while((r|0)!=0);n=t,t=e[t+8>>2]|0,te(n)}while((t|0)!=0);if(t=a,a=e[a+8>>2]|0,o?(e[A>>2]=0,e[i>>2]=0,e[s>>2]=0):te(t),a)o=0;else break}}function Mn(A,t){A=A|0,t=t|0;var r=0,o=0,a=0,i=0,s=0,n=0,l=0,f=0,d=0,m=0,c=0,g=0,b=0,S=0,B=0,E=0;if(e[t>>2]=0,B=t+4|0,e[B>>2]=0,E=t+8|0,e[E>>2]=0,S=e[A>>2]|0,(S|0)<=0)return t=0,t|0;b=A+4|0,A=t,g=0;e:for(;;){if(g){if(r=pA(1,12)|0,!r){r=5;break}e[A+8>>2]=r,A=r}if(l=e[b>>2]|0,f=pA(1,12)|0,!f){A=13,r=37;break}if(c=A+4|0,o=e[c>>2]|0,e[((o|0)==0?A:o+8|0)>>2]=f,e[c>>2]=f,o=e[l+(g<<4)>>2]|0,(o|0)<3){A=1,r=37;break}a=l+(g<<4)+4|0,i=f+4|0,r=0,s=0;do{if(n=s,s=Ie(24)|0,!s){A=13,r=37;break e}Ur(s|0,(e[a>>2]|0)+(r<<4)|0,16)|0,e[s+16>>2]=0,n?e[n+16>>2]=s:e[f>>2]=s,e[i>>2]=s,r=r+1|0}while((r|0)<(o|0));if(m=e[l+(g<<4)+8>>2]|0,(m|0)>0){d=l+(g<<4)+12|0,l=0;do{if(o=e[d>>2]|0,r=f,f=pA(1,12)|0,!f){A=13,r=37;break e}if(e[r+8>>2]=f,e[c>>2]=f,n=e[o+(l<<3)>>2]|0,(n|0)<3){A=1,r=37;break e}o=o+(l<<3)+4|0,a=f+4|0,r=0,i=0;do{if(s=i,i=Ie(24)|0,!i){A=13,r=37;break e}Ur(i|0,(e[o>>2]|0)+(r<<4)|0,16)|0,e[i+16>>2]=0,s?e[s+16>>2]=i:e[f>>2]=i,e[a>>2]=i,r=r+1|0}while((r|0)<(n|0));l=l+1|0}while((l|0)<(m|0))}if(g=g+1|0,(g|0)>=(S|0)){A=0,r=50;break}}if((r|0)==5){if(!t)return t=13,t|0;for(o=1,a=t;;){if(A=e[a>>2]|0,A|0)do{if(r=e[A>>2]|0,r|0)do S=r,r=e[r+16>>2]|0,te(S);while((r|0)!=0);S=A,A=e[A+8>>2]|0,te(S)}while((A|0)!=0);if(A=a,a=e[a+8>>2]|0,o?(e[t>>2]=0,e[B>>2]=0,e[E>>2]=0):te(A),a)o=0;else{A=13;break}}return A|0}else if((r|0)==37){if(!t)return t=A,t|0;for(a=1,i=t;;){if(r=e[i>>2]|0,r|0)do{if(o=e[r>>2]|0,o|0)do S=o,o=e[o+16>>2]|0,te(S);while((o|0)!=0);S=r,r=e[r+8>>2]|0,te(S)}while((r|0)!=0);if(r=i,i=e[i+8>>2]|0,a?(e[t>>2]=0,e[B>>2]=0,e[E>>2]=0):te(r),i)a=0;else break}return A|0}else if((r|0)==50)return A|0;return 0}function Dt(A,t,r,o,a){A=A|0,t=t|0,r=r|0,o=o|0,a=a|0;var i=0,s=0,n=0,l=0,f=0,d=0,m=0,c=0,g=0,b=0,S=0,B=0,E=0,C=0;if(E=v,v=v+16|0,B=E,d=U(A|0,t|0,52)|0,w()|0,d=d&15,g=U(r|0,o|0,52)|0,w()|0,(d|0)!=(g&15|0))return B=12,v=E,B|0;if(l=U(A|0,t|0,45)|0,w()|0,l=l&127,f=U(r|0,o|0,45)|0,w()|0,f=f&127,l>>>0>121|f>>>0>121)return B=5,v=E,B|0;if(g=(l|0)!=(f|0),g){if(s=yr(l,f)|0,(s|0)==7)return B=1,v=E,B|0;n=yr(f,l)|0,(n|0)==7?Be(27291,27315,164,27325):(S=s,i=n)}else S=0,i=0;m=Ne(l)|0,c=Ne(f)|0,e[B>>2]=0,e[B+4>>2]=0,e[B+8>>2]=0,e[B+12>>2]=0;do if(S){f=e[4272+(l*28|0)+(S<<2)>>2]|0,s=(f|0)>0;e:do if(c)if(s)for(l=0,n=r,s=o;;){switch(n=un(n,s)|0,s=w()|0,i|0){case 5:case 1:{i=3;break}case 3:{i=2;break}case 2:{i=6;break}case 6:{i=4;break}case 4:{i=5;break}default:}if(l=l+1|0,(l|0)==(f|0)){f=i,l=n,n=s;break e}}else f=i,l=r,n=o;else if(s)for(l=0,n=r,s=o;;){switch(n=Er(n,s)|0,s=w()|0,i|0){case 1:{i=3;break}case 3:{i=2;break}case 2:{i=6;break}case 6:{i=4;break}case 4:{i=5;break}case 5:{i=1;break}default:}if(l=l+1|0,(l|0)==(f|0)){f=i,l=n,n=s;break e}}else f=i,l=r,n=o;while(!1);if(Lr(l,n,B)|0,g||Be(27340,27315,194,27325),s=(m|0)!=0,i=(c|0)!=0,s&i&&Be(27367,27315,195,27325),s){if(i=hA(A,t)|0,(i|0)==7){i=5;break}if(N[21968+(i*7|0)+S>>0]|0){i=1;break}c=e[21136+(i*28|0)+(S<<2)>>2]|0,g=c}else if(i){if(i=hA(l,n)|0,(i|0)==7){i=5;break}if(N[21968+(i*7|0)+f>>0]|0){i=1;break}g=0,c=e[21136+(f*28|0)+(i<<2)>>2]|0}else g=0,c=0;if((g|c|0)>=0){if((c|0)>0){r=B+4|0,o=B+8|0,m=B+12|0,f=0,n=e[r>>2]|0,s=e[o>>2]|0,i=e[m>>2]|0;do b=s+n|0,t=(b|0)<0,C=t?b:0,s=i+s-C|0,A=(s|0)<0,l=A?s:0,n=i+n-C-l|0,C=(n|0)<0,i=C?0:n,n=C?n:0,s=(A?0:s)-n|0,n=(t?0:b)-l-n|0,l=(s|0)<(n|0)?s:n,l=(i|0)<(l|0)?i:l,(l|0)>0&&(n=n-l|0,s=s-l|0,i=i-l|0),f=f+1|0;while((f|0)!=(c|0));e[r>>2]=n,e[o>>2]=s,e[m>>2]=i}if((S+-1|0)>>>0<6?(i=e[22032+(S*12|0)>>2]|0,n=e[22032+(S*12|0)+4>>2]|0,C=e[22032+(S*12|0)+8>>2]|0,s=(n|0)<(i|0)?n:i,s=(C|0)<(s|0)?C:s,s=(s|0)>0?s:0,i=i-s|0,n=n-s|0,s=C-s|0):(i=0,n=0,s=0),d)for(;;)if(l=i*3|0,f=n*3|0,r=s*3|0,kA(d)|0?(t=l+n|0,A=(t|0)<0,C=f+s-(A?t:0)|0,b=(C|0)<0,n=i+r-(A?t:0)-(b?C:0)|0,s=(n|0)<0,S=s?0:n,l=(b?0:C)-(s?n:0)|0,n=(A?0:t)-(b?C:0)-(s?n:0)|0,s=(l|0)<(n|0)?l:n,s=(S|0)<(s|0)?S:s,C=(s|0)>0,i=C?s:0,l=l-(C?s:0)|0,s=S-(C?s:0)|0):(b=l+s|0,t=(b|0)<0,C=f+i-(t?b:0)|0,i=(C|0)<0,n=r+n-(t?b:0)-(i?C:0)|0,s=(n|0)<0,S=s?0:n,l=(i?0:C)-(s?n:0)|0,n=(t?0:b)-(i?C:0)-(s?n:0)|0,s=(l|0)<(n|0)?l:n,s=(S|0)<(s|0)?S:s,C=(s|0)>0,i=C?s:0,l=l-(C?s:0)|0,s=S-(C?s:0)|0),i=n-i|0,(d|0)>1)d=d+-1|0,n=l;else{n=l;break}if((g|0)>0){l=0;do t=i+n|0,A=(t|0)<0,C=n+s-(A?t:0)|0,b=(C|0)<0,S=i+s-(A?t:0)-(b?C:0)|0,i=(S|0)<0,s=i?0:S,n=(b?0:C)-(i?S:0)|0,S=(A?0:t)-(b?C:0)-(i?S:0)|0,i=(n|0)<(S|0)?n:S,i=(s|0)<(i|0)?s:i,C=(i|0)>0,s=s-(C?i:0)|0,n=n-(C?i:0)|0,i=S-(C?i:0)|0,l=l+1|0;while((l|0)!=(g|0))}r=B+4|0,d=B+8|0,S=e[d>>2]|0,o=B+12|0,C=e[o>>2]|0,l=(e[r>>2]|0)+i|0,e[r>>2]=l,n=S+n|0,e[d>>2]=n,i=C+s|0,e[o>>2]=i,s=n-l|0,(l|0)<0?(i=i-l|0,e[d>>2]=s,e[o>>2]=i,e[r>>2]=0,n=0):(s=n,n=l),(s|0)<0&&(n=n-s|0,e[r>>2]=n,i=i-s|0,e[o>>2]=i,e[d>>2]=0,s=0),f=n-i|0,l=s-i|0,(i|0)<0?(e[r>>2]=f,e[d>>2]=l,e[o>>2]=0,n=f,i=0):l=s,s=(l|0)<(n|0)?l:n,s=(i|0)<(s|0)?i:s,(s|0)>0&&(e[r>>2]=n-s,e[d>>2]=l-s,e[o>>2]=i-s),b=77}else i=5}else if(Lr(r,o,B)|0,(m|0)!=0&(c|0)!=0)if((f|0)!=(l|0)&&Be(27398,27315,264,27325),s=hA(A,t)|0,i=hA(r,o)|0,(s|0)==7|(i|0)==7)i=5;else if(N[21968+(s*7|0)+i>>0]|0)i=1;else if(r=e[21136+(s*28|0)+(i<<2)>>2]|0,(r|0)>0){d=B+4|0,o=B+8|0,m=B+12|0,f=0,n=e[d>>2]|0,s=e[o>>2]|0,i=e[m>>2]|0;do S=s+n|0,b=(S|0)<0,A=b?S:0,s=i+s-A|0,t=(s|0)<0,l=t?s:0,n=i+n-A-l|0,A=(n|0)<0,i=A?0:n,n=A?n:0,s=(t?0:s)-n|0,n=(b?0:S)-l-n|0,l=(s|0)<(n|0)?s:n,l=(i|0)<(l|0)?i:l,(l|0)>0&&(n=n-l|0,s=s-l|0,i=i-l|0),f=f+1|0;while((f|0)!=(r|0));e[d>>2]=n,e[o>>2]=s,e[m>>2]=i,b=77}else b=77;else b=77;while(!1);return(b|0)==77&&(i=B+4|0,e[a>>2]=e[i>>2],e[a+4>>2]=e[i+4>>2],e[a+8>>2]=e[i+8>>2],i=0),C=i,v=E,C|0}function Io(A,t,r,o){A=A|0,t=t|0,r=r|0,o=o|0;var a=0,i=0,s=0,n=0,l=0,f=0,d=0,m=0,c=0,g=0,b=0,S=0,B=0,E=0,C=0,T=0,P=0,z=0,G=0,R=0,$=0;if(i=U(A|0,t|0,52)|0,w()|0,i=i&15,P=U(A|0,t|0,45)|0,w()|0,P=P&127,P>>>0>121)return o=5,o|0;if(B=Ne(P)|0,K(i|0,0,52)|0,n=w()|0|134225919,s=o,e[s>>2]=-1,e[s+4>>2]=n,s=e[r>>2]|0,n=e[r+4>>2]|0,r=e[r+8>>2]|0,!i){t=(s|0)<0,E=t?s:0,T=n-E|0,B=(T|0)<0,E=(B?0-T|0:0)+(r-E)|0,r=(E|0)<0,a=r?0:E,E=r?E:0,r=(B?0:T)-E|0,E=(t?0:s)-(B?T:0)-E|0,T=(r|0)<(E|0)?r:E,T=(a|0)<(T|0)?a:T,T=(T|0)>0?T:0,a=a-T|0,r=r-T|0;e:do switch(E-T|0){case 0:switch(r|0){case 0:if(a){a=(a|0)==1?1:7,C=11;break e}else{a=0;break e}case 1:if(a){a=(a|0)==1?3:7,C=11;break e}else{a=2;break e}default:return o=1,o|0}case 1:switch(r|0){case 0:if(a){a=(a|0)==1?5:7,C=11;break e}else{a=4;break e}case 1:{if(a)a=1;else{a=6;break e}return a|0}default:return o=1,o|0}default:return o=1,o|0}while(!1);return(C|0)==11&&(a|0)==7||(a=wr(P,a)|0,(a|0)==127)?(o=1,o|0):(T=K(a|0,0,45)|0,P=w()|0,C=o,P=e[C+4>>2]&-1040385|P,e[o>>2]=e[C>>2]|T,e[o+4>>2]=P,o=0,o|0)}for(;;){if(S=i,i=i+-1|0,b=s-r|0,g=n-r|0,l=b>>>0>715827881|g>>>0>715827881,kA(S)|0){if(l){if(d=(b|0)>0,m=2147483647-b|0,c=-2147483648-b|0,d?(m|0)<(b|0):(c|0)>(b|0)){a=1,C=107;break}if($=b<<1,d?(2147483647-$|0)<(b|0):(-2147483648-$|0)>(b|0)){a=1,C=107;break}if((g|0)>0?(2147483647-g|0)<(g|0):(-2147483648-g|0)>(g|0)){a=1,C=107;break}if(l=b*3|0,f=g<<1,(d?(m|0)<(f|0):(c|0)>(f|0))||((b|0)>-1?(l|-2147483648|0)>=(g|0):(l^-2147483648|0)<(g|0))){a=1,C=107;break}}else l=b*3|0,f=g<<1;if(m=_A(+(l-g|0)*.14285714285714285)|0,d=_A(+(f+b|0)*.14285714285714285)|0,f=(d|0)<(m|0),l=f?m:d,f=f?d:m,(f|0)<0){if((f|0)==-2147483648||((l|0)>0?(2147483647-l|0)<(f|0):(-2147483648-l|0)>(f|0))){C=24;break}if((l|0)>-1?(l|-2147483648|0)>=(f|0):(l^-2147483648|0)<(f|0)){C=24;break}}c=(m|0)<0,g=d-(c?m:0)|0,G=(g|0)<0,z=(c?0-m|0:0)-(G?g:0)|0,b=(z|0)<0,c=(c?0:m)-(G?g:0)-(b?z:0)|0,g=(G?0:g)-(b?z:0)|0,z=b?0:z,b=(g|0)<(c|0)?g:c,b=(z|0)<(b|0)?z:b,G=(b|0)>0,c=c-(G?b:0)|0,g=g-(G?b:0)|0,b=z-(G?b:0)|0,G=(c*3|0)+g|0,z=(G|0)<0,$=(g*3|0)+b-(z?G:0)|0,l=($|0)<0,m=(b*3|0)+c-(z?G:0)-(l?$:0)|0,d=(m|0)<0,R=d?0:m,f=(l?0:$)-(d?m:0)|0,m=(z?0:G)-(l?$:0)-(d?m:0)|0,d=(f|0)<(m|0)?f:m,d=(R|0)<(d|0)?R:d,$=(d|0)>0,l=$?d:0,f=f-($?d:0)|0,d=R-($?d:0)|0}else{if(l){if(f=(b|0)>0,f?(2147483647-b|0)<(b|0):(-2147483648-b|0)>(b|0)){a=1,C=107;break}if(l=b<<1,d=(g|0)>0,d?(2147483647-g|0)<(g|0):(-2147483648-g|0)>(g|0)){a=1,C=107;break}if(c=g<<1,d?(2147483647-c|0)<(g|0):(-2147483648-c|0)>(g|0)){a=1,C=107;break}if(f?(2147483647-l|0)<(g|0):(-2147483648-l|0)>(g|0)){a=1,C=107;break}if(f=g*3|0,(g|0)>-1?(f|-2147483648|0)>=(b|0):(f^-2147483648|0)<(b|0)){a=1,C=107;break}}else l=b<<1,f=g*3|0;if(m=_A(+(l+g|0)*.14285714285714285)|0,d=_A(+(f-b|0)*.14285714285714285)|0,f=(d|0)<(m|0),l=f?m:d,f=f?d:m,(f|0)<0){if((f|0)==-2147483648||((l|0)>0?(2147483647-l|0)<(f|0):(-2147483648-l|0)>(f|0))){C=36;break}if((l|0)>-1?(l|-2147483648|0)>=(f|0):(l^-2147483648|0)<(f|0)){C=36;break}}c=(m|0)<0,g=d-(c?m:0)|0,R=(g|0)<0,$=(c?0-m|0:0)-(R?g:0)|0,b=($|0)<0,c=(c?0:m)-(R?g:0)-(b?$:0)|0,g=(R?0:g)-(b?$:0)|0,$=b?0:$,b=(g|0)<(c|0)?g:c,b=($|0)<(b|0)?$:b,R=(b|0)>0,c=c-(R?b:0)|0,g=g-(R?b:0)|0,b=$-(R?b:0)|0,R=(c*3|0)+b|0,$=(R|0)<0,z=(g*3|0)+c-($?R:0)|0,l=(z|0)<0,m=(b*3|0)+g-($?R:0)-(l?z:0)|0,d=(m|0)<0,G=d?0:m,f=(l?0:z)-(d?m:0)|0,m=($?0:R)-(l?z:0)-(d?m:0)|0,d=(f|0)<(m|0)?f:m,d=(G|0)<(d|0)?G:d,z=(d|0)>0,l=z?d:0,f=f-(z?d:0)|0,d=G-(z?d:0)|0}l=s+(l-m)|0,R=(l|0)<0,f=n-f-(R?l:0)|0,m=(f|0)<0,z=r-d+(R?0-l|0:0)+(m?0-f|0:0)|0,s=(z|0)<0,d=s?0:z,$=(m?0:f)-(s?z:0)|0,z=(R?0:l)-(m?f:0)-(s?z:0)|0,s=($|0)<(z|0)?$:z,s=(d|0)<(s|0)?d:s,r=(s|0)>0,z=z-(r?s:0)|0,f=o,m=e[f>>2]|0,f=e[f+4>>2]|0,n=(15-S|0)*3|0,l=K(7,0,n|0)|0,l=m&~l,f=f&~(w()|0),m=(z|0)<0,R=m?z:0,$=$-(r?s:0)-R|0,G=($|0)<0,R=(G?0-$|0:0)+(d-(r?s:0)-R)|0,s=(R|0)<0,r=s?0:R,R=s?R:0,s=(G?0:$)-R|0,R=(m?0:z)-(G?$:0)-R|0,$=(s|0)<(R|0)?s:R,$=(r|0)<($|0)?r:$,$=($|0)>0?$:0,r=r-$|0,s=s-$|0;e:do switch(R-$|0){case 0:switch(s|0){case 0:{r=(r|0)==0?0:(r|0)==1?1:7;break e}case 1:{r=(r|0)==0?2:(r|0)==1?3:7;break e}default:{C=45;break e}}case 1:switch(s|0){case 0:{r=(r|0)==0?4:(r|0)==1?5:7;break e}case 1:if(r){C=45;break e}else{r=6;break e}default:{C=45;break e}}default:C=45}while(!1);if((C|0)==45&&(C=0,r=7),G=K(r|0,0,n|0)|0,R=w()|0|f,$=o,e[$>>2]=G|l,e[$+4>>2]=R,(S|0)<=1){C=47;break}else s=c,n=g,r=b}if((C|0)==24)Be(27634,27425,416,27447);else if((C|0)==36)Be(27634,27425,464,27461);else if((C|0)==47){if((c|0)>1|(g|0)>1|(b|0)>1)return $=1,$|0;z=(c|0)<0,R=z?c:0,$=g-R|0,G=($|0)<0,R=(G?0-$|0:0)+(b-R)|0,i=(R|0)<0,r=i?0:R,R=i?R:0,i=(G?0:$)-R|0,R=(z?0:c)-(G?$:0)-R|0,$=(i|0)<(R|0)?i:R,$=(r|0)<($|0)?r:$,$=($|0)>0?$:0,r=r-$|0,i=i-$|0;e:do switch(R-$|0){case 0:switch(i|0){case 0:{i=(r|0)==0?0:(r|0)==1?1:7;break e}case 1:{i=(r|0)==0?2:(r|0)==1?3:7;break e}default:{C=55;break e}}case 1:switch(i|0){case 0:{i=(r|0)==0?4:(r|0)==1?5:7;break e}case 1:if(r){C=55;break e}else{i=6;break e}default:{C=55;break e}}default:C=55}while(!1);(C|0)==55&&(i=7),n=wr(P,i)|0,(n|0)==127?f=0:f=Ne(n)|0;e:do if(i){if(B){if(r=hA(A,t)|0,(r|0)==7)return $=5,$|0;s=e[21344+(r*28|0)+(i<<2)>>2]|0;A:do if((s|0)>0)for(r=i,i=0;;){switch(r|0){case 1:{r=5;break}case 5:{r=4;break}case 4:{r=6;break}case 6:{r=2;break}case 2:{r=3;break}case 3:{r=1;break}default:}if(i=i+1|0,(i|0)==(s|0))break A}else r=i;while(!1);if((r|0)==1)return $=9,$|0;i=wr(P,r)|0,(i|0)==127&&Be(27476,27315,415,27506),Ne(i)|0?Be(27521,27315,416,27506):(a=i,T=s,E=r)}else a=n,T=0,E=i;if(l=e[4272+(P*28|0)+(E<<2)>>2]|0,(l|0)<=-1&&Be(27552,27315,423,27506),!f){if((T|0)<0)return $=5,$|0;if(T|0){s=o,r=0,i=e[s>>2]|0,s=e[s+4>>2]|0;do i=At(i,s)|0,s=w()|0,$=o,e[$>>2]=i,e[$+4>>2]=s,r=r+1|0;while((r|0)<(T|0))}if((l|0)<=0){C=104;break}for(s=o,r=0,i=e[s>>2]|0,s=e[s+4>>2]|0;;)if(i=At(i,s)|0,s=w()|0,$=o,e[$>>2]=i,e[$+4>>2]=s,r=r+1|0,(r|0)==(l|0)){C=104;break e}}if(n=yr(a,P)|0,(n|0)==7&&Be(27291,27315,432,27506),r=o,i=e[r>>2]|0,r=e[r+4>>2]|0,(l|0)>0){s=0;do i=At(i,r)|0,r=w()|0,$=o,e[$>>2]=i,e[$+4>>2]=r,s=s+1|0;while((s|0)!=(l|0))}if(r=hA(i,r)|0,(r|0)==7&&Be(27634,27315,444,27506),i=vr(a)|0,i=e[(i?21760:21552)+(n*28|0)+(r<<2)>>2]|0,(i|0)<0&&Be(27634,27315,458,27506),!i)C=104;else{n=o,r=0,s=e[n>>2]|0,n=e[n+4>>2]|0;do s=_r(s,n)|0,n=w()|0,$=o,e[$>>2]=s,e[$+4>>2]=n,r=r+1|0;while((r|0)<(i|0));C=104}}else if((B|0)!=0&(f|0)!=0){if(a=hA(A,t)|0,r=o,r=hA(e[r>>2]|0,e[r+4>>2]|0)|0,(a|0)==7|(r|0)==7||(r=e[21344+(a*28|0)+(r<<2)>>2]|0,(r|0)<0))return $=5,$|0;if(!r)a=n,C=105;else{s=o,a=0,i=e[s>>2]|0,s=e[s+4>>2]|0;do i=At(i,s)|0,s=w()|0,$=o,e[$>>2]=i,e[$+4>>2]=s,a=a+1|0;while((a|0)<(r|0));a=n,C=104}}else a=n,C=104;while(!1);return(C|0)==104&&f&&(C=105),(C|0)==105&&($=o,(hA(e[$>>2]|0,e[$+4>>2]|0)|0)==1)?($=9,$|0):(R=o,z=e[R>>2]|0,R=e[R+4>>2]&-1040385,G=K(a|0,0,45)|0,R=R|(w()|0),$=o,e[$>>2]=z|G,e[$+4>>2]=R,$=0,$|0)}else if((C|0)==107)return a|0;return 0}function Bn(A,t,r,o,a,i){A=A|0,t=t|0,r=r|0,o=o|0,a=a|0,i=i|0;var s=0,n=0;return n=v,v=v+16|0,s=n,a|0?(s=15,v=n,s|0):(A=Dt(A,t,r,o,s)|0,A||(a=e[s+4>>2]|0,A=e[s+8>>2]|0,e[i>>2]=(e[s>>2]|0)-A,e[i+4>>2]=a-A,A=0),s=A,v=n,s|0)}function Dn(A,t,r,o,a){A=A|0,t=t|0,r=r|0,o=o|0,a=a|0;var i=0,s=0,n=0,l=0,f=0,d=0,m=0;return m=v,v=v+16|0,d=m,o|0?(d=15,v=m,d|0):(n=e[r>>2]|0,s=e[r+4>>2]|0,e[d>>2]=n,l=d+4|0,e[l>>2]=s,f=d+8|0,e[f>>2]=0,r=(s|0)<(n|0),o=r?n:s,r=r?s:n,(r|0)<0?!((r|0)==-2147483648||((o|0)>0?(2147483647-o|0)<(r|0):(-2147483648-o|0)>(r|0)))&&!((o|0)>-1?(o|-2147483648|0)>=(r|0):(o^-2147483648|0)<(r|0))?i=5:o=1:i=5,(i|0)==5&&(o=s-n|0,i=0-n|0,(n|0)<0?(e[l>>2]=o,e[f>>2]=i,e[d>>2]=0,n=0):(o=s,i=0),s=n-o|0,r=i-o|0,(o|0)<0?(e[d>>2]=s,e[f>>2]=r,e[l>>2]=0,n=s,o=0):r=i,s=n-r|0,i=o-r|0,(r|0)<0?(e[d>>2]=s,e[l>>2]=i,e[f>>2]=0,r=0):(i=o,s=n),o=(i|0)<(s|0)?i:s,o=(r|0)<(o|0)?r:o,(o|0)>0&&(e[d>>2]=s-o,e[l>>2]=i-o,e[f>>2]=r-o),o=Io(A,t,d,a)|0),d=o,v=m,d|0)}function Fr(A,t,r,o,a){A=A|0,t=t|0,r=r|0,o=o|0,a=a|0;var i=0,s=0,n=0,l=0,f=0;return l=v,v=v+32|0,s=l+12|0,n=l,i=Dt(A,t,A,t,s)|0,i|0?(n=i,v=l,n|0):(A=Dt(A,t,r,o,n)|0,A|0?(n=A,v=l,n|0):(A=(e[s>>2]|0)-(e[n>>2]|0)|0,f=(A|0)<0,o=f?0-A|0:0,r=o+((e[s+4>>2]|0)-(e[n+4>>2]|0))|0,t=(r|0)<0,o=(e[s+8>>2]|0)-(e[n+8>>2]|0)+o+(t?0-r|0:0)|0,i=(o|0)<0,s=i?0:o,o=i?o:0,i=(t?0:r)-o|0,o=(f?0:A)-(t?r:0)-o|0,n=(i|0)<(o|0)?i:o,n=(s|0)<(n|0)?s:n,n=(n|0)>0?n:0,s=s-n|0,i=i-n|0,n=o-n|0,n=(n|0)>-1?n:0-n|0,i=(i|0)>-1?i:0-i|0,s=(s|0)>-1?s:0-s|0,s=(i|0)>(s|0)?i:s,s=(n|0)>(s|0)?n:s,n=a,e[n>>2]=s,e[n+4>>2]=((s|0)<0)<<31>>31,n=0,v=l,n|0))}function Pn(A,t,r,o,a){A=A|0,t=t|0,r=r|0,o=o|0,a=a|0;var i=0,s=0;return s=v,v=v+16|0,i=s,A=Fr(A,t,r,o,i)|0,A|0?(i=A,v=s,i|0):(r=i,r=X(e[r>>2]|0,e[r+4>>2]|0,1,0)|0,o=w()|0,i=a,e[i>>2]=r,e[i+4>>2]=o,i=0,v=s,i|0)}function _n(A,t,r,o,a){A=A|0,t=t|0,r=r|0,o=o|0,a=a|0;var i=0,s=0,n=0,l=0;return l=v,v=v+16|0,i=l,s=Fr(A,t,r,o,i)|0,s|0?(a=s,v=l,a|0):(s=i,i=e[s>>2]|0,s=e[s+4>>2]|0,(i|0)==0&(s|0)==0?(e[a>>2]=A,e[a+4>>2]=t,a=0,v=l,a|0):(n=Ho(A,t,r,o,i,s,a,0,0,1,0)|0,n?(a=(Ho(r,o,A,t,i,s,a,i,s,-1,-1)|0)==0,a=a?0:n,v=l,a|0):(a=0,v=l,a|0)))}function Ho(A,t,r,o,a,i,s,n,l,f,d){A=A|0,t=t|0,r=r|0,o=o|0,a=a|0,i=i|0,s=s|0,n=n|0,l=l|0,f=f|0,d=d|0;var m=0,c=0,g=0,b=0,S=0,B=0,E=0,C=0,T=0,P=0,z=0,G=0,R=0,$=0,ee=0,H=0,ne=0,V=0;if(ne=v,v=v+48|0,m=ne+24|0,c=ne+12|0,H=ne,e[m>>2]=0,e[m+4>>2]=0,e[m+8>>2]=0,e[c>>2]=0,e[c+4>>2]=0,e[c+8>>2]=0,Dt(A,t,A,t,m)|0&&Be(27634,27315,696,27575),Dt(A,t,r,o,c)|0&&Be(27634,27315,701,27575),S=m+8|0,o=e[S>>2]|0,r=o-(e[m>>2]|0)|0,e[m>>2]=r,ee=m+4|0,o=(e[ee>>2]|0)-o|0,e[ee>>2]=o,ee=o+r|0,m=0-ee|0,e[S>>2]=m,S=c+8|0,C=e[S>>2]|0,E=C-(e[c>>2]|0)|0,e[c>>2]=E,$=c+4|0,C=(e[$>>2]|0)-C|0,e[$>>2]=C,$=C+E|0,e[S>>2]=0-$,R=1/(+(a>>>0)+4294967296*+(i|0)),z=R*+(E-r|0),G=R*+(C-o|0),R=R*+(ee-$|0),e[H>>2]=r,$=H+4|0,e[$>>2]=o,ee=H+8|0,e[ee>>2]=m,(i|0)<0)return f=0,v=ne,f|0;for(P=+(r|0),T=+(o|0),B=+(m|0),E=0,C=0;;){if(b=+(E>>>0)+4294967296*+(C|0),V=z*b+P,g=G*b+T,b=R*b+B,o=~~+Zt(+V),m=~~+Zt(+g),r=~~+Zt(+b),V=+Ke(+(+(o|0)-V)),g=+Ke(+(+(m|0)-g)),b=+Ke(+(+(r|0)-b)),V>g&V>b?(c=r+m|0,o=0-c|0):(c=0-o|0,g>b&&(m=c-r|0)),e[$>>2]=m,e[H>>2]=c,e[ee>>2]=0,r=o+m|0,(o|0)>0?(e[$>>2]=r,e[ee>>2]=o,e[H>>2]=0,c=0):(r=m,o=0),(r|0)<0?(m=c-r|0,e[H>>2]=m,o=o-r|0,e[ee>>2]=o,e[$>>2]=0,c=m-o|0,r=0-o|0,(o|0)<0?(e[H>>2]=c,e[$>>2]=r,e[ee>>2]=0,S=r,o=0):(S=0,c=m)):S=r,r=(S|0)<(c|0)?S:c,r=(o|0)<(r|0)?o:r,(r|0)>0&&(e[H>>2]=c-r,e[$>>2]=S-r,e[ee>>2]=o-r),r=He(E|0,C|0,f|0,d|0)|0,r=X(r|0,w()|0,n|0,l|0)|0,w()|0,r=Io(A,t,H,s+(r<<3)|0)|0,r|0){o=20;break}if(S=E,E=X(E|0,C|0,1,0)|0,c=C,C=w()|0,!((c|0)<(i|0)|(c|0)==(i|0)&S>>>0<a>>>0)){r=0,o=20;break}}return(o|0)==20?(v=ne,r|0):0}function HA(A,t,r,o){A=A|0,t=t|0,r=r|0,o=o|0;var a=0,i=0,s=0;if((r|0)==0&(o|0)==0)return a=0,i=1,we(a|0),i|0;i=A,a=t,A=1,t=0;do s=(r&1|0)==0&!0,A=He((s?1:i)|0,(s?0:a)|0,A|0,t|0)|0,t=w()|0,r=t0(r|0,o|0,1)|0,o=w()|0,i=He(i|0,a|0,i|0,a|0)|0,a=w()|0;while(!((r|0)==0&(o|0)==0));return we(t|0),A|0}function Qr(A,t,r,o){A=A|0,t=t|0,r=r|0,o=o|0;var a=0,i=0,s=0,n=0,l=0,f=0,d=0;n=v,v=v+16|0,i=n,s=U(A|0,t|0,52)|0,w()|0,s=s&15;do if(s){if(a=pt(A,t,i)|0,!a){f=+k[i>>3],l=1/+Me(+f),d=+k[26032+(s<<3)>>3],k[r>>3]=f+d,k[r+8>>3]=f-d,f=+k[i+8>>3],l=d*l,k[r+16>>3]=l+f,k[r+24>>3]=f-l;break}return s=a,v=n,s|0}else{if(a=U(A|0,t|0,45)|0,w()|0,a=a&127,a>>>0>121)return s=5,v=n,s|0;i=22128+(a<<5)|0,e[r>>2]=e[i>>2],e[r+4>>2]=e[i+4>>2],e[r+8>>2]=e[i+8>>2],e[r+12>>2]=e[i+12>>2],e[r+16>>2]=e[i+16>>2],e[r+20>>2]=e[i+20>>2],e[r+24>>2]=e[i+24>>2],e[r+28>>2]=e[i+28>>2];break}while(!1);return Gs(r,o?1.4:1.1),o=26160+(s<<3)|0,(e[o>>2]|0)==(A|0)&&(e[o+4>>2]|0)==(t|0)&&(k[r>>3]=1.5707963267948966),s=26288+(s<<3)|0,(e[s>>2]|0)==(A|0)&&(e[s+4>>2]|0)==(t|0)&&(k[r+8>>3]=-1.5707963267948966),+k[r>>3]!=1.5707963267948966&&+k[r+8>>3]!=-1.5707963267948966?(s=0,v=n,s|0):(k[r+16>>3]=3.141592653589793,k[r+24>>3]=-3.141592653589793,s=0,v=n,s|0)}function En(A,t,r,o){A=A|0,t=t|0,r=r|0,o=o|0;var a=0,i=0,s=0,n=0,l=0,f=0,d=0;f=v,v=v+48|0,s=f+32|0,i=f+40|0,n=f,Dr(s,0,0,0),l=e[s>>2]|0,s=e[s+4>>2]|0;do if(r>>>0<=15){if(a=_t(o)|0,a|0){o=n,e[o>>2]=0,e[o+4>>2]=0,e[n+8>>2]=a,e[n+12>>2]=-1,o=n+16|0,l=n+29|0,e[o>>2]=0,e[o+4>>2]=0,e[o+8>>2]=0,N[o+12>>0]=0,N[l>>0]=N[i>>0]|0,N[l+1>>0]=N[i+1>>0]|0,N[l+2>>0]=N[i+2>>0]|0;break}if(a=pA((e[t+8>>2]|0)+1|0,32)|0,a){zr(t,a),d=n,e[d>>2]=l,e[d+4>>2]=s,e[n+8>>2]=0,e[n+12>>2]=r,e[n+16>>2]=o,e[n+20>>2]=t,e[n+24>>2]=a,N[n+28>>0]=0,l=n+29|0,N[l>>0]=N[i>>0]|0,N[l+1>>0]=N[i+1>>0]|0,N[l+2>>0]=N[i+2>>0]|0;break}else{o=n,e[o>>2]=0,e[o+4>>2]=0,e[n+8>>2]=13,e[n+12>>2]=-1,o=n+16|0,l=n+29|0,e[o>>2]=0,e[o+4>>2]=0,e[o+8>>2]=0,N[o+12>>0]=0,N[l>>0]=N[i>>0]|0,N[l+1>>0]=N[i+1>>0]|0,N[l+2>>0]=N[i+2>>0]|0;break}}else l=n,e[l>>2]=0,e[l+4>>2]=0,e[n+8>>2]=4,e[n+12>>2]=-1,l=n+16|0,d=n+29|0,e[l>>2]=0,e[l+4>>2]=0,e[l+8>>2]=0,N[l+12>>0]=0,N[d>>0]=N[i>>0]|0,N[d+1>>0]=N[i+1>>0]|0,N[d+2>>0]=N[i+2>>0]|0;while(!1);Gt(n),e[A>>2]=e[n>>2],e[A+4>>2]=e[n+4>>2],e[A+8>>2]=e[n+8>>2],e[A+12>>2]=e[n+12>>2],e[A+16>>2]=e[n+16>>2],e[A+20>>2]=e[n+20>>2],e[A+24>>2]=e[n+24>>2],e[A+28>>2]=e[n+28>>2],v=f}function Gt(A){A=A|0;var t=0,r=0,o=0,a=0,i=0,s=0,n=0,l=0,f=0,d=0,m=0,c=0,g=0,b=0,S=0,B=0,E=0,C=0,T=0,P=0;if(P=v,v=v+336|0,g=P+168|0,b=P,o=A,r=e[o>>2]|0,o=e[o+4>>2]|0,(r|0)==0&(o|0)==0){v=P;return}if(t=A+28|0,N[t>>0]|0?(r=Go(r,o)|0,o=w()|0):N[t>>0]=1,T=A+20|0,!(e[e[T>>2]>>2]|0)){t=A+24|0,r=e[t>>2]|0,r|0&&te(r),C=A,e[C>>2]=0,e[C+4>>2]=0,e[A+8>>2]=0,e[T>>2]=0,e[A+12>>2]=-1,e[A+16>>2]=0,e[t>>2]=0,v=P;return}C=A+16|0,t=e[C>>2]|0,a=t&15;e:do if((r|0)==0&(o|0)==0)E=A+24|0;else{S=A+12|0,m=(a|0)==3,d=t&255,l=(a|1|0)==3,c=A+24|0,f=(a+-1|0)>>>0<3,s=(a|2|0)==3,n=b+8|0;A:for(;;){if(i=U(r|0,o|0,52)|0,w()|0,i=i&15,(i|0)==(e[S>>2]|0)){switch(d&15){case 0:case 2:case 3:{if(a=pt(r,o,g)|0,a|0){B=15;break A}if(Nr(e[T>>2]|0,e[c>>2]|0,g)|0){B=19;break A}break}default:}if(l&&(a=e[(e[T>>2]|0)+4>>2]|0,e[g>>2]=e[a>>2],e[g+4>>2]=e[a+4>>2],e[g+8>>2]=e[a+8>>2],e[g+12>>2]=e[a+12>>2],Bo(26896,g)|0)){if($r(e[(e[T>>2]|0)+4>>2]|0,i,b)|0){B=25;break}if(a=b,(e[a>>2]|0)==(r|0)&&(e[a+4>>2]|0)==(o|0)){B=29;break}}if(f){if(a=tt(r,o,g)|0,a|0){B=32;break}if(Qr(r,o,b,0)|0){B=36;break}if(s&&jo(e[T>>2]|0,e[c>>2]|0,g,b)|0){B=42;break}if(l&&qo(e[T>>2]|0,e[c>>2]|0,g,b)|0){B=42;break}}if(m){if(t=Qr(r,o,g,1)|0,a=e[c>>2]|0,t|0){B=45;break}if(kr(a,g)|0){if(Po(b,g),Do(g,e[c>>2]|0)|0){B=53;break}if(Nr(e[T>>2]|0,e[c>>2]|0,n)|0){B=53;break}if(qo(e[T>>2]|0,e[c>>2]|0,b,g)|0){B=53;break}}}}do if((i|0)<(e[S>>2]|0)){if(t=Qr(r,o,g,1)|0,a=e[c>>2]|0,t|0){B=58;break A}if(!(kr(a,g)|0)){B=73;break}if(Do(e[c>>2]|0,g)|0&&(Po(b,g),jo(e[T>>2]|0,e[c>>2]|0,b,g)|0)){B=65;break A}if(r=Fo(r,o,i+1|0,b)|0,r|0){B=67;break A}o=b,r=e[o>>2]|0,o=e[o+4>>2]|0}else B=73;while(!1);if((B|0)==73&&(B=0,r=Go(r,o)|0,o=w()|0),(r|0)==0&(o|0)==0){E=c;break e}}switch(B|0){case 15:{t=e[c>>2]|0,t|0&&te(t),B=A,e[B>>2]=0,e[B+4>>2]=0,e[T>>2]=0,e[S>>2]=-1,e[C>>2]=0,e[c>>2]=0,e[A+8>>2]=a,B=20;break}case 19:{e[A>>2]=r,e[A+4>>2]=o,B=20;break}case 25:{Be(27634,27600,470,27611);break}case 29:{e[A>>2]=r,e[A+4>>2]=o,v=P;return}case 32:{t=e[c>>2]|0,t|0&&te(t),E=A,e[E>>2]=0,e[E+4>>2]=0,e[T>>2]=0,e[S>>2]=-1,e[C>>2]=0,e[c>>2]=0,e[A+8>>2]=a,v=P;return}case 36:{Be(27634,27600,493,27611);break}case 42:{e[A>>2]=r,e[A+4>>2]=o,v=P;return}case 45:{a|0&&te(a),B=A,e[B>>2]=0,e[B+4>>2]=0,e[T>>2]=0,e[S>>2]=-1,e[C>>2]=0,e[c>>2]=0,e[A+8>>2]=t,B=55;break}case 53:{e[A>>2]=r,e[A+4>>2]=o,B=55;break}case 58:{a|0&&te(a),B=A,e[B>>2]=0,e[B+4>>2]=0,e[T>>2]=0,e[S>>2]=-1,e[C>>2]=0,e[c>>2]=0,e[A+8>>2]=t,B=71;break}case 65:{e[A>>2]=r,e[A+4>>2]=o,B=71;break}case 67:{t=e[c>>2]|0,t|0&&te(t),E=A,e[E>>2]=0,e[E+4>>2]=0,e[T>>2]=0,e[S>>2]=-1,e[C>>2]=0,e[c>>2]=0,e[A+8>>2]=r,v=P;return}}if((B|0)==20){v=P;return}else if((B|0)==55){v=P;return}else if((B|0)==71){v=P;return}}while(!1);t=e[E>>2]|0,t|0&&te(t),B=A,e[B>>2]=0,e[B+4>>2]=0,e[A+8>>2]=0,e[T>>2]=0,e[A+12>>2]=-1,e[C>>2]=0,e[E>>2]=0,v=P}function Go(A,t){A=A|0,t=t|0;var r=0,o=0,a=0,i=0,s=0,n=0,l=0,f=0,d=0,m=0;m=v,v=v+16|0,d=m,o=U(A|0,t|0,52)|0,w()|0,o=o&15,r=U(A|0,t|0,45)|0,w()|0;do if(o){for(;r=K(o+4095|0,0,52)|0,a=w()|0|t&-15728641,i=(15-o|0)*3|0,s=K(7,0,i|0)|0,n=w()|0,r=r|A|s,a=a|n,l=U(A|0,t|0,i|0)|0,w()|0,l=l&7,o=o+-1|0,!(l>>>0<6);)if(o)t=a,A=r;else{f=4;break}if((f|0)==4){r=U(r|0,a|0,45)|0,w()|0;break}return d=(l|0)==0&(Fe(r,a)|0)!=0,d=K((d?2:1)+l|0,0,i|0)|0,f=w()|0|t&~n,d=d|A&~s,we(f|0),v=m,d|0}while(!1);return r=r&127,r>>>0>120?(f=0,d=0,we(f|0),v=m,d|0):(Dr(d,0,r+1|0,0),f=e[d+4>>2]|0,d=e[d>>2]|0,we(f|0),v=m,d|0)}function $n(A,t,r,o,a,i){A=A|0,t=t|0,r=r|0,o=o|0,a=a|0,i=i|0;var s=0,n=0,l=0,f=0,d=0,m=0,c=0,g=0,b=0,S=0,B=0;B=v,v=v+160|0,m=B+80|0,n=B+64|0,c=B+112|0,S=B,En(m,A,t,r),f=m,Rr(n,e[f>>2]|0,e[f+4>>2]|0,t),f=n,l=e[f>>2]|0,f=e[f+4>>2]|0,s=e[m+8>>2]|0,g=c+4|0,e[g>>2]=e[m>>2],e[g+4>>2]=e[m+4>>2],e[g+8>>2]=e[m+8>>2],e[g+12>>2]=e[m+12>>2],e[g+16>>2]=e[m+16>>2],e[g+20>>2]=e[m+20>>2],e[g+24>>2]=e[m+24>>2],e[g+28>>2]=e[m+28>>2],g=S,e[g>>2]=l,e[g+4>>2]=f,g=S+8|0,e[g>>2]=s,A=S+12|0,t=c,r=A+36|0;do e[A>>2]=e[t>>2],A=A+4|0,t=t+4|0;while((A|0)<(r|0));if(c=S+48|0,e[c>>2]=e[n>>2],e[c+4>>2]=e[n+4>>2],e[c+8>>2]=e[n+8>>2],e[c+12>>2]=e[n+12>>2],(l|0)==0&(f|0)==0)return S=s,v=B,S|0;r=S+16|0,d=S+24|0,m=S+28|0,s=0,n=0,t=l,A=f;do{if(!((s|0)<(a|0)|(s|0)==(a|0)&n>>>0<o>>>0)){b=4;break}if(f=n,n=X(n|0,s|0,1,0)|0,s=w()|0,f=i+(f<<3)|0,e[f>>2]=t,e[f+4>>2]=A,Or(c),A=c,t=e[A>>2]|0,A=e[A+4>>2]|0,(t|0)==0&(A|0)==0){if(Gt(r),t=r,A=e[t>>2]|0,t=e[t+4>>2]|0,(A|0)==0&(t|0)==0){b=10;break}zo(A,t,e[m>>2]|0,c),A=c,t=e[A>>2]|0,A=e[A+4>>2]|0}f=S,e[f>>2]=t,e[f+4>>2]=A}while(!((t|0)==0&(A|0)==0));return(b|0)==4?(A=S+40|0,t=e[A>>2]|0,t|0&&te(t),b=S+16|0,e[b>>2]=0,e[b+4>>2]=0,e[d>>2]=0,e[S+36>>2]=0,e[m>>2]=-1,e[S+32>>2]=0,e[A>>2]=0,zo(0,0,0,c),e[S>>2]=0,e[S+4>>2]=0,e[g>>2]=0,S=14,v=B,S|0):((b|0)==10&&(e[S>>2]=0,e[S+4>>2]=0,e[g>>2]=e[d>>2]),S=e[g>>2]|0,v=B,S|0)}function Ln(A,t,r,o){A=A|0,t=t|0,r=r|0,o=o|0;var a=0,i=0,s=0,n=0,l=0,f=0,d=0,m=0,c=0,g=0;if(m=v,v=v+48|0,l=m+32|0,n=m+40|0,f=m,!(e[A>>2]|0))return d=o,e[d>>2]=0,e[d+4>>2]=0,d=0,v=m,d|0;Dr(l,0,0,0),s=l,a=e[s>>2]|0,s=e[s+4>>2]|0;do if(t>>>0>15)d=f,e[d>>2]=0,e[d+4>>2]=0,e[f+8>>2]=4,e[f+12>>2]=-1,d=f+16|0,r=f+29|0,e[d>>2]=0,e[d+4>>2]=0,e[d+8>>2]=0,N[d+12>>0]=0,N[r>>0]=N[n>>0]|0,N[r+1>>0]=N[n+1>>0]|0,N[r+2>>0]=N[n+2>>0]|0,r=4,d=9;else{if(r=_t(r)|0,r|0){l=f,e[l>>2]=0,e[l+4>>2]=0,e[f+8>>2]=r,e[f+12>>2]=-1,l=f+16|0,d=f+29|0,e[l>>2]=0,e[l+4>>2]=0,e[l+8>>2]=0,N[l+12>>0]=0,N[d>>0]=N[n>>0]|0,N[d+1>>0]=N[n+1>>0]|0,N[d+2>>0]=N[n+2>>0]|0,d=9;break}if(r=pA((e[A+8>>2]|0)+1|0,32)|0,!r){d=f,e[d>>2]=0,e[d+4>>2]=0,e[f+8>>2]=13,e[f+12>>2]=-1,d=f+16|0,r=f+29|0,e[d>>2]=0,e[d+4>>2]=0,e[d+8>>2]=0,N[d+12>>0]=0,N[r>>0]=N[n>>0]|0,N[r+1>>0]=N[n+1>>0]|0,N[r+2>>0]=N[n+2>>0]|0,r=13,d=9;break}zr(A,r),g=f,e[g>>2]=a,e[g+4>>2]=s,s=f+8|0,e[s>>2]=0,e[f+12>>2]=t,e[f+20>>2]=A,e[f+24>>2]=r,N[f+28>>0]=0,a=f+29|0,N[a>>0]=N[n>>0]|0,N[a+1>>0]=N[n+1>>0]|0,N[a+2>>0]=N[n+2>>0]|0,e[f+16>>2]=3,c=+Ns(r),c=c*+Qs(r),i=+Ke(+ +k[r>>3]),i=c/+Me(+ +Yt(+i,+ +Ke(+ +k[r+8>>3])))*6371.007180918475*6371.007180918475,a=f+12|0,r=e[a>>2]|0;e:do if((r|0)>0)do{if(No(r+-1|0,l)|0,!(i/+k[l>>3]>10))break e;g=e[a>>2]|0,r=g+-1|0,e[a>>2]=r}while((g|0)>1);while(!1);if(Gt(f),a=o,e[a>>2]=0,e[a+4>>2]=0,a=f,r=e[a>>2]|0,a=e[a+4>>2]|0,!((r|0)==0&(a|0)==0))do St(r,a,t,l)|0,n=l,A=o,n=X(e[A>>2]|0,e[A+4>>2]|0,e[n>>2]|0,e[n+4>>2]|0)|0,A=w()|0,g=o,e[g>>2]=n,e[g+4>>2]=A,Gt(f),g=f,r=e[g>>2]|0,a=e[g+4>>2]|0;while(!((r|0)==0&(a|0)==0));r=e[s>>2]|0}while(!1);return g=r,v=m,g|0}function Pt(A,t,r){A=A|0,t=t|0,r=r|0;var o=0,a=0,i=0,s=0,n=0,l=0,f=0,d=0,m=0,c=0;if(!(Bo(t,r)|0)||(t=zs(t)|0,o=+k[r>>3],a=+k[r+8>>3],a=t&a<0?a+6.283185307179586:a,c=e[A>>2]|0,(c|0)<=0))return c=0,c|0;if(m=e[A+4>>2]|0,t){t=0,d=a,r=-1,A=0;e:for(;;){for(f=A;s=+k[m+(f<<4)>>3],a=+k[m+(f<<4)+8>>3],A=(r+2|0)%(c|0)|0,i=+k[m+(A<<4)>>3],n=+k[m+(A<<4)+8>>3],s>i?(l=s,s=n):(l=i,i=s,s=a,a=n),o=o==i|o==l?o+2220446049250313e-31:o,!!(o<i|o>l);)if(r=f+1|0,(r|0)>=(c|0)){r=22;break e}else A=f,f=r,r=A;if(n=s<0?s+6.283185307179586:s,s=a<0?a+6.283185307179586:a,d=n==d|s==d?d+-2220446049250313e-31:d,l=n+(s-n)*((o-i)/(l-i)),(l<0?l+6.283185307179586:l)>d&&(t=t^1),A=f+1|0,(A|0)>=(c|0)){r=22;break}else r=f}if((r|0)==22)return t|0}else{t=0,d=a,r=-1,A=0;e:for(;;){for(f=A;s=+k[m+(f<<4)>>3],a=+k[m+(f<<4)+8>>3],A=(r+2|0)%(c|0)|0,i=+k[m+(A<<4)>>3],n=+k[m+(A<<4)+8>>3],s>i?(l=s,s=n):(l=i,i=s,s=a,a=n),o=o==i|o==l?o+2220446049250313e-31:o,!!(o<i|o>l);)if(r=f+1|0,(r|0)>=(c|0)){r=22;break e}else A=f,f=r,r=A;if(d=s==d|a==d?d+-2220446049250313e-31:d,s+(a-s)*((o-i)/(l-i))>d&&(t=t^1),A=f+1|0,(A|0)>=(c|0)){r=22;break}else r=f}if((r|0)==22)return t|0}return 0}function Uo(A,t){A=A|0,t=t|0;var r=0,o=0,a=0,i=0,s=0,n=0,l=0,f=0,d=0,m=0,c=0,g=0,b=0,S=0,B=0,E=0,C=0;if(b=e[A>>2]|0,!b){e[t>>2]=0,e[t+4>>2]=0,e[t+8>>2]=0,e[t+12>>2]=0,e[t+16>>2]=0,e[t+20>>2]=0,e[t+24>>2]=0,e[t+28>>2]=0;return}if(S=t+8|0,k[S>>3]=17976931348623157e292,B=t+24|0,k[B>>3]=17976931348623157e292,k[t>>3]=-17976931348623157e292,E=t+16|0,k[E>>3]=-17976931348623157e292,!((b|0)<=0)){for(c=e[A+4>>2]|0,f=17976931348623157e292,d=-17976931348623157e292,m=0,A=-1,i=17976931348623157e292,s=17976931348623157e292,l=-17976931348623157e292,o=-17976931348623157e292,g=0;r=+k[c+(g<<4)>>3],n=+k[c+(g<<4)+8>>3],A=A+2|0,a=+k[c+(((A|0)==(b|0)?0:A)<<4)+8>>3],r<i&&(k[S>>3]=r,i=r),n<s&&(k[B>>3]=n,s=n),r>l?k[t>>3]=r:r=l,n>o&&(k[E>>3]=n,o=n),f=n>0&n<f?n:f,d=n<0&n>d?n:d,m=m|+Ke(+(n-a))>3.141592653589793,A=g+1|0,(A|0)!=(b|0);)C=g,l=r,g=A,A=C;m&&(k[E>>3]=d,k[B>>3]=f)}}function _t(A){return A=A|0,(A>>>0<4?0:15)|0}function zr(A,t){A=A|0,t=t|0;var r=0,o=0,a=0,i=0,s=0,n=0,l=0,f=0,d=0,m=0,c=0,g=0,b=0,S=0,B=0,E=0,C=0,T=0,P=0,z=0,G=0,R=0;if(b=e[A>>2]|0,b){if(S=t+8|0,k[S>>3]=17976931348623157e292,B=t+24|0,k[B>>3]=17976931348623157e292,k[t>>3]=-17976931348623157e292,E=t+16|0,k[E>>3]=-17976931348623157e292,(b|0)>0){for(a=e[A+4>>2]|0,c=17976931348623157e292,g=-17976931348623157e292,o=0,r=-1,l=17976931348623157e292,f=17976931348623157e292,m=-17976931348623157e292,s=-17976931348623157e292,C=0;i=+k[a+(C<<4)>>3],d=+k[a+(C<<4)+8>>3],G=r+2|0,n=+k[a+(((G|0)==(b|0)?0:G)<<4)+8>>3],i<l&&(k[S>>3]=i,l=i),d<f&&(k[B>>3]=d,f=d),i>m?k[t>>3]=i:i=m,d>s&&(k[E>>3]=d,s=d),c=d>0&d<c?d:c,g=d<0&d>g?d:g,o=o|+Ke(+(d-n))>3.141592653589793,r=C+1|0,(r|0)!=(b|0);)G=C,m=i,C=r,r=G;o&&(k[E>>3]=g,k[B>>3]=c)}}else e[t>>2]=0,e[t+4>>2]=0,e[t+8>>2]=0,e[t+12>>2]=0,e[t+16>>2]=0,e[t+20>>2]=0,e[t+24>>2]=0,e[t+28>>2]=0;if(G=A+8|0,r=e[G>>2]|0,!((r|0)<=0)){z=A+12|0,P=0;do if(a=e[z>>2]|0,o=P,P=P+1|0,B=t+(P<<5)|0,E=e[a+(o<<3)>>2]|0,E){if(C=t+(P<<5)+8|0,k[C>>3]=17976931348623157e292,A=t+(P<<5)+24|0,k[A>>3]=17976931348623157e292,k[B>>3]=-17976931348623157e292,T=t+(P<<5)+16|0,k[T>>3]=-17976931348623157e292,(E|0)>0){for(b=e[a+(o<<3)+4>>2]|0,c=17976931348623157e292,g=-17976931348623157e292,a=0,o=-1,S=0,l=17976931348623157e292,f=17976931348623157e292,d=-17976931348623157e292,s=-17976931348623157e292;i=+k[b+(S<<4)>>3],m=+k[b+(S<<4)+8>>3],o=o+2|0,n=+k[b+(((o|0)==(E|0)?0:o)<<4)+8>>3],i<l&&(k[C>>3]=i,l=i),m<f&&(k[A>>3]=m,f=m),i>d?k[B>>3]=i:i=d,m>s&&(k[T>>3]=m,s=m),c=m>0&m<c?m:c,g=m<0&m>g?m:g,a=a|+Ke(+(m-n))>3.141592653589793,o=S+1|0,(o|0)!=(E|0);)R=S,S=o,d=i,o=R;a&&(k[T>>3]=g,k[A>>3]=c)}}else e[B>>2]=0,e[B+4>>2]=0,e[B+8>>2]=0,e[B+12>>2]=0,e[B+16>>2]=0,e[B+20>>2]=0,e[B+24>>2]=0,e[B+28>>2]=0,r=e[G>>2]|0;while((P|0)<(r|0))}}function Nr(A,t,r){A=A|0,t=t|0,r=r|0;var o=0,a=0,i=0;if(!(Pt(A,t,r)|0))return a=0,a|0;if(a=A+8|0,(e[a>>2]|0)<=0)return a=1,a|0;for(o=A+12|0,A=0;;){if(i=A,A=A+1|0,Pt((e[o>>2]|0)+(i<<3)|0,t+(A<<5)|0,r)|0){A=0,o=6;break}if((A|0)>=(e[a>>2]|0)){A=1,o=6;break}}return(o|0)==6?A|0:0}function jo(A,t,r,o){A=A|0,t=t|0,r=r|0,o=o|0;var a=0,i=0,s=0,n=0,l=0,f=0,d=0;if(f=v,v=v+16|0,n=f,s=r+8|0,!(Pt(A,t,s)|0))return l=0,v=f,l|0;l=A+8|0;e:do if((e[l>>2]|0)>0){for(i=A+12|0,a=0;;){if(d=a,a=a+1|0,Pt((e[i>>2]|0)+(d<<3)|0,t+(a<<5)|0,s)|0){a=0;break}if((a|0)>=(e[l>>2]|0))break e}return v=f,a|0}while(!1);if(Ut(A,t,r,o)|0)return d=0,v=f,d|0;e[n>>2]=e[r>>2],e[n+4>>2]=s,a=e[l>>2]|0;e:do if((a|0)>0)for(A=A+12|0,s=0,i=a;;){if(a=e[A>>2]|0,(e[a+(s<<3)>>2]|0)>0){if(Pt(n,o,e[a+(s<<3)+4>>2]|0)|0){a=0;break e}if(a=s+1|0,Ut((e[A>>2]|0)+(s<<3)|0,t+(a<<5)|0,r,o)|0){a=0;break e}i=e[l>>2]|0}else a=s+1|0;if((a|0)<(i|0))s=a;else{a=1;break}}else a=1;while(!1);return d=a,v=f,d|0}function Ut(A,t,r,o){A=A|0,t=t|0,r=r|0,o=o|0;var a=0,i=0,s=0,n=0,l=0,f=0,d=0,m=0,c=0,g=0,b=0,S=0,B=0,E=0,C=0,T=0,P=0,z=0,G=0,R=0,$=0;if(G=v,v=v+176|0,C=G+172|0,a=G+168|0,T=G,!(kr(t,o)|0))return A=0,v=G,A|0;if(Is(t,o,C,a),MA(T|0,r|0,168)|0,(e[r>>2]|0)>0){t=0;do R=T+8+(t<<4)+8|0,E=+vA(+k[R>>3],e[a>>2]|0),k[R>>3]=E,t=t+1|0;while((t|0)<(e[r>>2]|0))}S=+k[o>>3],B=+k[o+8>>3],E=+vA(+k[o+16>>3],e[a>>2]|0),g=+vA(+k[o+24>>3],e[a>>2]|0);e:do if((e[A>>2]|0)>0){if(o=A+4|0,a=e[T>>2]|0,(a|0)<=0){for(t=0;;)if(t=t+1|0,(t|0)>=(e[A>>2]|0)){t=0;break e}}for(r=0;;){if(t=e[o>>2]|0,c=+k[t+(r<<4)>>3],b=+vA(+k[t+(r<<4)+8>>3],e[C>>2]|0),t=e[o>>2]|0,r=r+1|0,R=(r|0)%(e[A>>2]|0)|0,i=+k[t+(R<<4)>>3],s=+vA(+k[t+(R<<4)+8>>3],e[C>>2]|0),!(c>=S)|!(i>=S)&&!(c<=B)|!(i<=B)&&!(b<=g)|!(s<=g)&&!(b>=E)|!(s>=E)){m=i-c,f=s-b,t=0;do if($=t,t=t+1|0,R=(t|0)==(a|0)?0:t,i=+k[T+8+($<<4)+8>>3],s=+k[T+8+(R<<4)+8>>3]-i,n=+k[T+8+($<<4)>>3],l=+k[T+8+(R<<4)>>3]-n,d=m*s-f*l,d!=0&&(P=b-i,z=c-n,l=(P*l-s*z)/d,!(l<0|l>1))&&(d=(m*P-f*z)/d,d>=0&d<=1)){t=1;break e}while((t|0)<(a|0))}if((r|0)>=(e[A>>2]|0)){t=0;break}}}else t=0;while(!1);return $=t,v=G,$|0}function qo(A,t,r,o){A=A|0,t=t|0,r=r|0,o=o|0;var a=0,i=0,s=0;if(Ut(A,t,r,o)|0)return i=1,i|0;if(i=A+8|0,(e[i>>2]|0)<=0)return i=0,i|0;for(a=A+12|0,A=0;;){if(s=A,A=A+1|0,Ut((e[a>>2]|0)+(s<<3)|0,t+(A<<5)|0,r,o)|0){A=1,a=6;break}if((A|0)>=(e[i>>2]|0)){A=0,a=6;break}}return(a|0)==6?A|0:0}function Tn(){return 8}function Rn(){return 16}function On(){return 168}function Fn(){return 8}function Qn(){return 16}function zn(){return 12}function Nn(){return 8}function In(A){return A=A|0,+(+((e[A>>2]|0)>>>0)+4294967296*+(e[A+4>>2]|0))}function Hn(A){A=A|0;var t=0,r=0;return r=+k[A>>3],t=+k[A+8>>3],+ +qe(+(r*r+t*t))}function Vo(A,t,r,o,a){A=A|0,t=t|0,r=r|0,o=o|0,a=a|0;var i=0,s=0,n=0,l=0,f=0,d=0,m=0,c=0;f=+k[A>>3],l=+k[t>>3]-f,n=+k[A+8>>3],s=+k[t+8>>3]-n,m=+k[r>>3],i=+k[o>>3]-m,c=+k[r+8>>3],d=+k[o+8>>3]-c,i=(i*(n-c)-(f-m)*d)/(l*d-s*i),k[a>>3]=f+l*i,k[a+8>>3]=n+s*i}function Wo(A,t){return A=A|0,t=t|0,+Ke(+(+k[A>>3]-+k[t>>3]))<11920928955078125e-23?(t=+Ke(+(+k[A+8>>3]-+k[t+8>>3]))<11920928955078125e-23,t|0):(t=0,t|0)}function Gn(A,t,r){A=A|0,t=t|0,r=r|0;var o=0,a=0,i=0;if(i=v,v=v+16|0,a=i,o=Fe(A,t)|0,(r+-1|0)>>>0>5||(o=(o|0)!=0,(r|0)==1&o))return a=-1,v=i,a|0;do if(Et(A,t,a)|0)o=-1;else if(o){o=((e[26416+(r<<2)>>2]|0)+5-(e[a>>2]|0)|0)%5|0;break}else{o=((e[26448+(r<<2)>>2]|0)+6-(e[a>>2]|0)|0)%6|0;break}while(!1);return a=o,v=i,a|0}function Et(A,t,r){A=A|0,t=t|0,r=r|0;var o=0,a=0,i=0,s=0,n=0,l=0,f=0,d=0;if(d=v,v=v+32|0,n=d+16|0,l=d,o=ut(A,t,n)|0,o|0)return r=o,v=d,r|0;i=Ro(A,t)|0,f=hA(A,t)|0,Ts(i,l),o=Rs(i,e[n>>2]|0)|0;do if(Ne(i)|0){do switch(i|0){case 4:{a=0;break}case 14:{a=1;break}case 24:{a=2;break}case 38:{a=3;break}case 49:{a=4;break}case 58:{a=5;break}case 63:{a=6;break}case 72:{a=7;break}case 83:{a=8;break}case 97:{a=9;break}case 107:{a=10;break}case 117:{a=11;break}default:Be(27634,27636,75,27645)}while(!1);if(s=e[26480+(a*24|0)+8>>2]|0,t=e[26480+(a*24|0)+16>>2]|0,A=e[n>>2]|0,(A|0)!=(e[l>>2]|0)&&(l=vr(i)|0,A=e[n>>2]|0,l|(A|0)==(t|0)&&(o=(o+1|0)%6|0)),(f|0)==3&(A|0)==(t|0)){o=(o+5|0)%6|0;break}(f|0)==5&(A|0)==(s|0)&&(o=(o+1|0)%6|0)}while(!1);return e[r>>2]=o,r=0,v=d,r|0}function CA(A,t,r,o){A=A|0,t=t|0,r=r|0,o=o|0;var a=0,i=0,s=0,n=0,l=0,f=0,d=0,m=0,c=0,g=0,b=0,S=0,B=0,E=0,C=0,T=0;if(T=v,v=v+32|0,C=T+24|0,B=T+20|0,b=T+8|0,g=T+16|0,c=T,l=(Fe(A,t)|0)==0,l=l?6:5,d=U(A|0,t|0,52)|0,w()|0,d=d&15,l>>>0<=r>>>0)return o=2,v=T,o|0;m=(d|0)==0,!m&&(S=K(7,0,(d^15)*3|0)|0,(S&A|0)==0&((w()|0)&t|0)==0)?a=r:i=4;e:do if((i|0)==4){if(a=(Fe(A,t)|0)!=0,((a?4:5)|0)<(r|0)||Et(A,t,C)|0||(i=(e[C>>2]|0)+r|0,a?a=26768+(((i|0)%5|0)<<2)|0:a=26800+(((i|0)%6|0)<<2)|0,S=e[a>>2]|0,(S|0)==7))return o=1,v=T,o|0;e[B>>2]=0,a=Je(A,t,S,B,b)|0;do if(!a){if(n=b,f=e[n>>2]|0,n=e[n+4>>2]|0,s=n>>>0<t>>>0|(n|0)==(t|0)&f>>>0<A>>>0,i=s?f:A,s=s?n:t,!m&&(m=K(7,0,(d^15)*3|0)|0,(f&m|0)==0&(n&(w()|0)|0)==0))a=r;else{if(n=(r+-1+l|0)%(l|0)|0,a=Fe(A,t)|0,(n|0)<0&&Be(27634,27636,248,27661),l=(a|0)!=0,((l?4:5)|0)<(n|0)&&Be(27634,27636,248,27661),Et(A,t,C)|0&&Be(27634,27636,248,27661),a=(e[C>>2]|0)+n|0,l?a=26768+(((a|0)%5|0)<<2)|0:a=26800+(((a|0)%6|0)<<2)|0,n=e[a>>2]|0,(n|0)==7&&Be(27634,27636,248,27661),e[g>>2]=0,a=Je(A,t,n,g,c)|0,a|0)break;f=c,l=e[f>>2]|0,f=e[f+4>>2]|0;do if(f>>>0<s>>>0|(f|0)==(s|0)&l>>>0<i>>>0){if(Fe(l,f)|0?i=zt(l,f,A,t)|0:i=e[26864+((((e[g>>2]|0)+(e[26832+(n<<2)>>2]|0)|0)%6|0)<<2)>>2]|0,a=Fe(l,f)|0,(i+-1|0)>>>0>5){a=-1,i=l,s=f;break}if(a=(a|0)!=0,(i|0)==1&a){a=-1,i=l,s=f;break}do if(Et(l,f,C)|0)a=-1;else if(a){a=((e[26416+(i<<2)>>2]|0)+5-(e[C>>2]|0)|0)%5|0;break}else{a=((e[26448+(i<<2)>>2]|0)+6-(e[C>>2]|0)|0)%6|0;break}while(!1);i=l,s=f}else a=r;while(!1);n=b,f=e[n>>2]|0,n=e[n+4>>2]|0}if((i|0)==(f|0)&(s|0)==(n|0)){if(l=(Fe(f,n)|0)!=0,l?A=zt(f,n,A,t)|0:A=e[26864+((((e[B>>2]|0)+(e[26832+(S<<2)>>2]|0)|0)%6|0)<<2)>>2]|0,a=Fe(f,n)|0,(A+-1|0)>>>0<=5&&(E=(a|0)!=0,!((A|0)==1&E)))do if(Et(f,n,C)|0)a=-1;else if(E){a=((e[26416+(A<<2)>>2]|0)+5-(e[C>>2]|0)|0)%5|0;break}else{a=((e[26448+(A<<2)>>2]|0)+6-(e[C>>2]|0)|0)%6|0;break}while(!1);else a=-1;a=a+1|0,a=(a|0)==6|l&(a|0)==5?0:a}t=s,A=i;break e}while(!1);return o=a,v=T,o|0}while(!1);return E=K(a|0,0,56)|0,C=w()|0|t&-2130706433|536870912,e[o>>2]=E|A,e[o+4>>2]=C,o=0,v=T,o|0}function Un(A,t,r){A=A|0,t=t|0,r=r|0;var o=0,a=0,i=0;return i=(Fe(A,t)|0)==0,o=CA(A,t,0,r)|0,a=(o|0)==0,i?!a||(o=CA(A,t,1,r+8|0)|0,o|0)||(o=CA(A,t,2,r+16|0)|0,o|0)||(o=CA(A,t,3,r+24|0)|0,o|0)||(o=CA(A,t,4,r+32|0)|0,o)?(i=o,i|0):CA(A,t,5,r+40|0)|0:!a||(o=CA(A,t,1,r+8|0)|0,o|0)||(o=CA(A,t,2,r+16|0)|0,o|0)||(o=CA(A,t,3,r+24|0)|0,o|0)||(o=CA(A,t,4,r+32|0)|0,o|0)?(i=o,i|0):(i=r+40|0,e[i>>2]=0,e[i+4>>2]=0,i=0,i|0)}function jn(A,t,r){A=A|0,t=t|0,r=r|0;var o=0,a=0,i=0,s=0,n=0,l=0;return l=v,v=v+192|0,a=l,i=l+168|0,s=U(A|0,t|0,56)|0,w()|0,s=s&7,n=t&-2130706433|134217728,o=ut(A,n,i)|0,o|0?(n=o,v=l,n|0):(t=U(A|0,t|0,52)|0,w()|0,t=t&15,Fe(A,n)|0?Sr(i,t,s,1,a):Mr(i,t,s,1,a),n=a+8|0,e[r>>2]=e[n>>2],e[r+4>>2]=e[n+4>>2],e[r+8>>2]=e[n+8>>2],e[r+12>>2]=e[n+12>>2],n=0,v=l,n|0)}function Yo(A,t){A=A|0,t=t|0;var r=0,o=0,a=0,i=0;return a=v,v=v+16|0,r=a,!(!0&(t&2013265920|0)==536870912)||(o=t&-2130706433|134217728,!(It(A,o)|0))?(o=0,v=a,o|0):(i=U(A|0,t|0,56)|0,w()|0,i=(CA(A,o,i&7,r)|0)==0,o=r,o=i&((e[o>>2]|0)==(A|0)?(e[o+4>>2]|0)==(t|0):0)&1,v=a,o|0)}function Zo(){return 27680}function jt(A,t,r,o){A=A|0,t=t|0,r=r|0,o=o|0;var a=0,i=0,s=0,n=0,l=0,f=0,d=0,m=0,c=0;m=v,v=v+208|0,l=m,f=m+192|0,s=cA(r,t)|0,n=f,e[n>>2]=1,e[n+4>>2]=0;e:do if(s|0){for(n=0-r|0,e[l+4>>2]=r,e[l>>2]=r,a=2,t=r,i=r;t=t+r+i|0,e[l+(a<<2)>>2]=t,t>>>0<s>>>0;)c=i,a=a+1|0,i=t,t=c;if(i=A+s+n|0,i>>>0>A>>>0){s=i,a=1,t=1;do{do if((t&3|0)!=3)if(t=a+-1|0,(e[l+(t<<2)>>2]|0)>>>0<(s-A|0)>>>0?Ir(A,r,o,a,l):Vt(A,r,o,f,a,0,l),(a|0)==1){Wt(f,1),a=0;break}else{Wt(f,t),a=1;break}else Ir(A,r,o,a,l),qt(f,2),a=a+2|0;while(!1);t=e[f>>2]|1,e[f>>2]=t,A=A+r|0}while(A>>>0<i>>>0)}else a=1,t=1;for(Vt(A,r,o,f,a,0,l),i=f+4|0;;){if((a|0)==1&(t|0)==1)if(e[i>>2]|0)d=19;else break e;else(a|0)<2?d=19:(Wt(f,2),c=a+-2|0,e[f>>2]=e[f>>2]^7,qt(f,1),Vt(A+(0-(e[l+(c<<2)>>2]|0))+n|0,r,o,f,a+-1|0,1,l),Wt(f,1),t=e[f>>2]|1,e[f>>2]=t,A=A+n|0,Vt(A,r,o,f,c,1,l),a=c);(d|0)==19&&(d=0,t=Ko(f)|0,qt(f,t),A=A+n|0,a=t+a|0,t=e[f>>2]|0)}}while(!1);v=m}function Ir(A,t,r,o,a){A=A|0,t=t|0,r=r|0,o=o|0,a=a|0;var i=0,s=0,n=0,l=0,f=0,d=0,m=0;m=v,v=v+240|0,d=m,e[d>>2]=A;e:do if((o|0)>1)for(f=0-t|0,n=A,i=o,o=1,s=A;;){if(n=n+f|0,l=i+-2|0,A=n+(0-(e[a+(l<<2)>>2]|0))|0,(VA[r&3](s,A)|0)>-1&&(VA[r&3](s,n)|0)>-1||(s=d+(o<<2)|0,(VA[r&3](A,n)|0)>-1?(e[s>>2]=A,i=i+-1|0):(e[s>>2]=n,A=n,i=l),o=o+1|0,(i|0)<=1))break e;n=A,s=e[d>>2]|0}else o=1;while(!1);Xo(t,d,o),v=m}function qt(A,t){A=A|0,t=t|0;var r=0,o=0,a=0;a=A+4|0,t>>>0>31?(o=e[a>>2]|0,e[A>>2]=o,e[a>>2]=0,t=t+-32|0,r=0):(r=e[a>>2]|0,o=e[A>>2]|0),e[A>>2]=r<<32-t|o>>>t,e[a>>2]=r>>>t}function Vt(A,t,r,o,a,i,s){A=A|0,t=t|0,r=r|0,o=o|0,a=a|0,i=i|0,s=s|0;var n=0,l=0,f=0,d=0,m=0,c=0,g=0,b=0;g=v,v=v+240|0,m=g+232|0,c=g,b=e[o>>2]|0,e[m>>2]=b,l=e[o+4>>2]|0,f=m+4|0,e[f>>2]=l,e[c>>2]=A;e:do if((b|0)!=1|(l|0)!=0&&(d=0-t|0,n=A+(0-(e[s+(a<<2)>>2]|0))|0,(VA[r&3](n,A)|0)>=1))for(o=1,i=(i|0)==0,l=n;;){if(i&(a|0)>1){if(i=A+d|0,n=e[s+(a+-2<<2)>>2]|0,(VA[r&3](i,l)|0)>-1){n=10;break e}if((VA[r&3](i+(0-n)|0,l)|0)>-1){n=10;break e}}if(i=o+1|0,e[c+(o<<2)>>2]=l,b=Ko(m)|0,qt(m,b),a=b+a|0,!((e[m>>2]|0)!=1|(e[f>>2]|0)!=0)){o=i,A=l,n=10;break e}if(A=l+(0-(e[s+(a<<2)>>2]|0))|0,(VA[r&3](A,e[c>>2]|0)|0)<1){A=l,o=i,i=0,n=9;break}else b=l,o=i,i=1,l=A,A=b}else o=1,n=9;while(!1);(n|0)==9&&(i|0)==0&&(n=10),(n|0)==10&&(Xo(t,c,o),Ir(A,t,r,a,s)),v=g}function Wt(A,t){A=A|0,t=t|0;var r=0,o=0,a=0;a=A+4|0,t>>>0>31?(o=e[A>>2]|0,e[a>>2]=o,e[A>>2]=0,t=t+-32|0,r=0):(r=e[A>>2]|0,o=e[a>>2]|0),e[a>>2]=r>>>(32-t|0)|o<<t,e[A>>2]=r<<t}function Ko(A){A=A|0;var t=0;return t=Jo((e[A>>2]|0)+-1|0)|0,t?t|0:(t=Jo(e[A+4>>2]|0)|0,((t|0)==0?0:t+32|0)|0)}function Jo(A){A=A|0;var t=0;if(A)if(A&1)A=0;else for(t=A,A=0;A=A+1|0,!(t&2);)t=t>>>1;else A=32;return A|0}function Xo(A,t,r){A=A|0,t=t|0,r=r|0;var o=0,a=0,i=0,s=0,n=0;s=v,v=v+256|0,o=s;e:do if((r|0)>=2&&(i=t+(r<<2)|0,e[i>>2]=o,A|0))for(;;){a=A>>>0<256?A:256,MA(o|0,e[t>>2]|0,a|0)|0,o=0;do n=t+(o<<2)|0,o=o+1|0,MA(e[n>>2]|0,e[t+(o<<2)>>2]|0,a|0)|0,e[n>>2]=(e[n>>2]|0)+a;while((o|0)!=(r|0));if(A=A-a|0,!A)break e;o=e[i>>2]|0}while(!1);v=s}function _A(A){return A=+A,~~+a0(+A)|0}function Ie(A){A=A|0;var t=0,r=0,o=0,a=0,i=0,s=0,n=0,l=0,f=0,d=0,m=0,c=0,g=0,b=0,S=0,B=0,E=0,C=0,T=0,P=0,z=0;z=v,v=v+16|0,c=z;do if(A>>>0<245){if(f=A>>>0<11?16:A+11&-8,A=f>>>3,m=e[6921]|0,r=m>>>A,r&3|0)return t=(r&1^1)+A|0,A=27724+(t<<1<<2)|0,r=A+8|0,o=e[r>>2]|0,a=o+8|0,i=e[a>>2]|0,(i|0)==(A|0)?e[6921]=m&~(1<<t):(e[i+12>>2]=A,e[r>>2]=i),P=t<<3,e[o+4>>2]=P|3,P=o+P+4|0,e[P>>2]=e[P>>2]|1,P=a,v=z,P|0;if(d=e[6923]|0,f>>>0>d>>>0){if(r|0)return t=2<<A,t=r<<A&(t|0-t),t=(t&0-t)+-1|0,n=t>>>12&16,t=t>>>n,r=t>>>5&8,t=t>>>r,i=t>>>2&4,t=t>>>i,A=t>>>1&2,t=t>>>A,o=t>>>1&1,o=(r|n|i|A|o)+(t>>>o)|0,t=27724+(o<<1<<2)|0,A=t+8|0,i=e[A>>2]|0,n=i+8|0,r=e[n>>2]|0,(r|0)==(t|0)?(A=m&~(1<<o),e[6921]=A):(e[r+12>>2]=t,e[A>>2]=r,A=m),P=o<<3,s=P-f|0,e[i+4>>2]=f|3,a=i+f|0,e[a+4>>2]=s|1,e[i+P>>2]=s,d|0&&(o=e[6926]|0,t=d>>>3,r=27724+(t<<1<<2)|0,t=1<<t,A&t?(A=r+8|0,t=e[A>>2]|0):(e[6921]=A|t,t=r,A=r+8|0),e[A>>2]=o,e[t+12>>2]=o,e[o+8>>2]=t,e[o+12>>2]=r),e[6923]=s,e[6926]=a,P=n,v=z,P|0;if(i=e[6922]|0,i){for(r=(i&0-i)+-1|0,a=r>>>12&16,r=r>>>a,o=r>>>5&8,r=r>>>o,s=r>>>2&4,r=r>>>s,n=r>>>1&2,r=r>>>n,l=r>>>1&1,l=e[27988+((o|a|s|n|l)+(r>>>l)<<2)>>2]|0,r=l,n=l,l=(e[l+4>>2]&-8)-f|0;A=e[r+16>>2]|0,!(!A&&(A=e[r+20>>2]|0,!A));)s=(e[A+4>>2]&-8)-f|0,a=s>>>0<l>>>0,r=A,n=a?A:n,l=a?s:l;if(s=n+f|0,s>>>0>n>>>0){a=e[n+24>>2]|0,t=e[n+12>>2]|0;do if((t|0)==(n|0)){if(A=n+20|0,t=e[A>>2]|0,!t&&(A=n+16|0,t=e[A>>2]|0,!t)){r=0;break}for(;;)if(o=t+20|0,r=e[o>>2]|0,r)t=r,A=o;else if(o=t+16|0,r=e[o>>2]|0,r)t=r,A=o;else break;e[A>>2]=0,r=t}else r=e[n+8>>2]|0,e[r+12>>2]=t,e[t+8>>2]=r,r=t;while(!1);do if(a|0){if(t=e[n+28>>2]|0,A=27988+(t<<2)|0,(n|0)==(e[A>>2]|0)){if(e[A>>2]=r,!r){e[6922]=i&~(1<<t);break}}else if(P=a+16|0,e[((e[P>>2]|0)==(n|0)?P:a+20|0)>>2]=r,!r)break;e[r+24>>2]=a,t=e[n+16>>2]|0,t|0&&(e[r+16>>2]=t,e[t+24>>2]=r),t=e[n+20>>2]|0,t|0&&(e[r+20>>2]=t,e[t+24>>2]=r)}while(!1);return l>>>0<16?(P=l+f|0,e[n+4>>2]=P|3,P=n+P+4|0,e[P>>2]=e[P>>2]|1):(e[n+4>>2]=f|3,e[s+4>>2]=l|1,e[s+l>>2]=l,d|0&&(o=e[6926]|0,t=d>>>3,r=27724+(t<<1<<2)|0,t=1<<t,t&m?(A=r+8|0,t=e[A>>2]|0):(e[6921]=t|m,t=r,A=r+8|0),e[A>>2]=o,e[t+12>>2]=o,e[o+8>>2]=t,e[o+12>>2]=r),e[6923]=l,e[6926]=s),P=n+8|0,v=z,P|0}else m=f}else m=f}else m=f}else if(A>>>0<=4294967231)if(A=A+11|0,f=A&-8,o=e[6922]|0,o){a=0-f|0,A=A>>>8,A?f>>>0>16777215?l=31:(m=(A+1048320|0)>>>16&8,S=A<<m,n=(S+520192|0)>>>16&4,S=S<<n,l=(S+245760|0)>>>16&2,l=14-(n|m|l)+(S<<l>>>15)|0,l=f>>>(l+7|0)&1|l<<1):l=0,r=e[27988+(l<<2)>>2]|0;e:do if(!r)r=0,A=0,S=61;else for(A=0,n=f<<((l|0)==31?0:25-(l>>>1)|0),i=0;;){if(s=(e[r+4>>2]&-8)-f|0,s>>>0<a>>>0)if(s)A=r,a=s;else{A=r,a=0,S=65;break e}if(S=e[r+20>>2]|0,r=e[r+16+(n>>>31<<2)>>2]|0,i=(S|0)==0|(S|0)==(r|0)?i:S,r)n=n<<1;else{r=i,S=61;break}}while(!1);if((S|0)==61){if((r|0)==0&(A|0)==0){if(A=2<<l,A=(A|0-A)&o,!A){m=f;break}m=(A&0-A)+-1|0,s=m>>>12&16,m=m>>>s,i=m>>>5&8,m=m>>>i,n=m>>>2&4,m=m>>>n,l=m>>>1&2,m=m>>>l,r=m>>>1&1,A=0,r=e[27988+((i|s|n|l|r)+(m>>>r)<<2)>>2]|0}r?S=65:(n=A,s=a)}if((S|0)==65)for(i=r;;)if(m=(e[i+4>>2]&-8)-f|0,r=m>>>0<a>>>0,a=r?m:a,A=r?i:A,r=e[i+16>>2]|0,r||(r=e[i+20>>2]|0),r)i=r;else{n=A,s=a;break}if((n|0)!=0&&s>>>0<((e[6923]|0)-f|0)>>>0&&(d=n+f|0,d>>>0>n>>>0)){i=e[n+24>>2]|0,t=e[n+12>>2]|0;do if((t|0)==(n|0)){if(A=n+20|0,t=e[A>>2]|0,!t&&(A=n+16|0,t=e[A>>2]|0,!t)){t=0;break}for(;;)if(a=t+20|0,r=e[a>>2]|0,r)t=r,A=a;else if(a=t+16|0,r=e[a>>2]|0,r)t=r,A=a;else break;e[A>>2]=0}else P=e[n+8>>2]|0,e[P+12>>2]=t,e[t+8>>2]=P;while(!1);do if(i){if(A=e[n+28>>2]|0,r=27988+(A<<2)|0,(n|0)==(e[r>>2]|0)){if(e[r>>2]=t,!t){o=o&~(1<<A),e[6922]=o;break}}else if(P=i+16|0,e[((e[P>>2]|0)==(n|0)?P:i+20|0)>>2]=t,!t)break;e[t+24>>2]=i,A=e[n+16>>2]|0,A|0&&(e[t+16>>2]=A,e[A+24>>2]=t),A=e[n+20>>2]|0,A&&(e[t+20>>2]=A,e[A+24>>2]=t)}while(!1);e:do if(s>>>0<16)P=s+f|0,e[n+4>>2]=P|3,P=n+P+4|0,e[P>>2]=e[P>>2]|1;else{if(e[n+4>>2]=f|3,e[d+4>>2]=s|1,e[d+s>>2]=s,t=s>>>3,s>>>0<256){r=27724+(t<<1<<2)|0,A=e[6921]|0,t=1<<t,A&t?(A=r+8|0,t=e[A>>2]|0):(e[6921]=A|t,t=r,A=r+8|0),e[A>>2]=d,e[t+12>>2]=d,e[d+8>>2]=t,e[d+12>>2]=r;break}if(t=s>>>8,t?s>>>0>16777215?r=31:(T=(t+1048320|0)>>>16&8,P=t<<T,C=(P+520192|0)>>>16&4,P=P<<C,r=(P+245760|0)>>>16&2,r=14-(C|T|r)+(P<<r>>>15)|0,r=s>>>(r+7|0)&1|r<<1):r=0,t=27988+(r<<2)|0,e[d+28>>2]=r,A=d+16|0,e[A+4>>2]=0,e[A>>2]=0,A=1<<r,!(o&A)){e[6922]=o|A,e[t>>2]=d,e[d+24>>2]=t,e[d+12>>2]=d,e[d+8>>2]=d;break}t=e[t>>2]|0;A:do if((e[t+4>>2]&-8|0)!=(s|0)){for(o=s<<((r|0)==31?0:25-(r>>>1)|0);r=t+16+(o>>>31<<2)|0,A=e[r>>2]|0,!!A;)if((e[A+4>>2]&-8|0)==(s|0)){t=A;break A}else o=o<<1,t=A;e[r>>2]=d,e[d+24>>2]=t,e[d+12>>2]=d,e[d+8>>2]=d;break e}while(!1);T=t+8|0,P=e[T>>2]|0,e[P+12>>2]=d,e[T>>2]=d,e[d+8>>2]=P,e[d+12>>2]=t,e[d+24>>2]=0}while(!1);return P=n+8|0,v=z,P|0}else m=f}else m=f;else m=-1;while(!1);if(r=e[6923]|0,r>>>0>=m>>>0)return t=r-m|0,A=e[6926]|0,t>>>0>15?(P=A+m|0,e[6926]=P,e[6923]=t,e[P+4>>2]=t|1,e[A+r>>2]=t,e[A+4>>2]=m|3):(e[6923]=0,e[6926]=0,e[A+4>>2]=r|3,P=A+r+4|0,e[P>>2]=e[P>>2]|1),P=A+8|0,v=z,P|0;if(s=e[6924]|0,s>>>0>m>>>0)return C=s-m|0,e[6924]=C,P=e[6927]|0,T=P+m|0,e[6927]=T,e[T+4>>2]=C|1,e[P+4>>2]=m|3,P=P+8|0,v=z,P|0;if(e[7039]|0?A=e[7041]|0:(e[7041]=4096,e[7040]=4096,e[7042]=-1,e[7043]=-1,e[7044]=0,e[7032]=0,e[7039]=c&-16^1431655768,A=4096),n=m+48|0,l=m+47|0,i=A+l|0,a=0-A|0,f=i&a,f>>>0<=m>>>0||(A=e[7031]|0,A|0&&(d=e[7029]|0,c=d+f|0,c>>>0<=d>>>0|c>>>0>A>>>0)))return P=0,v=z,P|0;e:do if(e[7032]&4)t=0,S=143;else{r=e[6927]|0;A:do if(r){for(o=28132;c=e[o>>2]|0,!(c>>>0<=r>>>0&&(c+(e[o+4>>2]|0)|0)>>>0>r>>>0);)if(A=e[o+8>>2]|0,A)o=A;else{S=128;break A}if(t=i-s&a,t>>>0<2147483647)if(A=qA(t|0)|0,(A|0)==((e[o>>2]|0)+(e[o+4>>2]|0)|0)){if((A|0)!=-1){s=t,i=A,S=145;break e}}else o=A,S=136;else t=0}else S=128;while(!1);do if((S|0)==128)if(r=qA(0)|0,(r|0)!=-1&&(t=r,g=e[7040]|0,b=g+-1|0,t=((b&t|0)==0?0:(b+t&0-g)-t|0)+f|0,g=e[7029]|0,b=t+g|0,t>>>0>m>>>0&t>>>0<2147483647)){if(c=e[7031]|0,c|0&&b>>>0<=g>>>0|b>>>0>c>>>0){t=0;break}if(A=qA(t|0)|0,(A|0)==(r|0)){s=t,i=r,S=145;break e}else o=A,S=136}else t=0;while(!1);do if((S|0)==136){if(r=0-t|0,!(n>>>0>t>>>0&(t>>>0<2147483647&(o|0)!=-1)))if((o|0)==-1){t=0;break}else{s=t,i=o,S=145;break e}if(A=e[7041]|0,A=l-t+A&0-A,A>>>0>=2147483647){s=t,i=o,S=145;break e}if((qA(A|0)|0)==-1){qA(r|0)|0,t=0;break}else{s=A+t|0,i=o,S=145;break e}}while(!1);e[7032]=e[7032]|4,S=143}while(!1);if((S|0)==143&&f>>>0<2147483647&&(C=qA(f|0)|0,b=qA(0)|0,B=b-C|0,E=B>>>0>(m+40|0)>>>0,!((C|0)==-1|E^1|C>>>0<b>>>0&((C|0)!=-1&(b|0)!=-1)^1))&&(s=E?B:t,i=C,S=145),(S|0)==145){t=(e[7029]|0)+s|0,e[7029]=t,t>>>0>(e[7030]|0)>>>0&&(e[7030]=t),l=e[6927]|0;e:do if(l){for(t=28132;;){if(A=e[t>>2]|0,r=e[t+4>>2]|0,(i|0)==(A+r|0)){S=154;break}if(o=e[t+8>>2]|0,o)t=o;else break}if((S|0)==154&&(T=t+4|0,(e[t+12>>2]&8|0)==0)&&i>>>0>l>>>0&A>>>0<=l>>>0){e[T>>2]=r+s,P=(e[6924]|0)+s|0,C=l+8|0,C=(C&7|0)==0?0:0-C&7,T=l+C|0,C=P-C|0,e[6927]=T,e[6924]=C,e[T+4>>2]=C|1,e[l+P+4>>2]=40,e[6928]=e[7043];break}for(i>>>0<(e[6925]|0)>>>0&&(e[6925]=i),r=i+s|0,t=28132;;){if((e[t>>2]|0)==(r|0)){S=162;break}if(A=e[t+8>>2]|0,A)t=A;else break}if((S|0)==162&&(e[t+12>>2]&8|0)==0){e[t>>2]=i,d=t+4|0,e[d>>2]=(e[d>>2]|0)+s,d=i+8|0,d=i+((d&7|0)==0?0:0-d&7)|0,t=r+8|0,t=r+((t&7|0)==0?0:0-t&7)|0,f=d+m|0,n=t-d-m|0,e[d+4>>2]=m|3;A:do if((l|0)==(t|0))P=(e[6924]|0)+n|0,e[6924]=P,e[6927]=f,e[f+4>>2]=P|1;else{if((e[6926]|0)==(t|0)){P=(e[6923]|0)+n|0,e[6923]=P,e[6926]=f,e[f+4>>2]=P|1,e[f+P>>2]=P;break}if(A=e[t+4>>2]|0,(A&3|0)==1){s=A&-8,o=A>>>3;t:do if(A>>>0<256)if(A=e[t+8>>2]|0,r=e[t+12>>2]|0,(r|0)==(A|0)){e[6921]=e[6921]&~(1<<o);break}else{e[A+12>>2]=r,e[r+8>>2]=A;break}else{i=e[t+24>>2]|0,A=e[t+12>>2]|0;do if((A|0)==(t|0)){if(r=t+16|0,o=r+4|0,A=e[o>>2]|0,A)r=o;else if(A=e[r>>2]|0,!A){A=0;break}for(;;)if(a=A+20|0,o=e[a>>2]|0,o)A=o,r=a;else if(a=A+16|0,o=e[a>>2]|0,o)A=o,r=a;else break;e[r>>2]=0}else P=e[t+8>>2]|0,e[P+12>>2]=A,e[A+8>>2]=P;while(!1);if(!i)break;r=e[t+28>>2]|0,o=27988+(r<<2)|0;do if((e[o>>2]|0)!=(t|0)){if(P=i+16|0,e[((e[P>>2]|0)==(t|0)?P:i+20|0)>>2]=A,!A)break t}else{if(e[o>>2]=A,A|0)break;e[6922]=e[6922]&~(1<<r);break t}while(!1);if(e[A+24>>2]=i,r=t+16|0,o=e[r>>2]|0,o|0&&(e[A+16>>2]=o,e[o+24>>2]=A),r=e[r+4>>2]|0,!r)break;e[A+20>>2]=r,e[r+24>>2]=A}while(!1);t=t+s|0,a=s+n|0}else a=n;if(t=t+4|0,e[t>>2]=e[t>>2]&-2,e[f+4>>2]=a|1,e[f+a>>2]=a,t=a>>>3,a>>>0<256){r=27724+(t<<1<<2)|0,A=e[6921]|0,t=1<<t,A&t?(A=r+8|0,t=e[A>>2]|0):(e[6921]=A|t,t=r,A=r+8|0),e[A>>2]=f,e[t+12>>2]=f,e[f+8>>2]=t,e[f+12>>2]=r;break}t=a>>>8;do if(!t)o=0;else{if(a>>>0>16777215){o=31;break}T=(t+1048320|0)>>>16&8,P=t<<T,C=(P+520192|0)>>>16&4,P=P<<C,o=(P+245760|0)>>>16&2,o=14-(C|T|o)+(P<<o>>>15)|0,o=a>>>(o+7|0)&1|o<<1}while(!1);if(t=27988+(o<<2)|0,e[f+28>>2]=o,A=f+16|0,e[A+4>>2]=0,e[A>>2]=0,A=e[6922]|0,r=1<<o,!(A&r)){e[6922]=A|r,e[t>>2]=f,e[f+24>>2]=t,e[f+12>>2]=f,e[f+8>>2]=f;break}t=e[t>>2]|0;t:do if((e[t+4>>2]&-8|0)!=(a|0)){for(o=a<<((o|0)==31?0:25-(o>>>1)|0);r=t+16+(o>>>31<<2)|0,A=e[r>>2]|0,!!A;)if((e[A+4>>2]&-8|0)==(a|0)){t=A;break t}else o=o<<1,t=A;e[r>>2]=f,e[f+24>>2]=t,e[f+12>>2]=f,e[f+8>>2]=f;break A}while(!1);T=t+8|0,P=e[T>>2]|0,e[P+12>>2]=f,e[T>>2]=f,e[f+8>>2]=P,e[f+12>>2]=t,e[f+24>>2]=0}while(!1);return P=d+8|0,v=z,P|0}for(t=28132;A=e[t>>2]|0,!(A>>>0<=l>>>0&&(P=A+(e[t+4>>2]|0)|0,P>>>0>l>>>0));)t=e[t+8>>2]|0;a=P+-47|0,A=a+8|0,A=a+((A&7|0)==0?0:0-A&7)|0,a=l+16|0,A=A>>>0<a>>>0?l:A,t=A+8|0,r=s+-40|0,C=i+8|0,C=(C&7|0)==0?0:0-C&7,T=i+C|0,C=r-C|0,e[6927]=T,e[6924]=C,e[T+4>>2]=C|1,e[i+r+4>>2]=40,e[6928]=e[7043],r=A+4|0,e[r>>2]=27,e[t>>2]=e[7033],e[t+4>>2]=e[7034],e[t+8>>2]=e[7035],e[t+12>>2]=e[7036],e[7033]=i,e[7034]=s,e[7036]=0,e[7035]=t,t=A+24|0;do T=t,t=t+4|0,e[t>>2]=7;while((T+8|0)>>>0<P>>>0);if((A|0)!=(l|0)){if(i=A-l|0,e[r>>2]=e[r>>2]&-2,e[l+4>>2]=i|1,e[A>>2]=i,t=i>>>3,i>>>0<256){r=27724+(t<<1<<2)|0,A=e[6921]|0,t=1<<t,A&t?(A=r+8|0,t=e[A>>2]|0):(e[6921]=A|t,t=r,A=r+8|0),e[A>>2]=l,e[t+12>>2]=l,e[l+8>>2]=t,e[l+12>>2]=r;break}if(t=i>>>8,t?i>>>0>16777215?o=31:(T=(t+1048320|0)>>>16&8,P=t<<T,C=(P+520192|0)>>>16&4,P=P<<C,o=(P+245760|0)>>>16&2,o=14-(C|T|o)+(P<<o>>>15)|0,o=i>>>(o+7|0)&1|o<<1):o=0,r=27988+(o<<2)|0,e[l+28>>2]=o,e[l+20>>2]=0,e[a>>2]=0,t=e[6922]|0,A=1<<o,!(t&A)){e[6922]=t|A,e[r>>2]=l,e[l+24>>2]=r,e[l+12>>2]=l,e[l+8>>2]=l;break}t=e[r>>2]|0;A:do if((e[t+4>>2]&-8|0)!=(i|0)){for(o=i<<((o|0)==31?0:25-(o>>>1)|0);r=t+16+(o>>>31<<2)|0,A=e[r>>2]|0,!!A;)if((e[A+4>>2]&-8|0)==(i|0)){t=A;break A}else o=o<<1,t=A;e[r>>2]=l,e[l+24>>2]=t,e[l+12>>2]=l,e[l+8>>2]=l;break e}while(!1);T=t+8|0,P=e[T>>2]|0,e[P+12>>2]=l,e[T>>2]=l,e[l+8>>2]=P,e[l+12>>2]=t,e[l+24>>2]=0}}else P=e[6925]|0,(P|0)==0|i>>>0<P>>>0&&(e[6925]=i),e[7033]=i,e[7034]=s,e[7036]=0,e[6930]=e[7039],e[6929]=-1,e[6934]=27724,e[6933]=27724,e[6936]=27732,e[6935]=27732,e[6938]=27740,e[6937]=27740,e[6940]=27748,e[6939]=27748,e[6942]=27756,e[6941]=27756,e[6944]=27764,e[6943]=27764,e[6946]=27772,e[6945]=27772,e[6948]=27780,e[6947]=27780,e[6950]=27788,e[6949]=27788,e[6952]=27796,e[6951]=27796,e[6954]=27804,e[6953]=27804,e[6956]=27812,e[6955]=27812,e[6958]=27820,e[6957]=27820,e[6960]=27828,e[6959]=27828,e[6962]=27836,e[6961]=27836,e[6964]=27844,e[6963]=27844,e[6966]=27852,e[6965]=27852,e[6968]=27860,e[6967]=27860,e[6970]=27868,e[6969]=27868,e[6972]=27876,e[6971]=27876,e[6974]=27884,e[6973]=27884,e[6976]=27892,e[6975]=27892,e[6978]=27900,e[6977]=27900,e[6980]=27908,e[6979]=27908,e[6982]=27916,e[6981]=27916,e[6984]=27924,e[6983]=27924,e[6986]=27932,e[6985]=27932,e[6988]=27940,e[6987]=27940,e[6990]=27948,e[6989]=27948,e[6992]=27956,e[6991]=27956,e[6994]=27964,e[6993]=27964,e[6996]=27972,e[6995]=27972,P=s+-40|0,C=i+8|0,C=(C&7|0)==0?0:0-C&7,T=i+C|0,C=P-C|0,e[6927]=T,e[6924]=C,e[T+4>>2]=C|1,e[i+P+4>>2]=40,e[6928]=e[7043];while(!1);if(t=e[6924]|0,t>>>0>m>>>0)return C=t-m|0,e[6924]=C,P=e[6927]|0,T=P+m|0,e[6927]=T,e[T+4>>2]=C|1,e[P+4>>2]=m|3,P=P+8|0,v=z,P|0}return P=Zo()|0,e[P>>2]=12,P=0,v=z,P|0}function te(A){A=A|0;var t=0,r=0,o=0,a=0,i=0,s=0,n=0,l=0;if(A){r=A+-8|0,a=e[6925]|0,A=e[A+-4>>2]|0,t=A&-8,l=r+t|0;do if(A&1)n=r,s=r;else{if(o=e[r>>2]|0,!(A&3)||(s=r+(0-o)|0,i=o+t|0,s>>>0<a>>>0))return;if((e[6926]|0)==(s|0)){if(A=l+4|0,t=e[A>>2]|0,(t&3|0)!=3){n=s,t=i;break}e[6923]=i,e[A>>2]=t&-2,e[s+4>>2]=i|1,e[s+i>>2]=i;return}if(r=o>>>3,o>>>0<256)if(A=e[s+8>>2]|0,t=e[s+12>>2]|0,(t|0)==(A|0)){e[6921]=e[6921]&~(1<<r),n=s,t=i;break}else{e[A+12>>2]=t,e[t+8>>2]=A,n=s,t=i;break}a=e[s+24>>2]|0,A=e[s+12>>2]|0;do if((A|0)==(s|0)){if(t=s+16|0,r=t+4|0,A=e[r>>2]|0,A)t=r;else if(A=e[t>>2]|0,!A){A=0;break}for(;;)if(o=A+20|0,r=e[o>>2]|0,r)A=r,t=o;else if(o=A+16|0,r=e[o>>2]|0,r)A=r,t=o;else break;e[t>>2]=0}else n=e[s+8>>2]|0,e[n+12>>2]=A,e[A+8>>2]=n;while(!1);if(a){if(t=e[s+28>>2]|0,r=27988+(t<<2)|0,(e[r>>2]|0)==(s|0)){if(e[r>>2]=A,!A){e[6922]=e[6922]&~(1<<t),n=s,t=i;break}}else if(n=a+16|0,e[((e[n>>2]|0)==(s|0)?n:a+20|0)>>2]=A,!A){n=s,t=i;break}e[A+24>>2]=a,t=s+16|0,r=e[t>>2]|0,r|0&&(e[A+16>>2]=r,e[r+24>>2]=A),t=e[t+4>>2]|0,t?(e[A+20>>2]=t,e[t+24>>2]=A,n=s,t=i):(n=s,t=i)}else n=s,t=i}while(!1);if(!(s>>>0>=l>>>0)&&(A=l+4|0,o=e[A>>2]|0,!!(o&1))){if(o&2)e[A>>2]=o&-2,e[n+4>>2]=t|1,e[s+t>>2]=t,a=t;else{if((e[6927]|0)==(l|0)){if(l=(e[6924]|0)+t|0,e[6924]=l,e[6927]=n,e[n+4>>2]=l|1,(n|0)!=(e[6926]|0))return;e[6926]=0,e[6923]=0;return}if((e[6926]|0)==(l|0)){l=(e[6923]|0)+t|0,e[6923]=l,e[6926]=s,e[n+4>>2]=l|1,e[s+l>>2]=l;return}a=(o&-8)+t|0,r=o>>>3;do if(o>>>0<256)if(t=e[l+8>>2]|0,A=e[l+12>>2]|0,(A|0)==(t|0)){e[6921]=e[6921]&~(1<<r);break}else{e[t+12>>2]=A,e[A+8>>2]=t;break}else{i=e[l+24>>2]|0,A=e[l+12>>2]|0;do if((A|0)==(l|0)){if(t=l+16|0,r=t+4|0,A=e[r>>2]|0,A)t=r;else if(A=e[t>>2]|0,!A){r=0;break}for(;;)if(o=A+20|0,r=e[o>>2]|0,r)A=r,t=o;else if(o=A+16|0,r=e[o>>2]|0,r)A=r,t=o;else break;e[t>>2]=0,r=A}else r=e[l+8>>2]|0,e[r+12>>2]=A,e[A+8>>2]=r,r=A;while(!1);if(i|0){if(A=e[l+28>>2]|0,t=27988+(A<<2)|0,(e[t>>2]|0)==(l|0)){if(e[t>>2]=r,!r){e[6922]=e[6922]&~(1<<A);break}}else if(o=i+16|0,e[((e[o>>2]|0)==(l|0)?o:i+20|0)>>2]=r,!r)break;e[r+24>>2]=i,A=l+16|0,t=e[A>>2]|0,t|0&&(e[r+16>>2]=t,e[t+24>>2]=r),A=e[A+4>>2]|0,A|0&&(e[r+20>>2]=A,e[A+24>>2]=r)}}while(!1);if(e[n+4>>2]=a|1,e[s+a>>2]=a,(n|0)==(e[6926]|0)){e[6923]=a;return}}if(A=a>>>3,a>>>0<256){r=27724+(A<<1<<2)|0,t=e[6921]|0,A=1<<A,t&A?(t=r+8|0,A=e[t>>2]|0):(e[6921]=t|A,A=r,t=r+8|0),e[t>>2]=n,e[A+12>>2]=n,e[n+8>>2]=A,e[n+12>>2]=r;return}A=a>>>8,A?a>>>0>16777215?o=31:(s=(A+1048320|0)>>>16&8,l=A<<s,i=(l+520192|0)>>>16&4,l=l<<i,o=(l+245760|0)>>>16&2,o=14-(i|s|o)+(l<<o>>>15)|0,o=a>>>(o+7|0)&1|o<<1):o=0,A=27988+(o<<2)|0,e[n+28>>2]=o,e[n+20>>2]=0,e[n+16>>2]=0,t=e[6922]|0,r=1<<o;e:do if(!(t&r))e[6922]=t|r,e[A>>2]=n,e[n+24>>2]=A,e[n+12>>2]=n,e[n+8>>2]=n;else{A=e[A>>2]|0;A:do if((e[A+4>>2]&-8|0)!=(a|0)){for(o=a<<((o|0)==31?0:25-(o>>>1)|0);r=A+16+(o>>>31<<2)|0,t=e[r>>2]|0,!!t;)if((e[t+4>>2]&-8|0)==(a|0)){A=t;break A}else o=o<<1,A=t;e[r>>2]=n,e[n+24>>2]=A,e[n+12>>2]=n,e[n+8>>2]=n;break e}while(!1);s=A+8|0,l=e[s>>2]|0,e[l+12>>2]=n,e[s>>2]=n,e[n+8>>2]=l,e[n+12>>2]=A,e[n+24>>2]=0}while(!1);if(l=(e[6929]|0)+-1|0,e[6929]=l,!(l|0)){for(A=28140;A=e[A>>2]|0,A;)A=A+8|0;e[6929]=-1}}}}function pA(A,t){A=A|0,t=t|0;var r=0;return A?(r=cA(t,A)|0,(t|A)>>>0>65535&&(r=((r>>>0)/(A>>>0)|0|0)==(t|0)?r:-1)):r=0,A=Ie(r)|0,!A||!(e[A+-4>>2]&3)||jA(A|0,0,r|0)|0,A|0}function qn(A,t){A=A|0,t=t|0;var r=0,o=0;return A?t>>>0>4294967231?(t=Zo()|0,e[t>>2]=12,t=0,t|0):(r=Vn(A+-8|0,t>>>0<11?16:t+11&-8)|0,r|0?(t=r+8|0,t|0):(r=Ie(t)|0,r?(o=e[A+-4>>2]|0,o=(o&-8)-((o&3|0)==0?8:4)|0,MA(r|0,A|0,(o>>>0<t>>>0?o:t)|0)|0,te(A),t=r,t|0):(t=0,t|0))):(t=Ie(t)|0,t|0)}function Vn(A,t){A=A|0,t=t|0;var r=0,o=0,a=0,i=0,s=0,n=0,l=0,f=0,d=0,m=0;if(d=A+4|0,m=e[d>>2]|0,r=m&-8,n=A+r|0,!(m&3))return t>>>0<256?(A=0,A|0):(r>>>0>=(t+4|0)>>>0&&(r-t|0)>>>0<=e[7041]<<1>>>0||(A=0),A|0);if(r>>>0>=t>>>0)return r=r-t|0,r>>>0<=15||(f=A+t|0,e[d>>2]=m&1|t|2,e[f+4>>2]=r|3,m=n+4|0,e[m>>2]=e[m>>2]|1,e0(f,r)),A|0;if((e[6927]|0)==(n|0))return f=(e[6924]|0)+r|0,r=f-t|0,o=A+t|0,f>>>0<=t>>>0?(A=0,A|0):(e[d>>2]=m&1|t|2,e[o+4>>2]=r|1,e[6927]=o,e[6924]=r,A|0);if((e[6926]|0)==(n|0))return o=(e[6923]|0)+r|0,o>>>0<t>>>0?(A=0,A|0):(r=o-t|0,r>>>0>15?(f=A+t|0,o=A+o|0,e[d>>2]=m&1|t|2,e[f+4>>2]=r|1,e[o>>2]=r,o=o+4|0,e[o>>2]=e[o>>2]&-2,o=f):(e[d>>2]=m&1|o|2,o=A+o+4|0,e[o>>2]=e[o>>2]|1,o=0,r=0),e[6923]=r,e[6926]=o,A|0);if(o=e[n+4>>2]|0,o&2|0||(l=(o&-8)+r|0,l>>>0<t>>>0))return A=0,A|0;f=l-t|0,a=o>>>3;do if(o>>>0<256)if(o=e[n+8>>2]|0,r=e[n+12>>2]|0,(r|0)==(o|0)){e[6921]=e[6921]&~(1<<a);break}else{e[o+12>>2]=r,e[r+8>>2]=o;break}else{s=e[n+24>>2]|0,r=e[n+12>>2]|0;do if((r|0)==(n|0)){if(o=n+16|0,a=o+4|0,r=e[a>>2]|0,r)o=a;else if(r=e[o>>2]|0,!r){a=0;break}for(;;)if(i=r+20|0,a=e[i>>2]|0,a)r=a,o=i;else if(i=r+16|0,a=e[i>>2]|0,a)r=a,o=i;else break;e[o>>2]=0,a=r}else a=e[n+8>>2]|0,e[a+12>>2]=r,e[r+8>>2]=a,a=r;while(!1);if(s|0){if(r=e[n+28>>2]|0,o=27988+(r<<2)|0,(e[o>>2]|0)==(n|0)){if(e[o>>2]=a,!a){e[6922]=e[6922]&~(1<<r);break}}else if(i=s+16|0,e[((e[i>>2]|0)==(n|0)?i:s+20|0)>>2]=a,!a)break;e[a+24>>2]=s,r=n+16|0,o=e[r>>2]|0,o|0&&(e[a+16>>2]=o,e[o+24>>2]=a),r=e[r+4>>2]|0,r|0&&(e[a+20>>2]=r,e[r+24>>2]=a)}}while(!1);return f>>>0<16?(e[d>>2]=m&1|l|2,m=A+l+4|0,e[m>>2]=e[m>>2]|1,A|0):(n=A+t|0,e[d>>2]=m&1|t|2,e[n+4>>2]=f|3,m=A+l+4|0,e[m>>2]=e[m>>2]|1,e0(n,f),A|0)}function e0(A,t){A=A|0,t=t|0;var r=0,o=0,a=0,i=0,s=0,n=0;n=A+t|0,r=e[A+4>>2]|0;do if(r&1)s=A;else{if(a=e[A>>2]|0,!(r&3))return;if(s=A+(0-a)|0,t=a+t|0,(e[6926]|0)==(s|0)){if(A=n+4|0,r=e[A>>2]|0,(r&3|0)!=3)break;e[6923]=t,e[A>>2]=r&-2,e[s+4>>2]=t|1,e[n>>2]=t;return}if(o=a>>>3,a>>>0<256)if(A=e[s+8>>2]|0,r=e[s+12>>2]|0,(r|0)==(A|0)){e[6921]=e[6921]&~(1<<o);break}else{e[A+12>>2]=r,e[r+8>>2]=A;break}i=e[s+24>>2]|0,A=e[s+12>>2]|0;do if((A|0)==(s|0)){if(r=s+16|0,o=r+4|0,A=e[o>>2]|0,A)r=o;else if(A=e[r>>2]|0,!A){A=0;break}for(;;)if(a=A+20|0,o=e[a>>2]|0,o)A=o,r=a;else if(a=A+16|0,o=e[a>>2]|0,o)A=o,r=a;else break;e[r>>2]=0}else a=e[s+8>>2]|0,e[a+12>>2]=A,e[A+8>>2]=a;while(!1);if(i){if(r=e[s+28>>2]|0,o=27988+(r<<2)|0,(e[o>>2]|0)==(s|0)){if(e[o>>2]=A,!A){e[6922]=e[6922]&~(1<<r);break}}else if(a=i+16|0,e[((e[a>>2]|0)==(s|0)?a:i+20|0)>>2]=A,!A)break;e[A+24>>2]=i,r=s+16|0,o=e[r>>2]|0,o|0&&(e[A+16>>2]=o,e[o+24>>2]=A),r=e[r+4>>2]|0,r&&(e[A+20>>2]=r,e[r+24>>2]=A)}}while(!1);if(A=n+4|0,o=e[A>>2]|0,o&2)e[A>>2]=o&-2,e[s+4>>2]=t|1,e[s+t>>2]=t,a=t;else{if((e[6927]|0)==(n|0)){if(n=(e[6924]|0)+t|0,e[6924]=n,e[6927]=s,e[s+4>>2]=n|1,(s|0)!=(e[6926]|0))return;e[6926]=0,e[6923]=0;return}if((e[6926]|0)==(n|0)){n=(e[6923]|0)+t|0,e[6923]=n,e[6926]=s,e[s+4>>2]=n|1,e[s+n>>2]=n;return}a=(o&-8)+t|0,r=o>>>3;do if(o>>>0<256)if(A=e[n+8>>2]|0,t=e[n+12>>2]|0,(t|0)==(A|0)){e[6921]=e[6921]&~(1<<r);break}else{e[A+12>>2]=t,e[t+8>>2]=A;break}else{i=e[n+24>>2]|0,t=e[n+12>>2]|0;do if((t|0)==(n|0)){if(A=n+16|0,r=A+4|0,t=e[r>>2]|0,t)A=r;else if(t=e[A>>2]|0,!t){r=0;break}for(;;)if(o=t+20|0,r=e[o>>2]|0,r)t=r,A=o;else if(o=t+16|0,r=e[o>>2]|0,r)t=r,A=o;else break;e[A>>2]=0,r=t}else r=e[n+8>>2]|0,e[r+12>>2]=t,e[t+8>>2]=r,r=t;while(!1);if(i|0){if(t=e[n+28>>2]|0,A=27988+(t<<2)|0,(e[A>>2]|0)==(n|0)){if(e[A>>2]=r,!r){e[6922]=e[6922]&~(1<<t);break}}else if(o=i+16|0,e[((e[o>>2]|0)==(n|0)?o:i+20|0)>>2]=r,!r)break;e[r+24>>2]=i,t=n+16|0,A=e[t>>2]|0,A|0&&(e[r+16>>2]=A,e[A+24>>2]=r),t=e[t+4>>2]|0,t|0&&(e[r+20>>2]=t,e[t+24>>2]=r)}}while(!1);if(e[s+4>>2]=a|1,e[s+a>>2]=a,(s|0)==(e[6926]|0)){e[6923]=a;return}}if(t=a>>>3,a>>>0<256){r=27724+(t<<1<<2)|0,A=e[6921]|0,t=1<<t,A&t?(A=r+8|0,t=e[A>>2]|0):(e[6921]=A|t,t=r,A=r+8|0),e[A>>2]=s,e[t+12>>2]=s,e[s+8>>2]=t,e[s+12>>2]=r;return}if(t=a>>>8,t?a>>>0>16777215?o=31:(i=(t+1048320|0)>>>16&8,n=t<<i,r=(n+520192|0)>>>16&4,n=n<<r,o=(n+245760|0)>>>16&2,o=14-(r|i|o)+(n<<o>>>15)|0,o=a>>>(o+7|0)&1|o<<1):o=0,t=27988+(o<<2)|0,e[s+28>>2]=o,e[s+20>>2]=0,e[s+16>>2]=0,A=e[6922]|0,r=1<<o,!(A&r)){e[6922]=A|r,e[t>>2]=s,e[s+24>>2]=t,e[s+12>>2]=s,e[s+8>>2]=s;return}t=e[t>>2]|0;e:do if((e[t+4>>2]&-8|0)!=(a|0)){for(o=a<<((o|0)==31?0:25-(o>>>1)|0);r=t+16+(o>>>31<<2)|0,A=e[r>>2]|0,!!A;)if((e[A+4>>2]&-8|0)==(a|0)){t=A;break e}else o=o<<1,t=A;e[r>>2]=s,e[s+24>>2]=t,e[s+12>>2]=s,e[s+8>>2]=s;return}while(!1);i=t+8|0,n=e[i>>2]|0,e[n+12>>2]=s,e[i>>2]=s,e[s+8>>2]=n,e[s+12>>2]=t,e[s+24>>2]=0}function X(A,t,r,o){return A=A|0,t=t|0,r=r|0,o=o|0,r=A+r>>>0,we(t+o+(r>>>0<A>>>0|0)>>>0|0),r|0|0}function Xe(A,t,r,o){return A=A|0,t=t|0,r=r|0,o=o|0,o=t-o-(r>>>0>A>>>0|0)>>>0,we(o|0),A-r>>>0|0|0}function A0(A){return A=A|0,(A?31-(RA(A^A-1)|0)|0:32)|0}function Hr(A,t,r,o,a){A=A|0,t=t|0,r=r|0,o=o|0,a=a|0;var i=0,s=0,n=0,l=0,f=0,d=0,m=0,c=0,g=0,b=0;if(d=A,l=t,f=l,s=r,c=o,n=c,!f)return i=(a|0)!=0,n?i?(e[a>>2]=A|0,e[a+4>>2]=t&0,c=0,a=0,we(c|0),a|0):(c=0,a=0,we(c|0),a|0):(i&&(e[a>>2]=(d>>>0)%(s>>>0),e[a+4>>2]=0),c=0,a=(d>>>0)/(s>>>0)>>>0,we(c|0),a|0);i=(n|0)==0;do if(s){if(!i){if(i=(RA(n|0)|0)-(RA(f|0)|0)|0,i>>>0<=31){m=i+1|0,n=31-i|0,t=i-31>>31,s=m,A=d>>>(m>>>0)&t|f<<n,t=f>>>(m>>>0)&t,i=0,n=d<<n;break}return a?(e[a>>2]=A|0,e[a+4>>2]=l|t&0,c=0,a=0,we(c|0),a|0):(c=0,a=0,we(c|0),a|0)}if(i=s-1|0,i&s|0){n=(RA(s|0)|0)+33-(RA(f|0)|0)|0,b=64-n|0,m=32-n|0,l=m>>31,g=n-32|0,t=g>>31,s=n,A=m-1>>31&f>>>(g>>>0)|(f<<m|d>>>(n>>>0))&t,t=t&f>>>(n>>>0),i=d<<b&l,n=(f<<b|d>>>(g>>>0))&l|d<<m&n-33>>31;break}return a|0&&(e[a>>2]=i&d,e[a+4>>2]=0),(s|0)==1?(g=l|t&0,b=A|0|0,we(g|0),b|0):(b=A0(s|0)|0,g=f>>>(b>>>0)|0,b=f<<32-b|d>>>(b>>>0)|0,we(g|0),b|0)}else{if(i)return a|0&&(e[a>>2]=(f>>>0)%(s>>>0),e[a+4>>2]=0),g=0,b=(f>>>0)/(s>>>0)>>>0,we(g|0),b|0;if(!d)return a|0&&(e[a>>2]=0,e[a+4>>2]=(f>>>0)%(n>>>0)),g=0,b=(f>>>0)/(n>>>0)>>>0,we(g|0),b|0;if(i=n-1|0,!(i&n))return a|0&&(e[a>>2]=A|0,e[a+4>>2]=i&f|t&0),g=0,b=f>>>((A0(n|0)|0)>>>0),we(g|0),b|0;if(i=(RA(n|0)|0)-(RA(f|0)|0)|0,i>>>0<=30){t=i+1|0,n=31-i|0,s=t,A=f<<n|d>>>(t>>>0),t=f>>>(t>>>0),i=0,n=d<<n;break}return a?(e[a>>2]=A|0,e[a+4>>2]=l|t&0,g=0,b=0,we(g|0),b|0):(g=0,b=0,we(g|0),b|0)}while(!1);if(!s)f=n,l=0,n=0;else{m=r|0|0,d=c|o&0,f=X(m|0,d|0,-1,-1)|0,r=w()|0,l=n,n=0;do o=l,l=i>>>31|l<<1,i=n|i<<1,o=A<<1|o>>>31|0,c=A>>>31|t<<1|0,Xe(f|0,r|0,o|0,c|0)|0,b=w()|0,g=b>>31|((b|0)<0?-1:0)<<1,n=g&1,A=Xe(o|0,c|0,g&m|0,(((b|0)<0?-1:0)>>31|((b|0)<0?-1:0)<<1)&d|0)|0,t=w()|0,s=s-1|0;while((s|0)!=0);f=l,l=0}return s=0,a|0&&(e[a>>2]=A,e[a+4>>2]=t),g=(i|0)>>>31|(f|s)<<1|(s<<1|i>>>31)&0|l,b=(i<<1|0)&-2|n,we(g|0),b|0}function GA(A,t,r,o){A=A|0,t=t|0,r=r|0,o=o|0;var a=0,i=0,s=0,n=0,l=0,f=0;return f=t>>31|((t|0)<0?-1:0)<<1,l=((t|0)<0?-1:0)>>31|((t|0)<0?-1:0)<<1,i=o>>31|((o|0)<0?-1:0)<<1,a=((o|0)<0?-1:0)>>31|((o|0)<0?-1:0)<<1,n=Xe(f^A|0,l^t|0,f|0,l|0)|0,s=w()|0,A=i^f,t=a^l,Xe((Hr(n,s,Xe(i^r|0,a^o|0,i|0,a|0)|0,w()|0,0)|0)^A|0,(w()|0)^t|0,A|0,t|0)|0}function Wn(A,t){A=A|0,t=t|0;var r=0,o=0,a=0,i=0;return i=A&65535,a=t&65535,r=cA(a,i)|0,o=A>>>16,A=(r>>>16)+(cA(a,o)|0)|0,a=t>>>16,t=cA(a,i)|0,we((A>>>16)+(cA(a,o)|0)+(((A&65535)+t|0)>>>16)|0),A+t<<16|r&65535|0|0}function He(A,t,r,o){A=A|0,t=t|0,r=r|0,o=o|0;var a=0,i=0;return a=A,i=r,r=Wn(a,i)|0,A=w()|0,we((cA(t,i)|0)+(cA(o,a)|0)+A|A&0|0),r|0|0|0}function UA(A,t,r,o){A=A|0,t=t|0,r=r|0,o=o|0;var a=0,i=0,s=0,n=0,l=0,f=0;return a=v,v=v+16|0,n=a|0,s=t>>31|((t|0)<0?-1:0)<<1,i=((t|0)<0?-1:0)>>31|((t|0)<0?-1:0)<<1,f=o>>31|((o|0)<0?-1:0)<<1,l=((o|0)<0?-1:0)>>31|((o|0)<0?-1:0)<<1,A=Xe(s^A|0,i^t|0,s|0,i|0)|0,t=w()|0,Hr(A,t,Xe(f^r|0,l^o|0,f|0,l|0)|0,w()|0,n)|0,o=Xe(e[n>>2]^s|0,e[n+4>>2]^i|0,s|0,i|0)|0,r=w()|0,v=a,we(r|0),o|0}function OA(A,t,r,o){A=A|0,t=t|0,r=r|0,o=o|0;var a=0,i=0;return i=v,v=v+16|0,a=i|0,Hr(A,t,r,o,a)|0,v=i,we(e[a+4>>2]|0),e[a>>2]|0|0}function t0(A,t,r){return A=A|0,t=t|0,r=r|0,(r|0)<32?(we(t>>r|0),A>>>r|(t&(1<<r)-1)<<32-r):(we(((t|0)<0?-1:0)|0),t>>r-32|0)}function U(A,t,r){return A=A|0,t=t|0,r=r|0,(r|0)<32?(we(t>>>r|0),A>>>r|(t&(1<<r)-1)<<32-r):(we(0),t>>>r-32|0)}function K(A,t,r){return A=A|0,t=t|0,r=r|0,(r|0)<32?(we(t<<r|(A&(1<<r)-1<<32-r)>>>32-r|0),A<<r):(we(A<<r-32|0),0)}function Gr(A,t,r){return A=A|0,t=t|0,r=r|0,t=RA(t)|0,(t|0)==32&&(t=t+(RA(A)|0)|0),we(0),t|0}function r0(A,t){return A=+A,t=+t,A!=A?+t:t!=t?+A:+ds(+A,+t)}function Yt(A,t){return A=+A,t=+t,A!=A?+t:t!=t?+A:+br(+A,+t)}function Zt(A){return A=+A,A>=0?+AA(A+.5):+lt(A-.5)}function MA(A,t,r){A=A|0,t=t|0,r=r|0;var o=0,a=0,i=0;if((r|0)>=8192)return hs(A|0,t|0,r|0)|0,A|0;if(i=A|0,a=A+r|0,(A&3)==(t&3)){for(;A&3;){if(!r)return i|0;N[A>>0]=N[t>>0]|0,A=A+1|0,t=t+1|0,r=r-1|0}for(r=a&-4|0,o=r-64|0;(A|0)<=(o|0);)e[A>>2]=e[t>>2],e[A+4>>2]=e[t+4>>2],e[A+8>>2]=e[t+8>>2],e[A+12>>2]=e[t+12>>2],e[A+16>>2]=e[t+16>>2],e[A+20>>2]=e[t+20>>2],e[A+24>>2]=e[t+24>>2],e[A+28>>2]=e[t+28>>2],e[A+32>>2]=e[t+32>>2],e[A+36>>2]=e[t+36>>2],e[A+40>>2]=e[t+40>>2],e[A+44>>2]=e[t+44>>2],e[A+48>>2]=e[t+48>>2],e[A+52>>2]=e[t+52>>2],e[A+56>>2]=e[t+56>>2],e[A+60>>2]=e[t+60>>2],A=A+64|0,t=t+64|0;for(;(A|0)<(r|0);)e[A>>2]=e[t>>2],A=A+4|0,t=t+4|0}else for(r=a-4|0;(A|0)<(r|0);)N[A>>0]=N[t>>0]|0,N[A+1>>0]=N[t+1>>0]|0,N[A+2>>0]=N[t+2>>0]|0,N[A+3>>0]=N[t+3>>0]|0,A=A+4|0,t=t+4|0;for(;(A|0)<(a|0);)N[A>>0]=N[t>>0]|0,A=A+1|0,t=t+1|0;return i|0}function Ur(A,t,r){A=A|0,t=t|0,r=r|0;var o=0;if((t|0)<(A|0)&(A|0)<(t+r|0)){for(o=A,t=t+r|0,A=A+r|0;(r|0)>0;)A=A-1|0,t=t-1|0,r=r-1|0,N[A>>0]=N[t>>0]|0;A=o}else MA(A,t,r)|0;return A|0}function jA(A,t,r){A=A|0,t=t|0,r=r|0;var o=0,a=0,i=0,s=0;if(i=A+r|0,t=t&255,(r|0)>=67){for(;A&3;)N[A>>0]=t,A=A+1|0;for(o=i&-4|0,s=t|t<<8|t<<16|t<<24,a=o-64|0;(A|0)<=(a|0);)e[A>>2]=s,e[A+4>>2]=s,e[A+8>>2]=s,e[A+12>>2]=s,e[A+16>>2]=s,e[A+20>>2]=s,e[A+24>>2]=s,e[A+28>>2]=s,e[A+32>>2]=s,e[A+36>>2]=s,e[A+40>>2]=s,e[A+44>>2]=s,e[A+48>>2]=s,e[A+52>>2]=s,e[A+56>>2]=s,e[A+60>>2]=s,A=A+64|0;for(;(A|0)<(o|0);)e[A>>2]=s,A=A+4|0}for(;(A|0)<(i|0);)N[A>>0]=t,A=A+1|0;return i-r|0}function a0(A){return A=+A,A>=0?+AA(A+.5):+lt(A-.5)}function qA(A){A=A|0;var t=0,r=0,o=0;return o=cs()|0,r=e[mA>>2]|0,t=r+A|0,(A|0)>0&(t|0)<(r|0)|(t|0)<0?(xs(t|0)|0,bo(12),-1):(t|0)>(o|0)&&!(gs(t|0)|0)?(bo(12),-1):(e[mA>>2]=t,r|0)}function Yn(A,t,r){return A=A|0,t=t|0,r=r|0,VA[A&3](t|0,r|0)|0}function Zn(A,t){return A=A|0,t=t|0,ms(0),0}var VA=[Zn,js,qs,Vs];return{___divdi3:GA,___muldi3:He,___remdi3:UA,___uremdi3:OA,_areNeighborCells:Ws,_bitshift64Ashr:t0,_bitshift64Lshr:U,_bitshift64Shl:K,_calloc:pA,_cellAreaKm2:Es,_cellAreaM2:$s,_cellAreaRads2:_s,_cellToBoundary:tt,_cellToCenterChild:Fo,_cellToChildPos:cn,_cellToChildren:on,_cellToChildrenSize:St,_cellToLatLng:pt,_cellToLocalIj:Bn,_cellToParent:Pr,_cellToVertex:CA,_cellToVertexes:Un,_cellsToDirectedEdge:Ys,_cellsToLinkedMultiPolygon:Ps,_childPosToCell:hn,_compactCells:sn,_constructCell:rn,_destroyLinkedMultiPolygon:Sn,_directedEdgeToBoundary:kt,_directedEdgeToCells:Js,_edgeLengthKm:kn,_edgeLengthM:Cn,_edgeLengthRads:yn,_emscripten_replace_memory:bs,_free:te,_getBaseCellNumber:Ro,_getDirectedEdgeDestination:Ks,_getDirectedEdgeOrigin:Zs,_getHexagonAreaAvgKm2:No,_getHexagonAreaAvgM2:bn,_getHexagonEdgeLengthAvgKm:vn,_getHexagonEdgeLengthAvgM:wn,_getIcosahedronFaces:Qo,_getIndexDigit:tn,_getNumCells:Ht,_getPentagons:Tr,_getRes0Cells:Fs,_getResolution:Br,_greatCircleDistanceKm:Bt,_greatCircleDistanceM:xn,_greatCircleDistanceRads:gn,_gridDisk:vo,_gridDiskDistances:wo,_gridDistance:Fr,_gridPathCells:_n,_gridPathCellsSize:Pn,_gridRing:Ss,_gridRingUnsafe:ko,_i64Add:X,_i64Subtract:Xe,_isPentagon:Fe,_isResClassIII:fn,_isValidCell:It,_isValidDirectedEdge:Eo,_isValidIndex:an,_isValidVertex:Yo,_latLngToCell:$r,_llvm_ctlz_i64:Gr,_llvm_maxnum_f64:r0,_llvm_minnum_f64:Yt,_llvm_round_f64:Zt,_localIjToCell:Dn,_malloc:Ie,_maxFaceCount:dn,_maxGridDiskSize:Cs,_maxPolygonToCellsSize:Bs,_maxPolygonToCellsSizeExperimental:Ln,_memcpy:MA,_memmove:Ur,_memset:jA,_originToDirectedEdges:Cr,_pentagonCount:mn,_polygonToCells:Ds,_polygonToCellsExperimental:$n,_readInt64AsDoubleFromPointer:In,_res0CellCount:Os,_reverseDirectedEdge:$o,_round:a0,_sbrk:qA,_sizeOfCellBoundary:On,_sizeOfCoordIJ:Nn,_sizeOfGeoLoop:Fn,_sizeOfGeoPolygon:Qn,_sizeOfH3Index:Tn,_sizeOfLatLng:Rn,_sizeOfLinkedGeoPolygon:zn,_uncompactCells:nn,_uncompactCellsSize:ln,_vertexToLatLng:jn,dynCall_iii:Yn,establishStackSpace:ks,stackAlloc:vs,stackRestore:ys,stackSave:ws}})(ss,ns,wA),af=u.___divdi3=Z.___divdi3,of=u.___muldi3=Z.___muldi3,sf=u.___remdi3=Z.___remdi3,nf=u.___uremdi3=Z.___uremdi3,lf=u._areNeighborCells=Z._areNeighborCells,ff=u._bitshift64Ashr=Z._bitshift64Ashr,uf=u._bitshift64Lshr=Z._bitshift64Lshr,pf=u._bitshift64Shl=Z._bitshift64Shl,df=u._calloc=Z._calloc,mf=u._cellAreaKm2=Z._cellAreaKm2,cf=u._cellAreaM2=Z._cellAreaM2,hf=u._cellAreaRads2=Z._cellAreaRads2,gf=u._cellToBoundary=Z._cellToBoundary,xf=u._cellToCenterChild=Z._cellToCenterChild,bf=u._cellToChildPos=Z._cellToChildPos,vf=u._cellToChildren=Z._cellToChildren,wf=u._cellToChildrenSize=Z._cellToChildrenSize,yf=u._cellToLatLng=Z._cellToLatLng,kf=u._cellToLocalIj=Z._cellToLocalIj,Cf=u._cellToParent=Z._cellToParent,Sf=u._cellToVertex=Z._cellToVertex,Mf=u._cellToVertexes=Z._cellToVertexes,Bf=u._cellsToDirectedEdge=Z._cellsToDirectedEdge,Df=u._cellsToLinkedMultiPolygon=Z._cellsToLinkedMultiPolygon,Pf=u._childPosToCell=Z._childPosToCell,_f=u._compactCells=Z._compactCells,Ef=u._constructCell=Z._constructCell,$f=u._destroyLinkedMultiPolygon=Z._destroyLinkedMultiPolygon,Lf=u._directedEdgeToBoundary=Z._directedEdgeToBoundary,Tf=u._directedEdgeToCells=Z._directedEdgeToCells,Rf=u._edgeLengthKm=Z._edgeLengthKm,Of=u._edgeLengthM=Z._edgeLengthM,Ff=u._edgeLengthRads=Z._edgeLengthRads,ls=u._emscripten_replace_memory=Z._emscripten_replace_memory,Qf=u._free=Z._free,zf=u._getBaseCellNumber=Z._getBaseCellNumber,Nf=u._getDirectedEdgeDestination=Z._getDirectedEdgeDestination,If=u._getDirectedEdgeOrigin=Z._getDirectedEdgeOrigin,Hf=u._getHexagonAreaAvgKm2=Z._getHexagonAreaAvgKm2,Gf=u._getHexagonAreaAvgM2=Z._getHexagonAreaAvgM2,Uf=u._getHexagonEdgeLengthAvgKm=Z._getHexagonEdgeLengthAvgKm,jf=u._getHexagonEdgeLengthAvgM=Z._getHexagonEdgeLengthAvgM,qf=u._getIcosahedronFaces=Z._getIcosahedronFaces,Vf=u._getIndexDigit=Z._getIndexDigit,Wf=u._getNumCells=Z._getNumCells,Yf=u._getPentagons=Z._getPentagons,Zf=u._getRes0Cells=Z._getRes0Cells,Kf=u._getResolution=Z._getResolution,Jf=u._greatCircleDistanceKm=Z._greatCircleDistanceKm,Xf=u._greatCircleDistanceM=Z._greatCircleDistanceM,eu=u._greatCircleDistanceRads=Z._greatCircleDistanceRads,Au=u._gridDisk=Z._gridDisk,tu=u._gridDiskDistances=Z._gridDiskDistances,ru=u._gridDistance=Z._gridDistance,au=u._gridPathCells=Z._gridPathCells,ou=u._gridPathCellsSize=Z._gridPathCellsSize,iu=u._gridRing=Z._gridRing,su=u._gridRingUnsafe=Z._gridRingUnsafe,nu=u._i64Add=Z._i64Add,lu=u._i64Subtract=Z._i64Subtract,fu=u._isPentagon=Z._isPentagon,uu=u._isResClassIII=Z._isResClassIII,pu=u._isValidCell=Z._isValidCell,du=u._isValidDirectedEdge=Z._isValidDirectedEdge,mu=u._isValidIndex=Z._isValidIndex,cu=u._isValidVertex=Z._isValidVertex,hu=u._latLngToCell=Z._latLngToCell,gu=u._llvm_ctlz_i64=Z._llvm_ctlz_i64,xu=u._llvm_maxnum_f64=Z._llvm_maxnum_f64,bu=u._llvm_minnum_f64=Z._llvm_minnum_f64,vu=u._llvm_round_f64=Z._llvm_round_f64,wu=u._localIjToCell=Z._localIjToCell,yu=u._malloc=Z._malloc,ku=u._maxFaceCount=Z._maxFaceCount,Cu=u._maxGridDiskSize=Z._maxGridDiskSize,Su=u._maxPolygonToCellsSize=Z._maxPolygonToCellsSize,Mu=u._maxPolygonToCellsSizeExperimental=Z._maxPolygonToCellsSizeExperimental,Bu=u._memcpy=Z._memcpy,Du=u._memmove=Z._memmove,Pu=u._memset=Z._memset,_u=u._originToDirectedEdges=Z._originToDirectedEdges,Eu=u._pentagonCount=Z._pentagonCount,$u=u._polygonToCells=Z._polygonToCells,Lu=u._polygonToCellsExperimental=Z._polygonToCellsExperimental,Tu=u._readInt64AsDoubleFromPointer=Z._readInt64AsDoubleFromPointer,Ru=u._res0CellCount=Z._res0CellCount,Ou=u._reverseDirectedEdge=Z._reverseDirectedEdge,Fu=u._round=Z._round,Qu=u._sbrk=Z._sbrk,zu=u._sizeOfCellBoundary=Z._sizeOfCellBoundary,Nu=u._sizeOfCoordIJ=Z._sizeOfCoordIJ,Iu=u._sizeOfGeoLoop=Z._sizeOfGeoLoop,Hu=u._sizeOfGeoPolygon=Z._sizeOfGeoPolygon,Gu=u._sizeOfH3Index=Z._sizeOfH3Index,Uu=u._sizeOfLatLng=Z._sizeOfLatLng,ju=u._sizeOfLinkedGeoPolygon=Z._sizeOfLinkedGeoPolygon,qu=u._uncompactCells=Z._uncompactCells,Vu=u._uncompactCellsSize=Z._uncompactCellsSize,Wu=u._vertexToLatLng=Z._vertexToLatLng,Yu=u.establishStackSpace=Z.establishStackSpace,mo=u.stackAlloc=Z.stackAlloc,fs=u.stackRestore=Z.stackRestore,us=u.stackSave=Z.stackSave,Zu=u.dynCall_iii=Z.dynCall_iii;if(u.asm=Z,u.cwrap=$e,u.setValue=ie,u.getValue=se,TA){no(TA)||(TA=D(TA));{Yi("memory initializer");var gr=function(Q){Q.byteLength&&(Q=new Uint8Array(Q)),fA.set(Q,j),u.memoryInitializerRequest&&delete u.memoryInitializerRequest.response,Zi("memory initializer")},co=function(){_(TA,gr,function(){throw"could not load memory initializer "+TA})},ho=hr(TA);if(ho)gr(ho.buffer);else if(u.memoryInitializerRequest){var go=function(){var Q=u.memoryInitializerRequest,q=Q.response;if(Q.status!==200&&Q.status!==0){var ae=hr(u.memoryInitializerRequestURL);if(ae)q=ae.buffer;else{console.warn("a problem seems to have happened with Module.memoryInitializerRequest, status: "+Q.status+", retrying "+TA),co();return}}gr(q)};u.memoryInitializerRequest.response?setTimeout(go,0):u.memoryInitializerRequest.addEventListener("load",go)}else co()}}var Ft;wt=function Q(){Ft||xr(),Ft||(wt=Q)};function xr(Q){if(Q=Q||y,XA>0||(zi(),XA>0))return;function q(){Ft||(Ft=!0,!fe&&(Ni(),Ii(),u.onRuntimeInitialized&&u.onRuntimeInitialized(),Hi()))}u.setStatus?(u.setStatus("Running..."),setTimeout(function(){setTimeout(function(){u.setStatus("")},1),q()},1)):q()}u.run=xr;function et(Q){throw u.onAbort&&u.onAbort(Q),Q+="",O(Q),Y(Q),fe=!0,"abort("+Q+"). Build with -s ASSERTIONS=1 for more info."}if(u.abort=et,u.preInit)for(typeof u.preInit=="function"&&(u.preInit=[u.preInit]);u.preInit.length>0;)u.preInit.pop()();return xr(),p})(typeof LA=="object"?LA:{}),ge="number",he=ge,dt=ge,xe=ge,be=ge,aA=ge,le=ge,al=[["sizeOfH3Index",ge],["sizeOfLatLng",ge],["sizeOfCellBoundary",ge],["sizeOfGeoLoop",ge],["sizeOfGeoPolygon",ge],["sizeOfLinkedGeoPolygon",ge],["sizeOfCoordIJ",ge],["readInt64AsDoubleFromPointer",ge],["isValidCell",dt,[xe,be]],["isValidIndex",dt,[xe,be]],["latLngToCell",he,[ge,ge,aA,le]],["cellToLatLng",he,[xe,be,le]],["cellToBoundary",he,[xe,be,le]],["maxGridDiskSize",he,[ge,le]],["gridDisk",he,[xe,be,ge,le]],["gridDiskDistances",he,[xe,be,ge,le,le]],["gridRing",he,[xe,be,ge,le]],["gridRingUnsafe",he,[xe,be,ge,le]],["maxPolygonToCellsSize",he,[le,aA,ge,le]],["polygonToCells",he,[le,aA,ge,le]],["maxPolygonToCellsSizeExperimental",he,[le,aA,ge,le]],["polygonToCellsExperimental",he,[le,aA,ge,ge,ge,le]],["cellsToLinkedMultiPolygon",he,[le,ge,le]],["destroyLinkedMultiPolygon",null,[le]],["compactCells",he,[le,le,ge,ge]],["uncompactCells",he,[le,ge,ge,le,ge,aA]],["uncompactCellsSize",he,[le,ge,ge,aA,le]],["isPentagon",dt,[xe,be]],["isResClassIII",dt,[xe,be]],["getBaseCellNumber",ge,[xe,be]],["getResolution",ge,[xe,be]],["getIndexDigit",ge,[xe,be,ge]],["constructCell",he,[ge,ge,le,le]],["maxFaceCount",he,[xe,be,le]],["getIcosahedronFaces",he,[xe,be,le]],["cellToParent",he,[xe,be,aA,le]],["cellToChildren",he,[xe,be,aA,le]],["cellToCenterChild",he,[xe,be,aA,le]],["cellToChildrenSize",he,[xe,be,aA,le]],["cellToChildPos",he,[xe,be,aA,le]],["childPosToCell",he,[ge,ge,xe,be,aA,le]],["areNeighborCells",he,[xe,be,xe,be,le]],["cellsToDirectedEdge",he,[xe,be,xe,be,le]],["getDirectedEdgeOrigin",he,[xe,be,le]],["getDirectedEdgeDestination",he,[xe,be,le]],["isValidDirectedEdge",dt,[xe,be]],["directedEdgeToCells",he,[xe,be,le]],["originToDirectedEdges",he,[xe,be,le]],["directedEdgeToBoundary",he,[xe,be,le]],["reverseDirectedEdge",he,[xe,be,le]],["gridDistance",he,[xe,be,xe,be,le]],["gridPathCells",he,[xe,be,xe,be,le]],["gridPathCellsSize",he,[xe,be,xe,be,le]],["cellToLocalIj",he,[xe,be,xe,be,ge,le]],["localIjToCell",he,[xe,be,le,ge,le]],["getHexagonAreaAvgM2",he,[aA,le]],["getHexagonAreaAvgKm2",he,[aA,le]],["getHexagonEdgeLengthAvgM",he,[aA,le]],["getHexagonEdgeLengthAvgKm",he,[aA,le]],["greatCircleDistanceM",ge,[le,le]],["greatCircleDistanceKm",ge,[le,le]],["greatCircleDistanceRads",ge,[le,le]],["cellAreaM2",he,[xe,be,le]],["cellAreaKm2",he,[xe,be,le]],["cellAreaRads2",he,[xe,be,le]],["edgeLengthM",he,[xe,be,le]],["edgeLengthKm",he,[xe,be,le]],["edgeLengthRads",he,[xe,be,le]],["getNumCells",he,[aA,le]],["getRes0Cells",he,[le]],["res0CellCount",ge],["getPentagons",he,[ge,le]],["pentagonCount",ge],["cellToVertex",he,[xe,be,ge,le]],["cellToVertexes",he,[xe,be,le]],["vertexToLatLng",he,[xe,be,le]],["isValidVertex",dt,[xe,be]]],ol=0,il=1,sl=2,nl=3,ll=4,fl=5,ul=6,pl=7,dl=8,ml=9,cl=10,hl=11,gl=12,xl=13,bl=14,vl=15,wl=16,yl=17,kl=18,Cl=19,We={};We[ol]="Success";We[il]="The operation failed but a more specific error is not available";We[sl]="Argument was outside of acceptable range";We[nl]="Latitude or longitude arguments were outside of acceptable range";We[ll]="Resolution argument was outside of acceptable range";We[fl]="Cell argument was not valid";We[ul]="Directed edge argument was not valid";We[pl]="Undirected edge argument was not valid";We[dl]="Vertex argument was not valid";We[ml]="Pentagon distortion was encountered";We[cl]="Duplicate input";We[hl]="Cell arguments were not neighbors";We[gl]="Cell arguments had incompatible resolutions";We[xl]="Memory allocation failed";We[bl]="Bounds of provided memory were insufficient";We[vl]="Mode or flags argument was not valid";We[wl]="Index argument was not valid";We[yl]="Base cell number was outside of acceptable range";We[kl]="Child indexing digits invalid";We[Cl]="Child indexing digits refer to a deleted subsequence";var Sl=1e3,Ml=1001,Bl=1002,Oa={};Oa[Sl]="Unknown unit";Oa[Ml]="Array length out of bounds";Oa[Bl]="Got unexpected null value for H3 index";var Dl="Unknown error";function Pl(p,u,h){var x=h&&"value"in h,y=new Error((p[u]||Dl)+" (code: "+u+(x?", value: "+h.value:"")+")");return y.code=u,y}function _l(p,u){var h=arguments.length===2?{value:u}:{};return Pl(We,p,h)}function D0(p){if(p!==0)throw _l(p)}var BA={};al.forEach(function(u){BA[u[0]]=LA.cwrap.apply(LA,u)});var B0=16;var sr=8;var $2=BA.sizeOfH3Index(),El=BA.sizeOfLatLng(),$l=BA.sizeOfCellBoundary(),L2=BA.sizeOfGeoPolygon(),T2=BA.sizeOfGeoLoop(),R2=BA.sizeOfLinkedGeoPolygon(),O2=BA.sizeOfCoordIJ();var F2=Math.pow(2,32)-1,Q2=Math.pow(2,31)-1;var Ll=/[^0-9a-fA-F]/;function Fa(p){if(Array.isArray(p)&&p.length===2&&Number.isInteger(p[0])&&Number.isInteger(p[1]))return p;if(typeof p!="string"||Ll.test(p))return[0,0];var u=parseInt(p.substring(0,p.length-8),B0),h=parseInt(p.substring(p.length-8),B0);return[h,u]}var z2=Math.pow(2,32);function nr(p){return Ol(LA.getValue(p,"double"))}function P0(p){return[nr(p),nr(p+sr)]}function Tl(p){return[nr(p+sr),nr(p)]}function Rl(p,u,h){for(var x=LA.getValue(p,"i32"),y=p+sr,M=[],D=u?Tl:P0,_=0;_<x*2;_+=2)M.push(D(y+sr*_));return h&&M.push(M[0]),M}function _0(p){var u=Fa(p),h=u[0],x=u[1];return!!BA.isValidCell(h,x)}function E0(p){var u=LA._malloc(El),h=Fa(p),x=h[0],y=h[1];try{return D0(BA.cellToLatLng(x,y,u)),P0(u)}finally{LA._free(u)}}function $0(p,u){var h=LA._malloc($l),x=Fa(p),y=x[0],M=x[1];try{return D0(BA.cellToBoundary(y,M,h)),Rl(h,u,u)}finally{LA._free(h)}}function Ol(p){return p*180/Math.PI}var L0={"NovaNews Crime":"https://novanews.co.za/tag/crime/","PE Express Crime":"https://novanews.co.za/peexpress/tag/crime/","Cape Towner":"https://capetowner.co.za/","Smile FM":"https://smilefm.co.za/",DFA:"https://dfa.co.za/","Rising Sun":"https://risingsunnewspapers.co.za/","Southern Courier":"https://www.citizen.co.za/southern-courier/","Ridge Times":"https://www.citizen.co.za/ridge-times/","Middelburg Observer":"https://www.citizen.co.za/middelburg-observer/","Potchefstroom Herald":"https://www.citizen.co.za/potchefstroom-herald/","Sedibeng Ster":"https://www.citizen.co.za/sedibeng-ster/","Highway Mail":"https://www.citizen.co.za/highway-mail/","Daily News":"https://dailynews.co.za/","The Mercury":"https://themercury.co.za/","The Post":"https://thepost.co.za/","Pretoria News":"https://pretorianews.co.za/","Southern Mail":"https://southernmail.co.za/","False Bay Echo":"https://falsebayecho.co.za/","Weskus Nuus":"https://novanews.co.za/weskusnuus/","St Francis Today":"https://stfrancistoday.com/","Marshall Security":"https://marshallsecurity.co.za/","Northglen News":"https://www.citizen.co.za/north-glen-news/","Bloemfontein Courant":"https://www.bloemfonteincourant.co.za/","Limpopo Chronicle":"https://www.limpopochronicle.co.za/","Taung Daily News":"https://taungdailynews.com/","The Witness":"https://witness.co.za/","People's Post":"https://novanews.co.za/peoplespost/","PE Express":"https://novanews.co.za/peexpress/",NoordkaapBulletin:"https://novanews.co.za/noordkaapbulletin/","Northern News":"https://northernnews.co.za/","Atlantic Sun":"https://atlanticsun.co.za/","Athlone News":"https://athlonenews.co.za/",Plainsman:"https://plainsman.co.za/","Constantiaberg Bulletin":"https://constantiabergbulletin.co.za/","The Star":"https://thestar.co.za/","Cape Argus":"https://capeargus.co.za/","Cape Times":"https://capetimes.co.za/","Weekend Argus":"https://weekendargus.co.za/","Daily Voice":"https://dailyvoice.co.za/",eNCA:"https://www.enca.com/",Rekord:"https://www.citizen.co.za/rekord/",Lowvelder:"https://www.citizen.co.za/lowvelder/","Zululand Observer":"https://www.citizen.co.za/zululand-observer/","Knight Security Solutions":"https://knightsecurity.co.za/crime-reports","Blue Security":"https://bluesecurity.co.za/","Accidents.co.za Robbery":"https://www.accidents.co.za/category/crime/robbery/","Accidents.co.za Murder":"https://www.accidents.co.za/category/crime/murder/","Accidents.co.za Assault":"https://www.accidents.co.za/category/crime/assault/","Fidelity Services Group":"https://fidelity-services.com/","Cape Town ETC News":"https://www.capetownetc.com/news/","Accidents.co.za Crime":"https://www.accidents.co.za/category/crime/","Cape Town News":"https://ctnews.co.za/category/crime-safety/",...Object.fromEntries(["Western Cape","Eastern Cape","Northern Cape","Limpopo","Free State","Gauteng","Mpumalanga","KwaZulu-Natal","North West"].map(p=>["IOL "+p,"https://iol.co.za/news/south-africa/"+p.toLowerCase().replaceAll(" ","-")+"/"])),"IOL Crime & Courts":"https://iol.co.za/news/crime-and-courts/","The Citizen":"https://www.citizen.co.za/news/south-africa/crime/","Gov.za":"https://www.gov.za/rss-feeds","Cape Town ETC":"https://www.capetownetc.com/","Table Talk":"https://tabletalk.co.za/",TygerBurger:"https://novanews.co.za/tygerburger/",TimesLIVE:"https://www.timeslive.co.za/news/",SAnews:"https://www.sanews.gov.za/",IOL:"https://iol.co.za/news/south-africa/","alerts.live":"https://alerts.live/"},T0='<a href="https://safetyintelligence.communitywolf.com/" target="_blank" rel="noopener noreferrer">Powered by SIA \u2197</a>',R0=p=>`<span class="${p.status==="Available"?"mint":"amber"}">${I(p.status)}</span> <small>Last successful check \xB7 ${ce(p.checked)} \xB7 Next check \xB7 ${ce(p.next)} SAST</small>`;function O0(p){return Object.entries(p?.feeds||{}).map(([u,h])=>`<div class="source-info">${Object.hasOwn(L0,u)?`<a href="${L0[u]}" target="_blank" rel="noopener noreferrer">${u==="alerts.live"?"Data: ":""}${I(u)} \u2197</a>`:I(u)} ${R0(h)}${h.matches!=null?`<small>Topic matches \xB7 ${h.matches}${h.recent!=null?" \xB7 Entries within 30 days \xB7 "+Number(h.recent):""} \xB7 Latest match \xB7 ${h.latest?WA(h.latest):"\u2014"}${h.published?" \xB7 Newest RSS item \xB7 "+WA(h.published):""}</small>`:""}</div>`).join("")}function F0(p){return`<section class="online">
 <h3>Regional monitoring</h3>
 ${ue("news","National news and regional alerts",p.settings.news)}
 <small>70 RSS feeds \xB7 All nine provinces \xB7 National and local news, police coverage and security bulletins \xB7 <a href="https://alerts.live/" target="_blank" rel="noopener noreferrer">Data: alerts.live</a> \xB7 Scheduled checks \xB7 Personal non-commercial use only</small>
 <small>Up to 30 days of named mentions across all eight topics are retained locally. Turn off to clear. Public place centres only. News notifications require separate opt-in.</small>
 <label>Authorised public RSS URL<input name="rss_url" type="url" maxlength="512" placeholder="https://example.org/feed/" value="${I(p.settings.rss_url||"")}"></label>
 <small>Only use approved HTTPS feeds without credentials or queries. Changing the URL or aliases rebuilds the mention index.</small>
 <label>Alternate place names<input name="aliases" maxlength="320" placeholder="Joziburg=Johannesburg" value="${I(p.settings.aliases||"")}"></label>
 <small>Map public landmarks, estates or alternate names to a supported suburb. Separate pairs with a semicolon. See the manual for supported places.</small>
 <details><summary>Source health</summary>${O0(p.briefing)}</details>
 <h3>Community Wolf \xB7 ${T0}</h3>
 ${z0(p.wolf)}
 ${ue("security","Private security events",p.settings.security)}
 <small>Admin action \xB7 crime_watch_za.record_signal \xB7 Up to 100 events for seven days. Disable to clear.</small>
 </section>`}function Q0(p){let{briefing:u,signals:h,admin:x}=p.data,y=p.newsArea||"all",M=[...new Set((u?.groups||[]).map(F=>F.topic))].sort(),D=M.includes(p.newsTopic)?p.newsTopic:"all",_=u?.groups.filter(F=>(y==="all"||F.area===y)&&(D==="all"||D===F.topic))||[],O=x&&h?.length?`<section><h3>Private security events</h3>
 <small>Admin only \xB7 SAST \xB7 Unverified \xB7 Separate from incident counts</small>
 <div class="scroll">${h.map(F=>`<div class="digest"><b>${I(F.kind.replace("_"," "))}</b><span>${I(F.source)}</span><small>${ce(F.time)}</small></div>`).join("")}</div></section>`:"";if(!u)return O;let Y=F=>{let oe=_.filter(W=>W.sources.includes("alerts.live")===F);return`<div><h3>${F?"Regional alerts \xB7 Last seen":"News topics \xB7 Published"}</h3>
 <small>Up to 30 days \xB7 SAST</small>
 <div class="scroll">${oe.map(W=>`<div class="digest"><b>${I(W.topic)} \xD7 ${Number(W.count)}${W.residential?" \xB7 Possible residential":""}</b><span>${W.place?I(W.place)+" \xB7 ":""}${I(W.area)}</span><small>${I(W.sources.join(" + "))}${W.sources.length>1?W.count>1?" \xB7 Distinct headlines across outlets":" \xB7 Shared coverage":""}${W.follow_up?" \xB7 Possible follow-up":""} \xB7 ${ce(W.latest)}${de()-W.latest>ke?" \xB7 delayed":""}</small></div>`).join("")||"<p>No matching items in this snapshot</p>"}</div></div>`};return`<section class="online briefing"><div><h3>Regional monitoring</h3><small>Unverified topic matches \xB7 Independent of watch and incident filters</small></div>
 <div class="split">${me("newsTopic","News topic",{all:"All topics",...eA(M)},D)}${me("newsArea","Province mentioned",{all:"All regions",...eA([...u.regions,"Unspecified"])},y)}</div>
 <div class="split">${Y(!1)}${Y(!0)}</div>
 <small>Counts can overlap. Publication and last seen times may differ from occurrence. Follow local authorities for safety advice.</small>
 <details class="health"><summary>Source health \xB7 ${Object.values(u.feeds).filter(F=>F.status==="Available").length}/${Object.keys(u.feeds).length} \xB7 <a href="https://alerts.live/" target="_blank" rel="noopener noreferrer">Data: alerts.live</a></summary>${O0(u)}</details></section>${O}`}var z0=p=>`<div class="source-info">${p?I(p.place)+" \xB7 "+R0(p):"Disabled"}</div><small>Devices &amp; services \u2192 Crime Watch ZA \u2192 Reconfigure</small>
 <small>Partner key required. Only the chosen public place centre is sent daily and at startup. Provider charges may apply.</small>`;function N0(p){return Object.entries(p?.cells||{}).map(([u,h])=>[u,h.value,h.computed]).filter(([u,h])=>{if(!_0(u)||!Number.isFinite(h)||h<0||h>1)return!1;let[x,y]=E0(u);return x>=-35&&x<=-22&&y>=16&&y<=33.1})}function I0(p){let u=N0(p);return`<strong>Community Wolf \xB7 ${T0}</strong>${z0(p)}
 ${u.length?`<div class="scorekey">0 <i></i> 1 \xB7 SIA safetyScore \xB7 ${u.length} ${u.length===1?"cell":"cells"} \xB7 Oldest score \xB7 ${WA(Math.min(...u.map(h=>h[2])))}</div><small>Area model scores only. Blank cells have no usable score. Select a cell for its value and model date.</small>`:"<small>No usable area scores</small>"}`}function H0(p,u){let h=N0(u).map(([x,y,M])=>L.polygon($0(x),{weight:2,color:"#edf3ff",fillColor:`hsl(${213+69*y},75%,${36+34*y}%)`,fillOpacity:.82,bubblingMouseEvents:!1}).bindPopup(`Community Wolf \xB7 SIA safetyScore \xB7 ${y}<br>Computed \xB7 ${ce(M)} SAST \xB7 ${WA(M)}`).addTo(p));h.length&&p.fitBounds(L.featureGroup(h).getBounds(),{padding:[20,20],maxZoom:16,animate:!1})}var G0=Object.fromEntries(`Overview|Oorsig
Monitoring status|Moniteringstatus
Background GPS|Agtergrond-GPS
RSS connected|RSS verbind
Notifications|Kennisgewings
Selected watch|Gekose waggebied
Multiple sources|Verskeie bronne
Older only|Slegs ouer berigte
Limited|Beperk
Home briefing|Tuisoorsig
Last 24 hours|Laaste 24 uur
Last 7 days|Laaste 7 dae
Previous period|Vorige tydperk
Overnight|Oornag
Most reported|Meeste aangemeld
Travel and household|Reis en huishouding
Follow phone|Volg foon
Accuracy circle|Akkuraatheidsirkel
Legend|Sleutel
Radar sweep|Radarsveeg
Test GPS alert|Toets GPS-waarskuwing
Topic notifications|Onderwerpkennisgewings
Briefings and diagnostics|Oorsigte en diagnostiek
Primary phone topics|Prim\xEAre foononderwerpe
Additional fixed area topics|Bykomende vastegebiedonderwerpe
Critical priority|Kritieke prioriteit
Travel radius|Reisradius
Automatic travel radius|Outomatiese reisradius
Alert history|Waarskuwingsgeskiedenis
High contrast|Ho\xEB kontras
Dashboard views|Paneelaansigte
Jump to setting|Spring na instelling
Map|Kaart
List|Lys
Stats|Syfers
Areas|Gebiede
Reset filters|Stel filters terug
Filters|Filters
Report filters|Verslagfilters
Back to watch|Terug na waggebied
News mentions|Nuusverwysings
Latest news by place|Jongste nuus per plek
Publication time|Publikasietyd
Published within 30 days|Binne 30 dae gepubliseer
Timed reports|Verslae met tyd
Report details|Verslagbesonderhede
Coverage and sources|Dekking en bronne
Unverified reports only|Slegs onbevestigde verslae
Archive details|Argiefbesonderhede
Map options|Kaartopsies
Guided setup|Begeleide opstelling
Local news alerts|Plaaslike nuuswaarskuwings
Break-in mentions|Inbraakverwysings
Robbery mentions|Roofverwysings
Monitoring area news coverage|Nuusdekking in die moniteringsgebied
Archive pace|Argieftempo
Send test notification|Stuur toetskennisgewing
Overview widgets|Oorsiglegstukke
Compact mobile spacing|Kompakte mobiele spasi\xEBring
Review setup|Gaan opstelling na
Apply setup|Pas opstelling toe
No local news matches|Geen plaaslike nuus gevind
Single-source coverage|Een nuusbron
Multiple sources reporting|Verskeie nuusbronne
Older local coverage|Ouer plaaslike nuus
Edit monitoring area|Wysig moniteringsgebied
Set monitoring area|Stel moniteringsgebied
Save monitoring area|Stoor moniteringsgebied
Clear monitoring area|Verwyder moniteringsgebied
Monitoring area|Moniteringsgebied
View coverage|Wys dekking
Place and province|Plek en provinsie
Local break-in check|Plaaslike inbraakkontrole
Other places within|Ander plekke binne
Choose a public town or suburb to check local coverage.|Kies \u2019n dorp of voorstad om plaaslike dekking na te gaan.
Search offline for a town or suburb. Your choice is shared with authorised dashboard users.|Soek vanlyn na \u2019n dorp of voorstad. Jou keuse word met gemagtigde gebruikers gedeel.
View only \xB7 Does not change Home, watch alerts or Near me.|Slegs vir besigtiging \xB7 Verander nie Tuis, waarskuwings of Naby my nie.
Home Assistant \xB7 Native|Home Assistant \xB7 Eie tema
Midnight black \xB7 OLED|Middernagswart \xB7 OLED
Custom colours|Pasgemaakte kleure
Background|Agtergrond
Panels|Panele
Text|Teks
Accent|Aksent
Hide filters|Versteek filters
Show filters|Wys filters
Remember filters on this browser|Onthou filters in di\xE9 blaaier
Remember phone and radius on this browser|Onthou foon en radius in di\xE9 blaaier
Open in Near me|Maak Naby my oop
GPS tracker|GPS-toestel
Background GPS monitoring|GPS-monitering in die agtergrond
Send proximity alerts|Stuur nabyheidswaarskuwings
Authorised public RSS URL|Goedgekeurde openbare RSS-adres
Alternate place names|Alternatiewe plekname
Reports and news timeline|Tydlyn van verslae en nuus
Refresh news|Verfris nuus
Compare police districts|Vergelyk polisiedistrikte
Compare suburbs|Vergelyk voorstede
Choose another district|Kies \u2019n ander distrik
Close comparison|Sluit vergelyking
Rolling 12 months|Afgelope 12 maande
Residential burglary heatmap|Hittekaart van huisbrake
Residential burglaries \xB7 SAPS|Huisbrake \xB7 SAPD
Place labels|Plekname
Roads|Paaie
Urban areas|Stedelike gebiede
Home robbery|Huisroof
Serious crime|Ernstige misdaad
Kidnapping|Ontvoering
Shooting|Skietery
Home invasion / robbery|Huisinval / huisroof
Named places only|Slegs genoemde plekke
Home and armed robberies are included in robbery mentions.|Huisroof en gewapende roof is by roofverwysings ingesluit.
Only named places are included. Public feeds can miss reports. Home invasions are grouped with home robberies.|Net genoemde plekke word ingesluit. Openbare bronne kan verslae mis. Huisinvalle word by huisroof ingesluit.
News by place|Nuus volgens plek
Map break-in mentions|Wys inbraakvermeldings op kaart
News map filter|Nuuskaartfilter
All news topics|Alle nuusonderwerpe
Break-ins with a reported date|Inbrake met \u2019n aangemelde datum
Possible residential break-ins|Moontlike huisbrake
IncidentWatch weekly summary|IncidentWatch-weekopsomming
News topic|Nuusonderwerp
All topics|Alle onderwerpe
Source health|Bronstatus
Latest match|Jongste ooreenkoms
Newest RSS item|Nuutste RSS-item
Topic matches|Onderwerptreffers
Date only|Slegs datum
Unavailable sources|Onbeskikbare bronne
Data source unavailable|Databron onbeskikbaar
Latest matching report|Jongste ooreenstemmende verslag
Recent reports available|Onlangse verslae beskikbaar
Limited reporting coverage|Beperkte verslagdekking
Outdated data|Verouderde data
Insufficient information|Onvoldoende inligting
No matches for these filters|Geen treffers vir hierdie filters nie
Timed reports|Verslae met tye
Timed reports only|Slegs verslae met tye
Coverage cannot establish safety|Dekking kan nie veiligheid bepaal nie
Break-in mentions|Verwysings na inbrake
Possible residential|Moontlike woninginbrake
RSS feeds available|RSS-voere beskikbaar
Historical shading|Historiese inkleuring
Hotspots by province|Brandpunte per provinsie
Recorded counts|Aangetekende getalle
Latest district quarter|Nuutste distrikskwartaal
Seasonal comparison|Seisoensvergelyking
Date-only reports|Verslae sonder tye
Matching dates|Ooreenstemmende datums
Calendar days including today|Kalenderdae insluitend vandag
Unknown time|Onbekende tyd
Oldest score|Oudste telling
Regional monitoring|Streekmonitering
National news and regional alerts|Nasionale nuus en streekwaarskuwings
Personal non-commercial use only|Slegs persoonlike niekommersi\xEBle gebruik
Hourly|Uurliks
Private security events|Privaat sekuriteitsgebeure
Province mentioned|Provinsie genoem
All regions|Alle streke
Unspecified|Ongespesifiseer
Regional alerts|Streekwaarskuwings
News topics|Nuusonderwerpe
Last seen|Laas gesien
Published|Gepubliseer
Up to 7 days|Tot 7 dae
Up to 30 days|Tot 30 dae
No matching items in this snapshot|Geen ooreenstemmende items beskikbaar nie
Area scores|Gebiedtellings
No usable area scores|Geen bruikbare gebiedtellings nie
Quarter change|Kwartaalverandering
Annual change|Jaarverandering
Four quarters|Vier kwartale
Selected quarter|Gekose kwartaal
Districts reporting|Distrikte met data
Partial|Gedeeltelik
Unverified topic matches|Onbevestigde onderwerpe
Independent of watch and incident filters|Onafhanklik van waggebied- en voorvalfilters
Counts can overlap. Publication and last seen times may differ from occurrence. Follow local authorities for safety advice.|Getalle kan oorvleuel. Tye kan van die voorval verskil. Volg die plaaslike owerhede se veiligheidsraad.
Crime Map|Misdaadkaart
Crime map|Misdaadkaart
Incidents|Voorvalle
Statistics|Statistiek
My Watch Areas|My waggebiede
Settings|Instellings
Live Intelligence|Aktuele inligting
Live|Nou
Publication window|Publikasietydperk
Source performance|Bronprestasie
Discovery and freshness|Ontdekking en tydigheid
Timeline|Tydlyn
Today|Vandag
Yesterday|Gister
Previous 7 days|Vorige 7 dae
Previous 30 days|Vorige 30 dae
Private bulletins|Privaat berigte
Neighbourhood monitoring|Buurtmonitering
Local only|Slegs plaaslik
Quick report|Vinnige verslag
Add report|Voeg verslag by
Watch|Waggebied
Home|Tuis
Period|Tydperk
24 hours|24 uur
7 days|7 dae
30 days|30 dae
90 days|90 dae
365 days|365 dae
Category|Kategorie
Severity|Erns
All categories|Alle kategorie\xEB
All levels|Alle vlakke
All reports|Alle verslae
Near me|Naby my
Unrated|Ongegradeer
Automatic incident feeds|Outomatiese voorvalvoere
FORGE Map news reports|FORGE Map-nuusverslae
Checks every six hours. Selected reports only. No specific break-in coverage.|Kontroleer elke ses uur. Slegs gekeurde verslae. Geen spesifieke inbraakdekking nie.
Authorised HTTPS watch feed|Gemagtigde HTTPS-wagvoer
Optional public JSON or GeoJSON file. Permission required. No keys or private links. Checks every 15 minutes.|Opsionele openbare JSON- of GeoJSON-l\xEAer. Toestemming vereis. Geen sleutels of privaat skakels nie. Kontroleer elke 15 minute.
Display only|Slegs vir vertoon
No alerts|Geen waarskuwings nie
No phone or watch coordinates sent|Geen foon- of wagko\xF6rdinate word gestuur nie
Clear a source to remove its snapshot|Verwyder \u2019n bron om sy data uit te vee
Report source|Verslagbron
All sources|Alle bronne
Partial coverage|Gedeeltelike dekking
Missing reports do not mean an area is safe.|Ontbrekende verslae beteken nie \u2019n gebied is veilig nie.
News reports are unclassified. Local break-ins may be missing.|Nuusverslae is ongeklassifiseer. Plaaslike inbrake kan ontbreek.
Reports may be missing. This does not establish safety.|Verslae kan ontbreek. Dit bewys nie veiligheid nie.
Historical district statistics|Historiese distrikstatistiek
South African crime statistics|Suid-Afrikaanse misdaadstatistiek
Historical comparisons only|Slegs historiese vergelykings
No incident pins|Geen voorvalmerkers
Show older matches|Wys ouer resultate
Source location uncertainty|Liggingonsekerheid van bron
Approximate time|Benaderde tyd
News report|Nuusverslag
Crime & Security|Misdaad en sekuriteit
Authorised watch snapshot|Gemagtigde wagdata
Rounded point. The incident may fall outside your radius. Offence and severity are unclassified.|Afgeronde punt. Die voorval kan buite jou radius val. Oortreding en erns is ongeklassifiseer.
Latest incident|Jongste voorval
Last successful check|Laaste geslaagde kontrole
Next check|Volgende kontrole
FORGE Map by province|FORGE Map per provinsie
Full snapshot before filters|Volledige bron voor filters
Accepted reports and latest occurrence|Aanvaarde verslae en jongste voorval
No reports in feed|Geen verslae in bron nie
Historical burglaries|Historiese inbrake
Residential burglaries|Woninginbrake
Entire police precinct|Hele polisiestasiegebied
Includes other suburbs|Sluit ander voorstede in
Fixed references|Vaste verwysings
Independent of map filters|Onafhanklik van kaartfilters
Nearest to centre|Naaste aan sentrum
distance from centre|afstand van sentrum
Partner exports|Vennootbronne
Unavailable exports|Onbeskikbare bronne
Enter local for /config/crime_watch_za_community.json or an approved HTTPS URL ending in /v1/reports.json.|Tik local vir /config/crime_watch_za_community.json of \u2019n goedgekeurde HTTPS-adres wat eindig op /v1/reports.json.
Community network|Gemeenskapsnetwerk
Community network disconnected|Gemeenskapsnetwerk nie gekoppel nie
Approved network feed|Goedgekeurde netwerkvoer
Optional|Opsioneel
Checks every five minutes. Display only. No automatic uploads. Use the separate portal to submit or moderate.|Kontroleer elke vyf minute. Slegs vertoon. Geen outomatiese oplaaie nie. Gebruik die aparte portaal vir aanmelding of moderering.
Community reports by province|Gemeenskapsverslae per provinsie
Open reporting portal \u2197|Maak aanmeldingsportaal oop \u2197
No automatic access to the local watch.|Geen outomatiese toegang tot die plaaslike wag nie.
Moderated|Gemodereer
Resident|Inwoner
Partner|Vennoot
Location uncertainty|Liggingonsekerheid
Community reports are unverified. The marker represents an approximate area.|Gemeenskapsverslae is onbevestig. Die merker wys \u2019n benaderde gebied.
Public suburb centre|Openbare voorstadsentrum
View only|Slegs vertoon
No watch alerts|Geen wagwaarskuwings nie
Feed total|Brontotaal
Matching filters|Pas by filters
Latest in feed|Jongste in bron
Excluded|Uitgesluit
Waiting|Wag
Your phone|Jou foon
Select GPS tracker|Kies GPS-spoorsnyer
Nearby radius|Soekradius
Select your phone to see nearby reports.|Kies jou foon om verslae in die omgewing te sien.
No GPS tracker available. Check Companion App location sharing.|Geen GPS-spoorsnyer beskikbaar nie. Gaan liggingdeling in die Companion App na.
GPS unavailable. Check Companion App location sharing.|GPS nie beskikbaar nie. Gaan liggingdeling in die Companion App na.
Outside the South African map region.|Buite die Suid-Afrikaanse kaartgebied.
Tracker update missing or older than 30 minutes. Refresh your phone location.|Geen opdatering binne die afgelope 30 minute nie. Verfris jou foon se ligging.
GPS accuracy is insufficient for this radius.|GPS-akkuraatheid is onvoldoende vir di\xE9 radius.
Tracker updated|Ligging bygewerk
Accuracy unknown|Akkuraatheid onbekend
Stale update|Verouderde opdatering
Session only|Slegs hierdie sessie
No GPS alerts or online street tiles|Geen GPS-waarskuwings of aanlyn straatkaarte nie
Switch watches to stop|Verander waggebied om te stop
Nearest to phone|Naaste aan die foon
distance from phone|afstand vanaf die foon
Low|Laag
Moderate|Matig
High|Hoog
Critical|Kritiek
Housebreaking|Huisbraak
Armed robbery|Gewapende roof
Vehicle theft|Voertuigdiefstal
Hijacking|Kaping
Theft from vehicles|Diefstal uit voertuie
Assault|Aanranding
Vandalism|Vandalisme
Suspicious activity|Verdagte aktiwiteit
Fraud and scams|Bedrog en swendelary
Public disturbances|Openbare steurnisse
Other reported incidents|Ander voorvalle
Reports|Verslae
High priority|Ho\xEB prioriteit
Nearest to home|Naaste aan die huis
Watch areas|Waggebiede
Recent incidents|Onlangse voorvalle
View all|Sien alles
Explore|Verken
No update yet|Nog geen opdatering nie
No matching reports|Geen ooreenstemmende verslae nie
Check the filters or add a local report.|Gaan die filters na of voeg \u2019n plaaslike verslag by.
distance from home|afstand van die huis
Unverified|Onbevestig
Approximate|Benaderd
Insufficient history|Onvoldoende geskiedenis
Low confidence|Lae vertroue
Moderate confidence|Matige vertroue
Report volume only|Slegs verslagvolume
Limited coverage|Beperkte dekking
Within reporting range|Binne die gewone omvang
Increased reporting|Meer verslae
No recent reports|Geen onlangse verslae nie
Map layer|Kaartlaag
Historical SAPS districts|Historiese SAPD-distrikte
Suburb report density|Verslagdigtheid per voorstad
Incident reports|Voorvalverslae
Find suburb, town or province|Soek voorstad, dorp of provinsie
Search places|Soek plekke
Calendar quarter|Kalenderkwartaal
SAPS category|SAPD-kategorie
Select a district|Kies \u2019n distrik
Burglary at residential premises|Huisbraak by woonpersele
Theft of motor vehicle and motorcycle|Diefstal van motorvoertuie en motorfietse
Theft out of or from motor vehicle|Diefstal uit of vanaf motorvoertuie
Carjacking|Motorkaping
Robbery at residential premises|Roof by woonpersele
Common assault|Gewone aanranding
Malicious damage to property|Opsetlike saakbeskadiging
Commercial crime|Handelsmisdaad
Murder|Moord
Bundled archive|Ingeslote argief
Archive checked|Argief nagegaan
No data|Geen data
Historical SAPS counts for entire police districts. Suburb search uses a place centre. Boundaries are approximate. Counts are not risk ratings.|Historiese SAPD-getalle vir hele polisiedistrikte. Soektogte gebruik \u2019n plek se middelpunt. Grense is benaderd. Getalle dui nie risiko aan nie.
Play|Speel
Pause|Onderbreek
Heatmap|Hittekaart
Radius|Radius
Home pin|Tuismerker
Online streets|Aanlyn strate
Fullscreen|Volskerm
Exit fullscreen|Verlaat volskerm
Reset view|Herstel aansig
Show on map|Wys op kaart
New area|Nuwe gebied
Edit watch|Wysig waggebied
New watch|Nuwe waggebied
No quiet hours|Geen stil ure nie
Work|Werk
School|Skool
Custom|Pasgemaak
Categories|Kategorie\xEB
Follow HA zone|Volg HA-sone
Manual coordinates|Handmatige ko\xF6rdinate
Zone linked|Sone gekoppel
Enable watch alerts|Aktiveer waarskuwings
Minimum severity|Minimum erns
Quiet from|Stil vanaf
Until|Tot
Equal times disable quiet hours.|Dieselfde tye deaktiveer stil ure.
Save watch|Stoor waggebied
Add watch|Voeg waggebied by
Notifications|Kennisgewings
Send notifications|Stuur kennisgewings
Delivery target|Bestemming
Daily summary|Daaglikse opsomming
Weekly summary on Mondays|Weeklikse opsomming op Maandae
Summary hour|Opsommingsuur
Mobile dashboard path|Mobiele paneelpad
Sources & privacy|Bronne en privaatheid
Read authorised watch file|Lees gemagtigde wagl\xEAer
Authorised HA sensor|Gemagtigde HA-sensor
Disabled|Gedeaktiveer
Check GitHub for district updates|Soek distrikopdaterings op GitHub
Share dashboard with all HA users|Deel paneel met alle HA-gebruikers
Save settings|Stoor instellings
Watch thresholds and quiet hours are set under My Watch Areas. Automation triggers remain enabled when delivery is off.|Stel drempels en stil ure onder My waggebiede. Outomatiserings bly aktief wanneer aflewering af is.
Checks the public archive on map open. No coordinates or reports are sent.|Die openbare argief word nagegaan wanneer die kaart oopmaak. Geen ko\xF6rdinate of verslae word gestuur nie.
Local reports are always available. Only enable imports with permission. Reads /config/crime_watch_za.json every 5 minutes.|Plaaslike verslae is altyd beskikbaar. Voer slegs met toestemming in. Lees /config/crime_watch_za.json elke 5 minute.
Includes watch names, coordinates and home location. Sensor access follows Home Assistant permissions.|Sluit waggebiedname, ko\xF6rdinate en tuisligging in. Sensortoegang volg Home Assistant se toestemmings.
Never enter personal details. Reports are retained for up to 365 days or 5,000 records.|Moet nooit persoonlike besonderhede invoer nie. Hoogstens 5 000 verslae word tot 365 dae gehou.
Tap a category to immediately save an unverified report at the rounded watch centre. Alerts may be sent.|Tik op \u2019n kategorie om dadelik \u2019n onbevestigde verslag by die afgeronde middelpunt te stoor. Waarskuwings kan uitgaan.
Add local report|Voeg plaaslike verslag by
Latitude|Breedtegraad
Longitude|Lengtegraad
Occurred|Voorvaltyd
Save report|Stoor verslag
Local|Plaaslik
Close|Sluit
Remove|Verwyder
Open|Maak oop
Collapse|Vou toe
Report trend|Verslagneiging
Group by|Groepeer volgens
Day|Dag
Month|Maand
Week starting Monday|Week vanaf Maandag
Comparison|Vergelyking
rolling periods|bewegende tydperke
Selected|Gekies
Previous|Vorige
Day of week|Dag van die week
Mon|Ma
Tue|Di
Wed|Wo
Thu|Do
Fri|Vr
Sat|Sa
Sun|So
Time of day|Tyd van die dag
Hotspots|Brandpunte
Historical police statistics|Historiese polisiestatistiek
fixed reference|vaste verwysing
SAPS recorded murder rate per 100,000|SAPD-moordsyfer per 100 000
January\u2013March 2025 (grey) and January\u2013March 2026 (mint). Dashboard filters do not apply.|Januarie\u2013Maart 2025 (grys) en Januarie\u2013Maart 2026 (mentgroen). Paneelfilters geld nie hier nie.
Colour theme|Kleurtema
Deep navy|Donkerblou
Light|Lig
Language|Taal
Opening tab|Beginblad
Report period|Verslagtydperk
Show home marker|Wys tuismerker
Compact overview|Kompakte oorsig
One tap to report suspicious activity at the watch centre (sends alerts)|Meld verdagte aktiwiteit by die wagmiddelpunt met een tik (stuur waarskuwings)
Timeline|Tydlyn
Confirm removal|Bevestig verwydering
Remove permanently|Verwyder permanent
Show more|Wys meer
Selected map point|Gekose kaartpunt
Type|Tipe
Label|Etiket
avoid private names or addresses|vermy privaat name of adresse
Archive unavailable|Argief nie beskikbaar nie
Loading district boundaries\u2026|Laai distriksgrense\u2026
HA feed|HA-voer
Watch feed|Wagvoer
July\u2013September 2025 (grey) and July\u2013September 2026 (mint). Dashboard filters do not apply.|Julie\u2013September 2025 (grys) en Julie\u2013September 2026 (mentgroen). Paneelfilters geld nie hier nie.
Zone unavailable|Sone nie beskikbaar nie
watch paused|wag onderbreek
Acknowledged|Erken
Alerts disabled|Waarskuwings af
Unverified reports grouped by nearest indexed place within 2 km|Onbevestigde verslae volgens naaste plek binne 2 km
Available|Beskikbaar
Unavailable|Onbeskikbaar
Delayed|Vertraag
Retry|Probeer weer
Requires 3 reports in the same rounded cell.|Vereis 3 verslae in dieselfde afgeronde sel.
Requires 20 reports in each of at least two watches.|Vereis 20 verslae in elk van minstens twee waggebiede.
approximate grid|benaderde rooster
all matching watches|alle ooreenstemmende gebiede
4 h blocks|4-uur-blokke
Online streets share the viewed region with OpenStreetMap. Tap the map to report or add a watch.|Aanlyn strate deel die sigbare gebied met OpenStreetMap. Tik op die kaart om \u2019n verslag of waggebied by te voeg.
Approximate coordinates only. Tap the Crime Map to choose another point.|Slegs benaderde ko\xF6rdinate. Tik op die misdaadkaart om \u2019n ander punt te kies.
Unverified. Saving can trigger notifications.|Onbevestig. Stoor kan kennisgewings aktiveer.`.split(`
`).map(p=>p.split("|"))),U0=p=>p.split(" \xB7 ").map(u=>{let h=u.trim();return Object.hasOwn(G0,h)?u.replace(h,G0[h]):u.replace("Local reports only. Unverified","Slegs plaaslike insette. Onbevestig").replace("Local and watch reports. Unverified","Plaaslike en wagverslae. Onbevestig").replace("no live police feed.","geen regstreekse polisievoer nie.").replace("Alerts from ","Waarskuwings vanaf ").replace("Unverified reports","Onbevestigde verslae").replace(" selected. Empty periods can reflect missing coverage. Counts are not risk estimates."," gekies. Le\xEB tydperke kan onvolledige dekking aandui. Getalle is nie risikoskattings nie.").replace(" from centre"," vanaf die sentrum").replace(" from phone"," vanaf die foon").replace("Prior year","Vorige jaar").replace("Updated ","Opgedateer ").replace(" categories"," kategorie\xEB").replace(" / day "," / dag ")}).join(" \xB7 ");function YA(p,u){if(!u)return;let h=document.createTreeWalker(p,NodeFilter.SHOW_TEXT),x;for(;x=h.nextNode();)x.parentElement&&!x.parentElement.closest("style,svg,.leaflet-container")&&(x.nodeValue=U0(x.nodeValue));for(let y of p.querySelectorAll("[aria-label],[title],[placeholder]"))for(let M of["aria-label","title","placeholder"])y.hasAttribute(M)&&y.setAttribute(M,U0(y.getAttribute(M)))}var Fl="https://raw.githubusercontent.com/skstussy/ha-crime-watch-za/codex/history-v1/history.json",Qa=async p=>{let u=await fetch(p,{credentials:"omit",referrerPolicy:"no-referrer",signal:AbortSignal.timeout(15e3)});if(!u.ok)throw Error("Unavailable");return u.json()},za,mt,Na=0;function Ql(p,u){return!p||!/^[0-9a-f]{40}$/.test(p.revision)||JSON.stringify(p.codes)!==JSON.stringify(u.codes)||JSON.stringify(p.categories)!==JSON.stringify(u.categories)||!Object.keys(u.periods).every(h=>Object.hasOwn(p.periods,h))?!1:Object.entries(p.periods).every(([h,x])=>/^20\d\d Q[1-4]$/.test(h)&&Object.keys(u.categories).every(y=>Array.isArray(x[y])&&x[y].length===u.codes.length&&x[y].every(M=>M===null||Number.isInteger(M)&&M>=0&&M<=3e5)))}async function lr(p){if(!p.loadingHistory){p.loadingHistory=!0;try{za??=Promise.all([Qa(rr+"districts.json"),Qa(rr+"history.json")]);let[u,h]=await za;if(!u.features.every((x,y)=>x.properties.code===h.codes[y]))throw Error();if(p.geo=u,p.history=h,p.quarter=Object.hasOwn(h.periods,p.quarter)?p.quarter:Object.keys(h.periods).sort().at(-1),p.historyNote="Bundled archive",p.data?.auto_history){let x=p.quarter===Object.keys(h.periods).sort().at(-1);if(!mt||de()-Na>ke)try{let y=await Qa(Fl);if(!Ql(y,mt||h))throw Error();mt=y,Na=de()}catch{p.historyNote="Update unavailable \xB7 stored archive"}mt&&(p.history=mt,x&&(p.quarter=Object.keys(mt.periods).sort().at(-1)),de()-Na<=ke&&(p.historyNote="Archive checked"))}p.quarter=Object.hasOwn(p.history.periods,p.quarter)?p.quarter:Object.keys(p.history.periods).sort().at(-1)}catch{za=null,p.historyNote="Archive unavailable"}finally{p.loadingHistory=!1,p.isConnected&&p.mode==="district"&&p.render()}}}var q0=["#2b617b","#168576","#b89b36","#db6332","#c42e55"],V0=p=>p===null?"#656d7a":q0[p===0?0:p<10?1:p<50?2:p<100?3:4];function W0(p){if(!p.history)return`<p>${p.historyNote||"Loading district boundaries\u2026"}</p>`;let u=Object.keys(p.history.periods).sort().at(-1),h=Date.UTC(+u.slice(0,4),+u.at(-1)*3,1)/1e3-7200,x=Math.max(0,Math.floor((de()-h)/ke));return`<div class="split">${me("quarter","Calendar quarter",eA(Object.keys(p.history.periods).sort().reverse()),p.quarter)}${me("series","SAPS category",p.history.categories,p.series)}</div>
 <div class="split">${me("historyShade","Historical shading",{counts:"Recorded counts",burglary:"Residential burglary heatmap",hotspots:"Hotspots by province"},p.historyShade||"counts")}<small>Latest district quarter \xB7 ${u} \xB7 ${x} d since quarter end</small></div>
 ${p.historyShade==="burglary"?"<small>Residential burglary counts \xB7 District polygons \xB7 Blue 0 \xB7 Yellow 1\u20139 \xB7 Gold 10\u201349 \xB7 Orange 50\u201399 \xB7 Red 100+ \xB7 Grey unavailable</small>":p.historyShade==="hotspots"?"<small>Pink \xB7 Highest 10% of reporting districts in each province by count, including positive ties. Grey \xB7 Missing data. Counts depend on population and reporting.</small>":`<div class="legend">${["0","1\u20139","10\u201349","50\u201399","100+"].map((y,M)=>`<span><i style="color:${q0[M]}"></i>${y}</span>`).join("")}<span><i style="color:#656d7a"></i>No data</span></div>`}
 <div id="district" aria-live="polite">Select a district</div>
 <small>Historical SAPS counts for entire police districts. Suburb search uses a place centre. Boundaries are approximate. Counts are not risk ratings.</small>
 <small>${p.historyNote} \xB7 <a href="https://github.com/afrith/crime-stats" target="_blank" rel="noopener">SAPS / Stats SA \xB7 Adrian Frith \u2197</a></small>`}function j0([p,u],h){let x=!1;for(let y=0,M=h.length-1;y<h.length;M=y++){let[D,_]=h[y],[O,Y]=h[M];_>u!=Y>u&&p<(O-D)*(u-_)/(Y-_)+D&&(x=!x)}return x}function zl(p,u){let{history:h,quarter:x,series:y}=p,M=Object.keys(h.periods).filter(F=>F<x).sort(),D=h.periods[x][y][u],_=[1,2,3,4].map(F=>{let oe=M.filter(W=>W.endsWith("Q"+F)).slice(-5).map(W=>h.periods[W][y][u]).filter(W=>W!=null);return{n:F,observations:oe.length,mean:oe.length<2?null:oe.reduce((W,j)=>W+j,0)/oe.length}}),O=_[Number(x.at(-1))-1],Y=D==null||!O.mean?"\u2014":((D/O.mean-1)*100).toFixed(1)+"%";return`<details class="history-breakdown"><summary>Seasonal comparison \xB7 ${x.slice(-2)} \xB7 Prior mean ${O.mean?.toFixed(1)??"\u2014"} \xB7 Change ${Y}</summary>
 <div class="seasons">${_.map(F=>`<div><strong>Q${F.n}</strong> ${F.mean?.toFixed(1)??"\u2014"} <small>n = ${F.observations}</small></div>`).join("")}</div>
 <small>Mean recorded count for up to five previous instances of each calendar quarter. At least two observations required.</small></details>`}function Nl(p,u){let h=new Map;u.forEach((y,M)=>{if(y==null)return;let D=p.features[M].properties.province;h.has(D)||h.set(D,[]),h.get(D).push(y)});let x=new Map;for(let[y,M]of h)M.length<10||(M.sort((D,_)=>_-D),x.set(y,M[Math.ceil(M.length/10)-1]));return u.map((y,M)=>y==null?"#656d7a":y>0&&y>=x.get(p.features[M].properties.province)?"#db3262":"#2b617b")}function Ia(p,u,h=0){let{history:x,quarter:y,series:M}=p,D=+y.slice(0,4)*4+Number(y.at(-1))-1-h,_=0;for(let O=D-3;O<=D;O++){let Y=x.periods[Math.floor(O/4)+" Q"+(O%4+1)]?.[M]?.[u];if(Y==null)return null;_+=Y}return _}function Il(p,u){let h=p.geo.features,x=p.compareDistrict,y=p.districtChoices??=Object.fromEntries(h.map(({properties:_},O)=>["d"+O,_.name+" \xB7 "+_.province]).sort((_,O)=>_[1].localeCompare(O[1]))),M=Number(x?.slice(1)),D=[u,...M!==u&&h[M]?[M]:[]].map(_=>`<p>${I(h[_].properties.name)} \xB7 ${Ia(p,_,4)??"\u2014"} \u2192 ${Ia(p,_)??"\u2014"}</p>`).join("");return p.comparing?`${me("compareDistrict","Compare police districts",{"":"Choose another district",...y},x||"")}${pe("comparePlaces","Close comparison","","link")}<small>Previous \u2192 selected 12 months \xB7 Four complete quarters required \xB7 Counts only</small>${D}`:pe("comparePlaces","Compare police districts","","link")}function Hl(p,u,h){let{history:x,series:y,quarter:M,geo:D}=p,_=Number(M.slice(0,4))*4+Number(M.at(-1))-1,O=Array.from({length:8},(se,fe)=>{let Ce=_-7+fe,Ae=`${Math.floor(Ce/4)} Q${Ce%4+1}`;return{q:Ae,n:x.periods[Ae]?.[y]?.[u]??null}}),Y=Math.max(1,...O.map(se=>se.n??0)),F=se=>se.every(fe=>fe.n!==null)?se.reduce((fe,Ce)=>fe+Ce.n,0):null,oe=(se,fe)=>{if(se==null||fe==null)return"\u2014";let Ce=se-fe,Ae=Ce>0?"+":"";return Ae+Ce+(fe?` (${Ae}${(Ce/fe*100).toFixed(1)}%)`:"")},W=F(O.slice(4)),j=F(O.slice(0,4));function ie(se){let fe=x.periods[M][y].filter((Ae,Se)=>!se||D.features[Se].properties.province===h),Ce=fe.filter(Ae=>Ae!=null);return`${Ce.length?Ce.reduce((Ae,Se)=>Ae+Se,0).toLocaleString("en-ZA"):"\u2014"} \xB7 ${Ce.length}/${fe.length}${Ce.length<fe.length?" \xB7 Partial":""}`}return`<div class="trend">${O.map(({q:se,n:fe})=>`<div title="${se} \xB7 ${fe??"\u2014"}"><span>${fe??"\u2014"}</span><i style="height:${fe?Math.max(2,Math.round(44*fe/Y)):0}px"></i><small>${se.slice(2)}</small></div>`).join("")}</div>
 <div class="source-info"><span>Quarter change \xB7 ${oe(O[7].n,O[6].n)}</span><span>Annual change \xB7 ${oe(O[7].n,O[3].n)}</span><span>Four quarters \xB7 ${W??"\u2014"} \xB7 ${oe(W,j)}</span></div>
 <small>Selected quarter \xB7 Districts reporting \xB7 ${I(h)} \xB7 ${ie(!0)} \xB7 ZA \xB7 ${ie(!1)}</small><details><summary>Rolling 12 months</summary>${O.slice(-5).map(({q:se},fe)=>`<small>${se} \xB7 ${Ia(p,u,4-fe)??"\u2014"}</small>`).join("")}</details>${zl(p,u)}${Il(p,u)}`}function Y0(p,u){if(!p.history)return;let{geo:h,history:x,quarter:y,series:M}=p,D=x.periods[y][M],_=p.historyShade==="hotspots"?Nl(h,D):p.historyShade==="burglary"?D.map(W=>W==null?"#656d7a":W===0?"#334b7b":W<10?"#fff599":W<50?"#f7af42":W<100?"#ec6426":"#c01630"):D.map(V0),O=[],Y,F=p.showDistrict=W=>{p.districtIndex=W,Y&&Y.setStyle({weight:1,color:"#e5edf0"});let j=h.features[W],ie=p.root.querySelector("#district");if(!ie)return;if(!j){ie.textContent="Select a district",YA(ie,p.af);return}Y=O[W],Y.setStyle({weight:3,color:"#fdf4a8"}).bringToFront();let se=x.periods[Number(y.slice(0,4))-1+y.slice(4)]?.[M]?.[W];ie.innerHTML=`<strong>${I(j.properties.name)} \xB7 ${I(j.properties.province)}</strong> &nbsp; ${y} \xB7 ${D[W]??"\u2014"} <span>${se==null?"":" \xB7 Prior year "+se}</span>${Hl(p,W,j.properties.province)}`,YA(ie,p.af)};h.features.forEach((W,j)=>{let ie=W.geometry.type==="Polygon"?[W.geometry.coordinates]:W.geometry.coordinates,se=L.polygon(ie.map(fe=>fe.map(Ce=>Ce.map(([Ae,Se])=>[Se,Ae]))),{weight:1,color:"#e5edf0",opacity:.72,fillColor:_[j],fillOpacity:.57,bubblingMouseEvents:!1}).on("click",()=>F(j)).addTo(u);O.push(se)});let oe=()=>{let W=u.getCenter();F(O.findIndex((j,ie)=>{if(!j.getBounds().contains(W))return!1;let se=h.features[ie].geometry;return(se.type==="Polygon"?[se.coordinates]:se.coordinates).some(fe=>j0([W.lng,W.lat],fe[0])&&!fe.slice(1).some(Ce=>j0([W.lng,W.lat],Ce)))}))};u.on("moveend",oe),oe()}async function Z0(p,u,h){let[x]=await FA();if(p.map!==u)return;let y=new Map,M=new Map;for(let Y of x){let[,,F,oe,W]=Y;if(W)continue;let j=Math.floor(F*10)*1e3+Math.floor(oe*10);M.has(j)||M.set(j,[]),M.get(j).push(Y)}for(let Y of h){let F,oe=2,W=Math.floor(Y.lat*10)*1e3+Math.floor(Y.lon*10);for(let j of[-1e3,0,1e3])for(let ie of[-1,0,1])for(let se of M.get(W+j+ie)||[]){let[,,fe,Ce,Ae]=se;if(Ae||Math.abs(fe-Y.lat)>.02||Math.abs(Ce-Y.lon)>.024)continue;let Se=nA(Y,{lat:fe,lon:Ce})[0];Se<oe&&(F=se,oe=Se)}F&&y.set(F,(y.get(F)||0)+1)}let D=0;y.size&&L.heatLayer(Array.from(y,([[,,Y,F],oe])=>[Y,F,Math.min(1,oe/5)]),{radius:34,maxZoom:12,minOpacity:.4}).addTo(u);for(let[[Y,,F,oe],W]of y)D+=W,L.circleMarker([F,oe],{radius:Math.min(38,10+Math.sqrt(W)*3),fillColor:V0(W),fillOpacity:.85,weight:1,color:"#fff",bubblingMouseEvents:!1}).bindTooltip(I(Y)+" \xB7 "+W,{permanent:!0,direction:"top"}).addTo(u);let _=p.root.querySelector("#suburbCount"),O=p.root.querySelector("#suburbCompare");O&&y.size>1&&(O.innerHTML=`<details><summary>Compare suburbs</summary><small>Up to ten places by report count \xB7 Different coverage and populations</small>${[...y].sort((Y,F)=>F[1]-Y[1]).slice(0,10).map(([[Y,F],oe])=>`<p>${I(Y)} \xB7 ${I(F)} \xB7 ${oe}</p>`).join("")}</details>`),_&&(_.textContent=D+" / "+h.length)}function K0(p,u){return u.length?`<div class="play">${pe("play",p.playing?"Pause":"Play")}<input aria-label="Timeline" name="frame" type="range" min="0" max="24" value="${p.frame}"><small id="time"></small></div>`:""}function Ha(p){let u=p.data.reports.filter(_=>EA(p.active,_)&&(p.source==="all"||p.source===_.source)&&_.time>de()-29*ke),h=u.filter(_=>_.time>de()-ke).length,x=u.length-h,y=x>=28&&new Set(u.slice(h).map(_=>Math.floor((de()-_.time)/ke))).size>=14,M=p.data.metrics.availability==="Available"&&!Object.keys(p.data.online||{}).length;return`<div class="activity"><strong>${y?M?h>=Math.max(5,x/28*3)?"Increased reporting":h===0?"No recent reports":"Within reporting range":"Limited coverage":"Insufficient history"}</strong><span>${h} / 24 h \xB7 ${(x/28).toFixed(1)} / day (28 d)</span><span>${y&&M?"Moderate confidence":"Low confidence"} \xB7 Report volume only</span></div>`}var Gl=Object.fromEntries(Array.from({length:100},(p,u)=>[u+1,u+1+" km"])),X0=(p,u)=>/^device_tracker\.[a-z0-9_]+$/.test(p)&&u?.attributes?.source_type==="gps",ei=p=>["unavailable","unknown"].includes(p.state),Ai=p=>Math.floor(Date.parse(p.last_updated)/1e3),ti=p=>Number.isFinite(p)&&p<=de()+60&&de()-p<1800,ri=p=>Number.isFinite(p)&&p>0?"\xB1"+Math.ceil(p)+" m":"Accuracy unknown";function J0(p,u){let h=p.slice(15),x=u?.attributes?.friendly_name,y=[h];if(x&&x!==h&&x!==p&&y.push(x),!u||ei(u))y.push("Unavailable");else{let M=Ai(u);ti(M)?y.push(ri(u.attributes.gps_accuracy),ce(M).slice(-5)+" SAST"):y.push("Stale update")}return y.join(" \xB7 ")}function ai(p){let u=p.nearRadius,h=p.tracker,x=p.h?.states?.[h],y=Y=>({paused:!0,reason:Y,radius:u});if(!h)return y("Select your phone to see nearby reports.");if(!X0(h,x)||ei(x))return y("GPS unavailable. Check Companion App location sharing.");let{latitude:M,longitude:D,gps_accuracy:_}=x.attributes;if(!Number.isFinite(M)||!Number.isFinite(D))return y("GPS unavailable. Check Companion App location sharing.");if(M<-35||M>-22||D<16||D>33.1)return y("Outside the South African map region.");let O=Ai(x);return ti(O)?_!=null&&(!Number.isFinite(_)||_<0||_>u*1e3)?y("GPS accuracy is insufficient for this radius."):{lat:M,lon:D,updated:O,accuracy:_,radius:u,categories:Object.keys(p.data.categories)}:y("Tracker update missing or older than 30 minutes. Refresh your phone location.")}function oi(p){let u={"":"Select GPS tracker"};for(let[M,D]of Object.entries(p.h?.states||{}))X0(M,D)&&(u[M]=J0(M,D));let h=Object.keys(u).length>1;p.tracker&&!u[p.tracker]&&(u[p.tracker]=J0(p.tracker));let x=p.active,y=x.paused?h?x.reason:"No GPS tracker available. Check Companion App location sharing.":"Tracker updated \xB7 "+ce(x.updated)+" SAST \xB7 "+ri(x.accuracy)+" \xB7 "+Math.max(0,Math.floor((de()-x.updated)/60))+" min ago";return`<section class="nearby">
    <div class="split">${me("tracker","Your phone",u,p.tracker)}${me("nearRadius","Nearby radius",Gl,p.nearRadius)}</div>
    ${p.tracker?`<small class="tracker-id">${I(p.tracker)}</small>`:""}
    <div role="status" class="${x.paused?"amber":"mint"}">${y}</div>
    <div class="tools">${[1,5,10,25,50].map(M=>pe("radius:"+M,M+" km","",M===p.nearRadius?"chosen":"",M===p.nearRadius)).join("")}</div>
    <div class="tools">${ue("follow","Follow phone",p.follow)}${ue("accuracyRing","Accuracy circle",p.accuracyRing)}</div>
    ${p.config.compact?"":ue("rememberPhone","Remember phone and radius on this browser",p.rememberPhone)+(p.rememberPhone?ue("autoNear","Open in Near me",p.autoNear):"")}
    <small>${p.rememberPhone?"No coordinates saved":"Session only"} \xB7 Offline map \xB7 Background alerts are configured separately</small>
    </section>`}var Ga='<a href="https://forgemap.co.za/records" target="_blank" rel="noopener noreferrer">FORGE Map \u2197</a>';function si(p,u){return Object.entries(p||{}).map(([h,x])=>`<div class="source-info">
    <strong>${h==="FORGE Map"?Ga:I(h)}</strong>
    <span class="${x.status==="Available"?"mint":"amber"}">${I(x.status)}</span>
    ${h==="Community network"&&x.providers!==void 0?`<span>Partner exports \xB7 ${Number(x.providers)}</span><span>Unavailable exports \xB7 ${Number(x.unavailable)}</span>`:""}
    <span>${h==="FORGE Map"?"Timed reports":"Feed total"} \xB7 ${Number(x.count)}</span>
    ${x.dated?.length?`<span>Date only \xB7 ${x.dated.length} \xB7 Latest \xB7 ${I(x.dated[0].date)}</span>`:""}
    ${u?`<span>Matching filters \xB7 ${u.filter(y=>y.source===h).length}</span>`:""}
    <span>Latest in feed \xB7 ${ce(x.latest)}${x.latest?" SAST \xB7 "+WA(x.latest):""}</span>
    ${u?"":`<span>Last successful check \xB7 ${ce(x.checked)}${x.checked?" SAST":""}</span>
    <span>Next check \xB7 ${ce(x.next)} SAST</span>
    <span>${Number(x.skipped)} \xB7 Excluded</span>`}
  </div>`).join("")}function ii(p,u="FORGE Map by province"){return p?.provinces?`<details class="provinces"><summary>${u}</summary>
    <small>Full snapshot before filters \xB7 Accepted reports and latest occurrence \xB7 SAST</small>
    ${Object.entries(p.provinces).map(([h,x])=>`<div><strong>${I(h)}</strong><span>${Number(x.count)}</span><span>${x.latest?ce(x.latest):"No reports in feed"}</span></div>`).join("")}
  </details>`:""}function ni(p){let u=p.settings?.network_url;return!p.admin||!u||!/^https:\/\/[a-zA-Z0-9.-]+\/v1\/reports\.json$/.test(u)?"":`<a target="_blank" rel="noopener noreferrer" href="${I(new URL(u).origin)}/">Open reporting portal \u2197</a>`}function li(p){let u=p.settings;return`<section class="online">
    <h3>Automatic incident feeds</h3>
    ${ue("forge","FORGE Map news reports",u.forge)}
    <small>${Ga} \xB7 Checks every six hours. Selected reports only. No specific break-in coverage.</small>
    <label>Authorised HTTPS watch feed<input type="url" name="watch_url" maxlength="512" autocomplete="off" placeholder="https://example.org/reports.json" value="${I(u.watch_url||"")}"></label>
    <small>Optional public JSON or GeoJSON file. Permission required. No keys or private links. Checks every 15 minutes.</small>
    <small>Display only \xB7 No alerts \xB7 No phone or watch coordinates sent \xB7 Clear a source to remove its snapshot</small>
    <h3>Community network</h3>
    <label>Approved network feed<input type="text" name="network_url" maxlength="512" autocomplete="off" placeholder="https://example.org/v1/reports.json" value="${I(u.network_url||"")}"></label>
    <small>Enter local for /config/crime_watch_za_community.json or an approved HTTPS URL ending in /v1/reports.json.</small>
    <small>Optional \xB7 Checks every five minutes. Display only. No automatic uploads. Use the separate portal to submit or moderate.</small>
    ${ni(p)}
    ${si(p.online)}
  </section>`}function fi(p,u,h){let x=p.data.online||{};if(!Object.keys(x).length)return"";let y=!h.length&&u.find(D=>D.time>de()-365*ke),M=y&&[7,30,90,365].find(D=>D>p.days&&y.time>de()-D*ke);return`<section class="coverage">
    <strong>Coverage and sources</strong>
    <div>${si(x,h)}
    <small>Partial coverage \xB7 Missing reports do not mean an area is safe.</small>
    ${x["FORGE Map"]?"<small>News reports are unclassified. Local break-ins may be missing.</small>":""}
    ${ii(x["FORGE Map"])}
    ${ii(x["Community network"],"Community reports by province")}
    ${x["Community network"]?ni(p.data):""}
    ${M?pe("older:"+M,"Show older matches","Clock","link"):""}</div>
  </section>`}function ui(p){return p.source==="Community network"?`<p>Moderated \xB7 ${I(p.origin)} \xB7 ${I(p.province)} \xB7 Display only</p>
    <p>Approximate time \xB7 15 min \xB7 Location uncertainty \xB7 ${Number(p.uncertainty_m)} m</p>
    <small>Community reports are unverified. The marker represents an approximate area.</small>`:p.source!=="FORGE Map"?p.source==="Watch HTTPS"?"<p>Authorised watch snapshot \xB7 Display only</p>":"":`<p>${Ga} \xB7 Crime &amp; Security \xB7 News report \xB7 Display only</p>
  <p>${p.approx_time?"Approximate time \xB7 ":""}Source location uncertainty \xB7 ${Number(p.uncertainty_m)} m</p>
  <small>Rounded point. The incident may fall outside your radius. Offence and severity are unclassified.</small>`}var ZA=p=>[p.lat,p.lon];function pi(p,u,h,x,y){let M=p.newReports,D=y?"reports":p.mode,_=p.data.areas[0],O=p.layers,Y=x||_,F=L.map(u,{minZoom:5,maxZoom:18,zoomControl:!1,zoomSnap:.25,zoomAnimation:p.config.animation!=="off"&&!window.matchMedia("(prefers-reduced-motion: reduce)").matches,scrollWheelZoom:!1,preferCanvas:!0,attributionControl:!1});p.map=F,L.control.zoom({position:"topleft"}).addTo(F),L.control.scale({imperial:!1}).addTo(F),L.control.attribution({prefix:!1}).addAttribution('<a href="https://www.geonames.org/" target="_blank" rel="noopener">GeoNames</a> \xB7 Natural Earth \xB7 <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">\xA9 OpenStreetMap contributors</a>').addTo(F);let oe=L.circle(ZA(Y),{radius:Y.radius*1e3,color:u.closest("ha-card").classList.contains("light")?"#006758":"#52ecbf",renderer:L.svg({padding:.25}),className:"watch-ring",dashArray:"7 6",weight:2,fillOpacity:.06,interactive:!1});if(x&&O.radius&&D!=="district"&&D!=="wolf"&&oe.addTo(F),p.nearby&&p.accuracyRing&&Y.accuracy>0&&D!=="district"&&L.circle(ZA(Y),{renderer:oe.options.renderer,className:"gps-precision",radius:Y.accuracy,color:"#389eff",fillOpacity:.24,weight:2,interactive:!1}).addTo(F),p.view?F.setView(p.view.center,p.view.zoom):x?F.fitBounds(L.latLng(ZA(Y)).toBounds(Y.radius*2e3),{padding:[10,10],maxZoom:14}):F.setView([-28.7,24.5],5),F.hasLayer(oe)&&p.scanRing&&p.root.querySelector(".enter")&&p.config.animation!=="off"&&!window.matchMedia("(prefers-reduced-motion: reduce)").matches){let $e=L.divIcon({className:"radar-spot",html:"<i></i>",iconSize:[0,0]}),ve=L.marker(ZA(Y),{icon:$e,pane:"overlayPane",interactive:!1,keyboard:!1}).addTo(F),Ge=()=>{let Le=oe.getBounds(),xA=F.latLngToLayerPoint(Le.getNorthEast()).x-F.latLngToLayerPoint(ZA(Y)).x;ve.getElement()?.style.setProperty("--beam",Math.min(1800,Math.abs(xA))+"px")};Ge(),F.on("zoomend",Ge)}let W=p.fromWatch;if(p.fromWatch=null,W&&x&&!p.nearby&&!p.view&&D==="reports"&&!O.streets&&F.options.zoomAnimation){let $e=F.getCenter(),ve=F.latLngToLayerPoint(W).subtract(F.latLngToLayerPoint($e)),Ge=Math.hypot(ve.x,ve.y);Ge>2&&(F.panBy(ve.multiplyBy(Math.min(1,60/Ge)),{animate:!1}),F.panTo($e,{animate:!0,duration:.38}))}F.on("moveend",()=>{p.map!==F||!F._mapPane||D!=="wolf"&&(p.view={center:F.getCenter(),zoom:F.getZoom()})});let j=new ResizeObserver(()=>F.invalidateSize());j.observe(u),F.on("unload",()=>j.disconnect());let ie=$e=>{let ve=p.root.querySelector(".mapnote");ve&&(ve.textContent=$e)},se=L.layerGroup(),fe=L.layerGroup(),Ce=O.streets&&p.area!=="monitoring"&&!p.nearby&&D!=="wolf";function Ae(){Ce=!1,se.addTo(F),fe.addTo(F)}if(Ce){let $e=L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:18,attribution:'\xA9 <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'});$e.once("tileerror",()=>{p.map===F&&($e.remove(),Ae(),ie("Street tiles unavailable \xB7 regional map"))}),$e.addTo(F)}else Ae();if(FA().then(([$e,ve])=>{if(p.map!==F)return;let Ge=u.closest("ha-card").classList.contains("light"),Le=L.canvas({pane:"tilePane",padding:.25});for(let[lA,KA]of Object.entries({admin:{fillColor:Ge?"#e8edf3":"#112c42",fillOpacity:1,color:"#4b657a",weight:1},urban:{fillColor:Ge?"#cedbe5":"#213e55",fillOpacity:.95,stroke:!1},roads:{color:"#66839a",weight:1.45,opacity:.54,fill:!1}}))O[lA]!==!1&&L.geoJSON(ve[lA],{renderer:Le,interactive:!1,style:KA}).addTo(se);function xA(){if(p.map!==F||!F._mapPane||(fe.clearLayers(),Ce||!O.labels))return;let lA=[],KA=F.getBounds(),zA=F.getSize(),DA=u.getBoundingClientRect(),wA=Array.from(u.querySelectorAll(".leaflet-marker-pane .leaflet-marker-icon"),bA=>{let fA=bA.getBoundingClientRect();return L.bounds([fA.left-DA.left,fA.top-DA.top],[fA.right-DA.left,fA.bottom-DA.top])});for(let[bA,,fA,JA,pr]of $e){if(pr||!KA.contains([fA,JA]))continue;let Ue=F.latLngToContainerPoint([fA,JA]),NA=Math.min(82,bA.length*3.8+6);if(Ue.x<NA||Ue.x>zA.x-NA||Ue.y<16||Ue.y>zA.y-32||Ue.y<92&&Ue.x<NA+46||Ue.y<58&&Ue.x>zA.x-NA-46)continue;let vt=L.bounds(Ue.subtract([NA,13]),Ue.add([NA,13]));if(!wA.some(IA=>IA.intersects(vt))&&!lA.some(IA=>Math.abs(Ue.x-IA.x)<105&&Math.abs(Ue.y-IA.y)<36)&&(lA.push(Ue),L.marker([fA,JA],{pane:"shadowPane",interactive:!1,keyboard:!1,icon:L.divIcon({className:"place",iconSize:[110,18],html:I(bA)})}).addTo(fe),lA.length>65))break}}F.on("moveend",xA),F.on("reportschanged",xA),xA()}).catch(()=>ie("Local geography unavailable")),(p.nearby||p.area==="monitoring")&&D!=="district"&&L.marker(ZA(Y),{title:p.nearby?p.af?"Jou foon":"Your phone":Y.name,zIndexOffset:-1e3,interactive:!1,keyboard:!1,icon:L.divIcon({className:p.nearby?"home phone":"home centre",html:Pe(p.nearby?"Navigation":"MapPin",18),iconSize:[30,30]})}).addTo(F),D==="dates"){v0(p,F);return}if(D==="news"){C0(p,F).catch(()=>ie("Place index unavailable"));return}if(D==="wolf"){H0(F,p.data.wolf);return}if(D==="district"){Y0(p,F);return}if(D==="suburb"){Z0(p,F,h).catch(()=>ie("Search unavailable"));return}let Se=L.layerGroup().addTo(F);p.replay=$e=>{if(Se.clearLayers(),O.heat&&$e.length&&L.heatLayer($e.map(ve=>[ve.lat,ve.lon,.7]),{radius:p.heatSize||30,blur:22,maxZoom:12,minOpacity:.35}).addTo(Se),O.markers){let ve=L.markerClusterGroup({showCoverageOnHover:!1,maxClusterRadius:44,iconCreateFunction:Le=>L.divIcon({className:M?.size&&Le.getAllChildMarkers().some(xA=>xA.options.icon.options.className.includes("just-in"))?"cluster just-in":"cluster",html:String(Le.getChildCount()),iconSize:[38,38]})}),Ge=$e.map(Le=>L.marker(ZA(Le),{title:p.data.categories[Le.category]+" \xB7 "+Le.severity,icon:L.divIcon({className:M?.has(Le.id)?"marker just-in":"marker",html:tr(Le,p.data.levels),iconSize:[34,34]})}).on("click",()=>p.detail(Le)));if(ve.addLayers(Ge),ve.addTo(Se),y){let Le;for(let[xA,lA]of p.root.querySelectorAll(".recent .report").entries()){let KA=Ge[xA];if(!KA)continue;let zA=()=>{Le?.row===lA&&(Le.element.classList.remove("linked-pin"),Le=null)},DA=()=>{Le?.element.classList.remove("linked-pin");let wA=ve.getVisibleParent(KA)?.getElement();Le=wA?{row:lA,element:wA}:null,wA?.classList.add("linked-pin")};lA.addEventListener("pointerenter",DA),lA.addEventListener("focus",DA),lA.addEventListener("pointerleave",zA),lA.addEventListener("blur",zA)}}}F.fire("reportschanged")},p.replay(h),O.home&&p.area!=="monitoring"&&!p.nearby&&L.marker(ZA(_),{title:"Home",zIndexOffset:900,icon:L.divIcon({className:"home",html:Pe("House",19),iconSize:[32,32]})}).addTo(F),!y&&p.data.admin&&p.area!=="monitoring"&&!p.nearby&&F.on("click",$e=>p.pin($e.latlng))}function Ua(){return`<div class="skyline" aria-hidden="true"><svg viewBox="0 0 620 96" fill="none" preserveAspectRatio="none">
 <path d="M0 71 42 50 66 25 75 22 81 15 154 15 175 37 182 33 210 54 270 60 320 30 418 63 523 32 568 50 620 21V89H0Z" fill="currentColor" opacity=".09"/>
 <path d="M0 71 42 50 66 25 75 22 81 15 154 15 175 37 182 33 210 54M403 61 469 44 510 49 552 28 620 74" stroke="currentColor" opacity=".35"/>
 <g stroke="currentColor"><path d="M268 88l3-64h5l4 64M273 25V2m-6 14h13m-14 5h15m-7-15h4M427 88l4-52h7l3 52m-7-52V13m-8 18h17" stroke-width="2"/>
 <path d="M262 25h23l-4 9h-15ZM424 34h21v5h-21Z" fill="currentColor"/></g>
 ${[[50,22,28],[77,28,19],[130,20,36],[156,31,24],[191,18,52],[212,25,63],[238,27,40],[282,24,33],[310,18,47],[333,33,59],[369,22,42],[397,33,28],[444,33,47],[480,22,25],[508,19,38],[535,30,18]].map(([h,x,y],M)=>{let D="";for(let _=0;_<Math.floor((x-4)/6);_++)for(let O=0;O<Math.floor((y-3)/7);O++)(O*7+M+_*3)%5<2||(D+=`M${h+4+6*_} ${92-y+7*O}h3`);return`<path fill="var(--panel)" stroke="currentColor" stroke-opacity=".42" d="M${h} 88v-${y}h${x}v${y}"/><path stroke="currentColor" stroke-width="2.3" opacity=".52" d="${D}"/>`}).join("")}
 <path d="M0 88H620M60 94H560" stroke="currentColor" opacity=".25"/>
 <path class="link-arc" pathLength="100" d="M30 75Q108 2 200 36T371 41T586 64" stroke="currentColor" stroke-width="1.6" stroke-dasharray="3 5" opacity=".7"/>
 <g fill="var(--amber)"><circle cx="273" cy="3" r="2.5"/><circle cx="434" cy="12" r="2"/><circle cx="99" cy="41" r="3"/><circle cx="507" cy="34" r="3"/></g>
 </svg></div>`}function di(){return`<svg class="radar" viewBox="0 0 48 48" fill="none" stroke="currentColor" aria-hidden="true">
  <circle cx="24" cy="24" r="21" opacity=".7"/><circle cx="24" cy="24" r="13" opacity=".6"/>
  <path d="M24 0v6m0 36v6M0 24h6m36 0h6" stroke-width="2"/>
  <g><path d="M24 24V3a21 21 0 0 1 18.2 10.5Z" fill="currentColor" opacity=".28"/><path d="m24 24 18.2-10.5" stroke-width="2"/></g>
  <circle cx="24" cy="24" r="3" fill="currentColor"/></svg>`}var Ul={bulletinMap:'<path d="M3 19 20 5l17 14M7 16v19h26V16M15 35V21h9v14"/><path class="wash" d="M8 17 20 7l12 10v17H8Z"/><path d="m27 6-5 9 4 1-5 7"/>',robberyMap:'<path class="wash" d="M5 10 20 4l15 6v10q-1 10-15 17Q6 30 5 20Z"/><path d="M5 10 20 4l15 6v10q-1 10-15 17Q6 30 5 20Z"/><path d="M20 13v8m0 5v1" stroke-width="3.5"/>',murder:'<path class="wash" d="M14 21h12v15H14ZM20 3q-13 16 0 15T20 3"/><path d="M6 36h28M14 36V21h12v15M20 21v-5m0-13q-13 15 0 14T20 3M7 19l-3-2m29 2 3-2M10 11 8 8m22 3 2-3"/>',homeRobbery:'<path d="M3 19 20 5l17 14M7 16v19h12M32 15v4M14 35V21h5"/><rect class="wash" x="22" y="25" width="15" height="11" rx="3"/><path d="M25 25v-3a4 4 0 0 1 8 0v3m-4 5v2"/>',kidnapping:'<circle class="wash" cx="17" cy="17" r="13"/><path d="M26 26l10 10M9 26q1-6 8-6t8 6"/><circle cx="17" cy="13" r="4"/>',shooting:'<circle class="wash" cx="20" cy="20" r="13"/><path d="M20 2v10m0 16v10M2 20h10m16 0h10"/><circle cx="20" cy="20" r="3" fill="currentColor"/>',hijacking:'<path class="wash" d="M4 22 9 11q1-2 3-2h16q2 0 3 2l5 11v9H4Z"/><path d="M2 17h4m28 0h4M7 19h26M9 24h5m12 0h5M7 31v4h5v-4m16 0v4h5v-4"/>',armedRobbery:'<path class="wash" d="M9 30V20a11 11 0 0 1 22 0v10Z"/><path d="M4 31h32v5H4Zm11-7v-4q0-4 4-5M20 2v3M5 6l3 4m27-4-3 4M2 17l3 1m33-1-3 1"/>'};function ja(p){return`<svg aria-hidden="true" viewBox="0 0 40 40" width="38" height="38" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">${Ul[p]}</svg>`}function mi(p){let u=["Home","Map","List","Stats","Areas","Setup","Live"];return`<nav aria-label="Dashboard views">${$t.map((h,x)=>`<button type="button" data-a="tab:${x}" class="${p===x?"chosen":""}" ${p===x?'aria-current="page"':""} title="${h}" aria-label="${h}">${Pe(i0[x],19)}<span class="wide">${h}</span><span class="short" aria-hidden="true">${u[x]}</span></button>`).join("")}</nav>`}function ci(p,u,h,x,y){let M=[p.cat,p.level,p.source].filter(_=>_!=="all").length,D=[p.cat==="all"?null:p.data.categories[p.cat],p.level!=="all"?p.level:null,p.source!=="all"?p.source:null].filter(Boolean);return`<div class="toolbar" role="group" aria-label="Report filters">
 <div class="watch-select">${Pe(p.nearby?"Navigation":"MapPin")}${u}</div>
 ${pe("nearShortcut",p.nearby?"Back to watch":"Near me",p.nearby?"RotateCcw":"Crosshair","shortcut"+(p.nearby?" chosen":""))}
 <div class="period-select">${Pe("CalendarDays")}${h}</div>
 <button type="button" data-a="filters" class="more-filters" aria-expanded="${!p.fold}" aria-controls="extraFilters">${Pe("SlidersHorizontal")}<span>Filters</span>${M?`<b>${M}</b>`:""}${Pe("ChevronDown",15)}</button>
 <div id="extraFilters" class="filters ${p.fold?"folded":""}">
 ${x}${y}
 ${Object.keys(p.data.online||{}).length?me("source","Report source",{all:"All sources",...eA(p.sources)},p.source):""}
 ${p.config.compact?"":ue("keepFilters","Remember filters on this browser",p.keepFilters)}
 ${p.fold?"":pe("resetFilters","Reset filters","RotateCcw","link")}
 ${p.storageError?"<small>Browser storage unavailable</small>":""}
 </div>
 ${p.fold&&M?`<div class="active-filters"><small>${D.map(I).join(" \xB7 ")}</small>${pe("resetFilters","Reset filters","RotateCcw","link")}</div>`:""}</div>`}function jl(p,u){let h=Array(12).fill(0);for(let y of u){let M=11-Math.floor((p.end-y.time)*12/(p.days*ke));M>=0&&M<12&&h[M]++}let x=Math.max(...h,1);return`<span class="mini-bars" aria-hidden="true">${h.map((y,M)=>`<i style="--i:${M};height:${y?Math.max(10,100*y/x):0}%"></i>`).join("")}</span>`}function ql(p){return`<svg aria-hidden="true" class="dial" viewBox="0 0 44 44"><circle cx="22" cy="22" r="17" fill="none" stroke="currentColor" stroke-width="4" opacity=".17"/><circle cx="22" cy="22" r="17" pathLength="100" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="${p?"round":"butt"}" stroke-dasharray="${p} 100" transform="rotate(-90 22 22)" /></svg>`}function hi(p,u){let h=u.filter(Y=>p.data.levels.indexOf(Y.severity)>1).length,x=1/0,y="";for(let Y of u){let[F,oe]=nA(p.origin,Y);F<x&&(x=F,y=oe)}let M=["N","NE","E","SE","S","SW","W","NW"].indexOf(y)*45,D=u.length?`${x.toFixed(1)} <span>km ${y}</span>`:"\u2014",_=p.area==="monitoring"?"Nearest to centre":p.nearby?"Nearest to phone":"Nearest to home";return`<div class="metrics">${[["Radio","Reports",u.length,"mint",jl(p,u)],["ShieldAlert","High priority",h,"red",ql(u.length?h/u.length*100:0)],["Navigation",_,D,"amber",y?`<span class="bearing" aria-hidden="true" style="transform:rotate(${M-45}deg)">${Pe("Navigation",23)}</span>`:""],["Target","Watch areas",p.data.areas.length,"blue",di()]].map(([Y,F,oe,W,j],ie)=>`<section class="${W}" style="--i:${ie}"><div><small>${Pe(Y,16)}${F}</small><b>${oe}</b></div><div class="metric-art">${j}</div></section>`).join("")}</div>`}function gi(p){let u=p.data.briefing,h=p.active;if(!u?.breakins||!u.robberies||h?.paused||p.config.hide_news)return"";let x=O=>QA(p,O),y=Object.entries(u.feeds).some(([O,Y])=>O!=="alerts.live"&&Y.status==="Available"),M=(O,Y,F,oe)=>`<button type="button" data-a="${O}" style="--i:${oe}" class="mention-action topic-${O.split(":").pop()}${F?" matched":""}">${ja(O.split(":").pop())}<span>${Y}</span><b>${F||(y?0:"\u2014")}</b></button>`,D=Object.entries($A).map(([O,[,Y]],F)=>{let oe=ir(p,O).reduce((W,j)=>W+j.count,0);return{count:oe,html:M("seriousMap:"+O,Y,oe,F+2)}}),_=p.seriousOpen??D.some(O=>O.count>0);return`<div class="news-summary"><div class="news-heading"><strong>${Pe("RadioTower")}<span>News mentions</span></strong><small>Published within 30 days \xB7 Unverified</small></div>
 ${M("bulletinMap","Break-in mentions",u.breakins.filter(x).length,0)}
 ${M("robberyMap","Robbery mentions",u.robberies.filter(x).length,1)}
 <button type="button" class="serious-toggle" data-a="toggleSerious" aria-controls="seriousTopics" aria-expanded="${_}">${Pe("ShieldCheck")}<span>Serious crime</span>${Pe("ChevronDown",16)}</button>
 <div id="seriousTopics" class="serious-topics${_?"":" folded"}" role="group" aria-label="Serious crime">
 ${D.map(O=>O.html).join("")}
 <small>Named places only \xB7 Home and armed robberies are included in robbery mentions.</small></div></div>`}function xi(p){let u=p.data.briefing;if(!u?.groups||!u.breakins||!u.robberies||p.config.hide_news||p.active?.paused)return"";let h=[];for(let[x,[,y]]of Object.entries($A))for(let M of ir(p,x))h.push({topic:x,action:"seriousMap:"+x,title:y,g:M,time:M.latest});for(let[x,y,M]of[[u.breakins,"bulletinMap","Break-in mentions"],[u.robberies,"robberyMap","Robbery mentions"]])for(let D of x)y==="robberyMap"&&["Home robbery","Armed robbery"].includes(D.topic)||D.place&&D.published>=de()-30*ke&&!D.sources.includes("alerts.live")&&QA(p,D)&&h.push({topic:y,action:y,title:M,g:D,time:D.published});return h.length?`<div class="news-recap"><strong>Latest news by place</strong><small>Unverified \xB7 Publication time \xB7 SAST</small>
 ${h.sort((x,y)=>y.time-x.time).slice(0,3).map(({topic:x,action:y,title:M,g:D,time:_})=>`<button type="button" class="news-story topic-${x}" data-a="${y}">
 ${ja(x)}<span><strong>${M}</strong> \xB7 ${I(D.place)}<small>${I(D.sources.join(" + "))}${D.sources.length>1?" \xB7 Multiple outlets":""}${D.follow_up?" \xB7 Possible follow-up":""}</small><small>${ce(_)}${de()-_>ke?" \xB7 <em>Delayed</em>":""}</small></span>${Pe("ChevronRight",16)}</button>`).join("")}</div>`:""}var ht={breakins:"Break-in",robberies:"Robbery",murder:"Murder",homeRobbery:"Home invasion / robbery",kidnapping:"Kidnapping",shooting:"Shooting",hijacking:"Hijacking",armedRobbery:"Armed robbery"},qa=Object.keys(ht),ur={status:"Monitoring status",numbers:"Report counters",topics:"News shortcuts",local:"Map and recent incidents",brief:"Home briefing"};function ct(p){let u=Object.keys(ur);return[...new Set([...Array.isArray(p.widgets)?p.widgets.filter(h=>u.includes(h)):[],...u])]}var fr=(p,u,h,x="")=>`<div class="fact ${x}">${Pe(h,17)}<span><small>${I(p)}</small><strong>${I(u)}</strong></span></div>`;function Va(p,u="status"){let h=p.data,x=h.overview_health,y=h.insights||{},M=h.briefing;if(!x)return"";let D=x.total?`${x.active} / ${x.total}`:"Off",_=h.admin?h.settings.alerts?"Enabled":"Off":"Admin only",O=y.gps==null?"Off":y.gps?y.accuracy?`Active \xB7 \xB1${y.accuracy} m`:"Available":"Paused",Y=fr("Background GPS",O,"LocateFixed",y.gps?"mint":"amber"),F=fr("Notifications",_,"Bell",h.settings?.alerts?"mint":"amber");if(u==="gps")return`<section class="slim">${h.admin?Y+bi(y):"Administrator access required"}</section>`;if(u==="alerts")return`<section class="slim">${F}${h.admin?`<small>Last alert \xB7 ${ce(y.last)} SAST</small>${wi(y)}`:""}</section>`;let oe=M?[...(M.groups||[]).filter(ve=>!ve.sources.includes("alerts.live")&&!["Housebreaking","Robbery","Home robbery","Armed robbery"].includes(ve.topic)),...M.breakins||[],...M.robberies||[]].filter(ve=>ve.place&&QA(p,ve)&&de()-(ve.latest||ve.published)<=30*ke):[],W=new Map,j=0,ie=0;for(let ve of oe){let Ge=ve.latest||ve.published;j=Math.max(j,Ge),de()-Ge<=7*ke&&ie++;for(let Le of ve.sources)W.set(Le,(W.get(Le)||0)+1)}let se=x.total?x.active?oe.length?ie?W.size<2?"Limited":"Multiple sources":"Older only":"No matches":"Unavailable":"Off",fe=p.nearby?"Near me":p.area==="all"?"National":p.area==="monitoring"?"Monitoring area":"Selected watch",Ce=fr("RSS connected",D,"RadioTower",x.active===x.total&&x.total?"mint":"amber"),Ae=fr("Local news",se,"MapPin",se==="Multiple sources"?"":"amber"),Se=p.filtered?.reduce((ve,Ge)=>Math.max(ve,Ge.time),0),$e=[...W].sort((ve,Ge)=>Ge[1]-ve[1]).slice(0,12).map(([ve,Ge])=>{let Le=M.feeds[ve],xA=!Le?.published||de()-Le.published>7*ke;return`<li><strong>${I(ve)}</strong> \xB7 ${Ge} \xB7 ${Le?.status==="Available"?xA?"Stale":"Connected":"Unavailable"}<small>Latest RSS item \xB7 ${ce(Le?.published)} SAST</small></li>`}).join("");return`<details class="signal-panel" ${u==="coverage"?"open":""}><summary aria-label="Monitoring status">${Ce}${Ae}${h.admin&&u!=="coverage"?Y+F:""}${Pe("ChevronDown")}</summary>
 <div class="pulse-info"><h3>Monitoring status</h3><p>${fe} \xB7 ${ie} groups in 7 days \xB7 ${oe.length} in 30 days \xB7 ${W.size} publishers</p>
 <small>Latest named publication \xB7 ${ce(j)} SAST</small><small>Latest matching timed report \xB7 ${ce(Se)} SAST</small>
 <p>${x.stale} stale or undated \xB7 ${x.total-x.active} unavailable. ${x.total?oe.length?"Publishers can repeat the same story. Groups use the latest publication date.":"No matching named places. An event may be unpublished, outside the radius or missing a usable location.":"Enable national news in Settings."} Coverage cannot establish safety.</p>
 ${$e?`<strong>Publishers mentioning this area</strong><ul>${$e}</ul>`:""}
 ${h.admin?bi(y)+`<small>Last alert \xB7 ${ce(y.last)} SAST</small>`:""}</div></details>`}function bi(p){return(p.profiles||[]).map((u,h)=>`<small>Phone ${h+1} \xB7 ${I(u.profile)} \xB7 ${u.radius} km</small>`).join("")}function vi(p){return p.summary?`<section class="home-brief"><h3>${Pe("Activity")} Home briefing</h3><div class="split">${p.summary.map(u=>`<div><small>Last ${u.days===1?"24 hours":"7 days"} \xB7 Home</small><strong>${u.total} reports \xB7 ${u.priority} high or critical</strong>
 <small>Previous period \xB7 ${u.previous}${u.change!=null?` \xB7 ${u.change>0?"+":""}${u.change}%`:""}</small>
 ${u.leading?`<small>Most reported \xB7 ${I(u.leading)}</small>`:""}</div>`).join("")}</div>
 <small>Overnight \xB7 ${p.summary[0].overnight} reports \xB7 18:00\u201306:00 SAST</small>
 <small>${p.monitoring?"Monitoring area":"Home"} \xB7 ${p.overview_health.recent} news groups in 24h \xB7 ${I(p.overview_health.status)} \xB7 ${p.overview_health.stale} stale feeds</small>
 <small>Unverified. Home totals use saved reports. News uses publication times. Comparisons require at least ten reports in both periods.</small></section>`:""}function wi(p){return`<details class="decisions"><summary>Alert history \xB7 ${p.decisions?.length||0}</summary>
 <p>Only decisions recorded after enabling history are shown. Service acceptance does not confirm phone receipt.</p>
 ${(p.decisions||[]).map(u=>`<div><small>${ce(u.time)} SAST \xB7 ${I(Object.hasOwn(ht,u.kind)?ht[u.kind]:u.kind)}</small>${I(u.reason)}${u.count>1?" \xD7 "+u.count:""}</div>`).join("")}</details>`}var Lt=(p,u,h=qa)=>h.map(x=>ue("cw_"+p,ht[x],u?.includes(x),x)).join(""),Tt=(p,u,h,x=1,y=100)=>sA("cw_"+p,u,"number",h,`min="${x}" max="${y}"`);function yi(p){let u=p.data,h=u.insights||{},x=h.policy||{},y=Object.keys(p.h?.states||{}).filter(D=>D.startsWith("device_tracker.")&&p.h.states[D].attributes?.source_type==="gps"),M=Object.fromEntries(Object.entries(u.targets).filter(([D])=>D.startsWith("mobile_app_")));return`<section class="policy"><h3>Topic notifications</h3>
 <small>Unverified publications only. Turn on national news, notifications and Home alerts. Robbery mentions include home and armed robbery. Selecting a subtype gives it its own priority. One notice per story.</small>
 <details><summary>Additional fixed area topics</summary><div class="checks">${Lt("fixed",x.fixed,qa.slice(2))}</div><small>The two original switches are in Local news alerts.</small></details>
 <details><summary>Primary phone topics</summary>${ue("cw_independent","Use a separate phone selection",x.independent)}
 <small>Requires \u201CAlso match the background phone radius\u201D. Otherwise the phone inherits the fixed area topics.</small>
 <div class="checks">${Lt("phone",x.phone)}</div></details>
 <details><summary>Critical priority</summary><small>Other selected topics use High. These labels do not override phone Focus settings.</small><div class="checks">${Lt("critical",x.critical??qa.slice(2))}</div></details>
 <details><summary>Allow through Home quiet hours</summary><small>Applies to selected news topics on all configured phones. Leave empty to respect quiet hours.</small><div class="checks">${Lt("during_quiet",x.during_quiet)}</div></details></section>
 <section class="policy"><h3>Travel and household</h3>
 ${ue("cw_profiles","Automatic travel radius",x.profiles)}
 <small>Home and Away use the background radius. Significant movement between recent fixes activates Travelling for five minutes. Use a travel radius at least as large as the stationary radius.</small>
 ${Tt("travel","Travel radius \xB7 km",x.travel??10)}
 ${ue("cw_stale","Notify when GPS becomes unusable",x.stale)}
 ${ue("cw_arrival","Arrival briefings at enabled watches",x.arrival)}
 <small>Choose only consenting trackers and their own distinct Companion App destinations. Requires proximity alerts. Each phone uses its own radius, news topics and report switch. Home watch restrictions apply. Additional phone alerts stay separate from the primary phone.</small>
 ${[0,1,2].map(D=>{let _=x.phones?.[D]||{},O="cw_"+D;return`<details><summary>Additional phone ${D+1} \xB7 ${_.tracker?"Configured":"Off"}</summary>
 <div class="split">${me(O+"tracker","Tracker",{"":"Off",...eA(y),..._.tracker?{[_.tracker]:_.tracker}:{}},_.tracker||"")}
 ${me(O+"target","Companion destination",{"":"Choose destination",...M,..._.target&&!M[_.target]?{[_.target]:"Unavailable device"}:{}},_.target||"")}
 ${Tt(D+"radius","Stationary radius \xB7 km",_.radius??5)}${Tt(D+"travel","Travel radius \xB7 km",_.travel??10)}</div>
 ${ue(O+"reports","Proximity reports",_.reports)}${ue(O+"arrival","Arrival briefings",_.arrival)}${ue(O+"stale","GPS warnings",_.stale)}
 <div class="checks">${Lt(D+"topics",_.topics)}</div></details>`}).join("")}</section>
 <section class="policy"><h3>Briefings and diagnostics</h3>
 <small>Enable daily or Monday summaries in Notifications. Times use SAST.</small>
 <div class="split">${Tt("daily_minute","Daily minute",x.daily_minute??0,0,59)}
 ${me("cw_weekly_hour","Monday hour",{"-1":"Use summary hour",...eA(Array.from({length:24},(D,_)=>String(_)))},x.weekly_hour??-1)}
 ${Tt("weekly_minute","Monday minute",x.weekly_minute??0,0,59)}</div>
 ${ue("cw_coverage_warning","Notify when RSS coverage declines",x.coverage_warning)}
 ${ue("cw_history","Keep anonymous alert history for 7 days",x.history)}
 <small>Up to 100 decisions. Switching off clears this history.</small>
 ${wi(h)}${pe("simulate","Test GPS alert","Radar","link")}
 <output id="simResult" role="status"></output><small>Checks synthetic near, far and repeat reports in isolation. No phone message, location or live report.</small></section>`}function ki(p,u){let h=new FormData(p),x=_=>h.get("cw_"+_),y=_=>h.has("cw_"+_),M=_=>h.getAll("cw_"+_),D={phones:[]};for(let _ of["independent","profiles","arrival","stale","history","coverage_warning","gdelt","adaptive","entry_alerts","reminder","mail_alerts"])D[_]=y(_);for(let _ of["mail_entry","mail_folder","mail_sender","destination"])D[_]=x(_)||"";for(let _ of["window","destination_radius","proximity","daily_minute","weekly_minute","weekly_hour","travel"])D[_]=+x(_);for(let _ of["fixed","critical","during_quiet","phone"])D[_]=M(_);for(let _=0;_<3;_++)x(_+"tracker")&&D.phones.push({tracker:x(_+"tracker"),target:x(_+"target"),reports:y(_+"reports"),arrival:y(_+"arrival"),stale:y(_+"stale"),radius:+x(_+"radius"),travel:+x(_+"travel"),topics:M(_+"topics")});for(let _ of Object.keys(u))_.startsWith("cw_")&&delete u[_];return D}async function Ci(p){let u=p.root.querySelector("#simResult");u.textContent="Testing\u2026";try{let h=await p.call("simulate");u.textContent=h.matched&&h.duplicate&&h.outside?"Simulation passed \xB7 nearby matched \xB7 duplicate and distant reports suppressed":"Simulation failed"}catch{u.textContent="Simulation unavailable"}}function Si(p,u){let h=p.data.briefing,x=(u==="breakins"?h.breakins:u==="robberies"||u==="homeRobbery"||u==="armedRobbery"?h.robberies:h.groups).filter(y=>y.place&&!y.sources.includes("alerts.live")&&(["breakins","robberies"].includes(u)||y.topic===ht[u])).sort((y,M)=>(M.latest||M.published)-(y.latest||y.published));p.modal(ht[u],`<p>Nationwide \xB7 Unverified publication times \xB7 SAST</p>${x.slice(0,20).map(y=>`<p><strong>${I(y.place)}</strong> \xB7 ${ce(y.latest||y.published)}<br>${I(y.sources.join(" + "))}${y.follow_up?" \xB7 Possible follow-up":""}</p>`).join("")||"No matching news"}`)}function Mi(p){return`<h3>Display</h3>${me("animation","Motion",{normal:"Full",subtle:"Subtle",off:"Off"},p.animation||"normal")}
 ${ue("glass","Translucent panels",p.glass)}${ue("large","Large text",p.large)}${ue("wall","Wall tablet mode",p.wall)}
 ${ue("scan","Radar sweep",p.scan!==!1)}
 ${ue("follow","Follow phone by default",p.follow!==!1)}
 <h3>Overview widgets</h3><small>Drag to reorder or use the arrow buttons.</small>
 ${ct(p).map((u,h)=>`<div draggable="true" data-widget="${u}">${Pe("Layers")}${ue("hide_"+u,"Hide "+ur[u],p["hide_"+u])}
 <button type="button" data-step="-1" aria-label="Move ${ur[u]} up" ${h===0?"disabled":""}>\u2191</button>
 <button type="button" data-step="1" aria-label="Move ${ur[u]} down" ${h===4?"disabled":""}>\u2193</button></div>`).join("")}`}function Bi(p){let u=p.shadowRoot,h,x=(y,M)=>{let D=ct(p.config),_=D.indexOf(y);_<0||M<0||M>=D.length||(D.splice(_,1),D.splice(M,0,y),p.setConfig({...p.config,widgets:D}),p.dispatchEvent(new CustomEvent("config-changed",{detail:{config:p.config},bubbles:!0,composed:!0})))};u.addEventListener("dragstart",y=>{h=y.target.closest("[data-widget]")?.dataset.widget,h&&y.dataTransfer.setData("text/plain",h)}),u.addEventListener("dragend",()=>{h=null}),u.addEventListener("dragover",y=>{h&&y.preventDefault()}),u.addEventListener("drop",y=>{h&&(y.preventDefault(),x(h,ct(p.config).indexOf(y.target.closest("[data-widget]")?.dataset.widget)),h=null)}),u.addEventListener("click",y=>{let M=y.target.closest("[data-step]");if(!M)return;let D=M.closest("[data-widget]").dataset.widget;x(D,ct(p.config).indexOf(D)+Number(M.dataset.step))})}var Wa=`/* Compact source status, visible even when there are no incidents. */
.signal-panel,
.slim,
.home-brief {
  background: linear-gradient(
    110deg,
    color-mix(in srgb, var(--ink) 7%, var(--panel)),
    var(--panel) 60%
  );
  border: 1px solid var(--edge);
  border-radius: 14px;
  overflow-wrap: anywhere;
}
.signal-panel > summary {
  display: flex;
  align-items: center;
  gap: 12px;
  list-style: none;
  padding: 10px 15px;
  cursor: pointer;
}
.signal-panel > summary::-webkit-details-marker {
  display: none;
}
.signal-panel[open] > summary > svg {
  transform: rotate(180deg);
}
.signal-panel > summary > svg {
  color: var(--muted);
  margin-left: auto;
  flex: none;
}
.fact {
  flex: 1;
  display: flex;
  gap: 10px;
  align-items: center;
  min-width: 0;
}
.fact > svg,
.home-brief h3 svg {
  flex: none;
  color: var(--ink);
}
.fact.amber > svg {
  color: var(--amber);
}
.fact strong,
.fact small,
.pulse-info small,
.slim small,
.home-brief small,
.decisions small {
  display: block;
  line-height: 1.45;
}
.fact strong {
  color: var(--txt);
  font-size: 15px;
}
.fact small,
.pulse-info small,
.home-brief small,
.decisions small {
  color: var(--muted);
  font-size: 13px;
}
.pulse-info {
  border-top: 1px solid var(--edge);
  padding: 16px;
}
.pulse-info ul,
.checks {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(220px, 100%), 1fr));
  padding: 0;
  list-style: none;
  gap: 6px 12px;
}
.pulse-info li,
.home-brief .split > div,
.decisions > div {
  background: var(--subtle);
  padding: 10px 13px;
  border-radius: 10px;
}
.home-brief .split {
  margin: 12px 0;
}
.home-brief h3,
.map-key summary,
[data-widget] {
  display: flex;
  align-items: center;
  gap: 8px;
}
[data-widget] {
  cursor: grab;
  background: var(--panel);
  border-radius: 10px;
  padding: 6px;
}
[data-widget] label {
  margin-right: auto;
}
.policy details,
.decisions {
  padding-block: 8px;
  border-top: 1px solid var(--edge);
}
.policy summary,
.decisions summary {
  min-height: 44px;
  cursor: pointer;
  line-height: 1.5;
  padding: 10px 0;
  color: var(--ink);
  font-weight: 600;
}
.policy .checks {
  margin-block: 8px;
}
.policy .switch {
  min-width: 0;
  overflow-wrap: anywhere;
}
.decisions[open] {
  max-height: 340px;
  overflow: auto;
}
.decisions > div {
  margin-bottom: 6px;
}
.map-key {
  position: absolute;
  z-index: 700;
  right: 10px;
  bottom: 32px;
  max-width: calc(100% - 20px);
  background: var(--panel);
  color: var(--txt);
  border-radius: 12px;
  border: 1px solid var(--edge);
  box-shadow: 0 4px 16px #03081233;
}
.map-key summary {
  min-height: 44px;
  cursor: pointer;
  padding: 8px 12px;
  font-weight: 600;
  list-style: none;
}
.map-key .legend {
  margin: 0;
  padding: 6px 12px 12px;
}
.layer-controls svg,
.map-key summary svg {
  color: var(--ink);
}
.layer-controls {
  padding: 6px 12px;
  border: 1px solid var(--edge);
  border-radius: 12px;
  background: var(--subtle);
}
.map-tune:empty {
  display: none;
}
#map .radar-spot {
  pointer-events: none;
}
.radar-spot i {
  position: absolute;
  pointer-events: none;
  border-radius: 50%;
  width: calc(2 * var(--beam));
  height: calc(2 * var(--beam));
  inset: calc(-1 * var(--beam));
  opacity: 0;
  background: conic-gradient(
    transparent 0 284deg,
    color-mix(in srgb, var(--ink) 23%, transparent) 359deg,
    transparent
  );
}
dialog.drawer[open] {
  margin: auto auto max(14px, env(safe-area-inset-bottom));
  border-radius: 24px 24px 14px 14px;
  max-height: 82dvh;
}
dialog.drawer::before {
  content: "";
  display: block;
  width: 44px;
  height: 4px;
  background: var(--edge);
  border-radius: 4px;
  margin: 0 auto 12px;
}
.glass:not(.contrast) :is(section, .signal-panel, .news-summary) {
  backdrop-filter: blur(14px);
  background-color: color-mix(in srgb, var(--panel) 84%, transparent);
}
.wall main {
  padding: 14px;
  gap: 12px;
}
.wall nav {
  position: sticky;
  top: 0;
  z-index: 800;
  background: var(--panel);
}
.wall button,
.wall select {
  min-height: 50px;
}
.wall .main .canvas {
  min-height: clamp(370px, 49vh, 760px);
}
.wall .brand small,
.wall header .actions {
  display: none;
}
.large
  :is(
    p,
    button,
    select,
    input,
    label,
    small,
    .fact strong,
    .mention-action span,
    .news-summary small,
    .report small,
    .metrics small
  ) {
  font-size: max(16px, 1.05rem);
  line-height: 1.4;
}
.large main {
  font-size: 18px;
}
@container (max-width:770px) {
  .signal-panel > summary {
    gap: 8px;
    padding: 8px 10px;
  }
  .fact {
    gap: 6px;
  }
  .signal-panel > summary > .fact:nth-child(n + 3) {
    display: none;
  }
  .signal-panel > summary .fact strong {
    font-size: 13px;
  }
  .signal-panel > summary .fact small {
    font-size: 12px;
  }
}
@container (max-width:400px) {
  .fact > svg {
    display: none;
  }
  .large .news-summary,
  .large .news-summary .serious-topics:not(.folded) {
    grid-template-columns: minmax(0, 1fr);
  }
  [data-widget] > svg {
    display: none;
  }
}
@media (prefers-reduced-motion: no-preference) {
  @keyframes cw-beam {
    0% {
      transform: rotate(0);
      opacity: 0;
    }
    12%,
    75% {
      opacity: 1;
    }
    100% {
      transform: rotate(360deg);
      opacity: 0;
    }
  }
  @keyframes cw-new {
    0%,
    100% {
      box-shadow: 0 0 0 0 transparent;
    }
    35% {
      box-shadow: 0 0 0 10px color-mix(in srgb, var(--amber) 42%, transparent);
    }
  }
  @keyframes cw-drawer {
    from {
      opacity: 0.4;
      translate: 0 24px;
    }
  }
  .radar-spot i {
    animation: cw-beam 2.6s ease-in-out;
    animation-iteration-count: 1;
  }
  #map .just-in {
    border-radius: 50%;
    animation: cw-new 1.25s ease-out 3;
  }
  .drawer[open] > p {
    animation: cw-drawer 0.19s ease-out;
  }
  .subtle-motion *,
  .subtle-motion *::before {
    animation-duration: 0.22s !important;
    animation-iteration-count: 1 !important;
    animation-delay: 0s !important;
  }
  .subtle-motion .radar-spot {
    display: none;
  }
}
.still *,
.still *::before,
.still *::after {
  animation: none !important;
  transition: none !important;
}

@container (max-width:700px) {
  main:has(.signal-panel) {
    gap: 7px;
  }
  main:has(.signal-panel) .metrics section {
    padding-block: 5px;
  }
  main:has(.signal-panel) .metrics b {
    margin-top: 1px;
  }
  .signal-panel > summary {
    padding-block: 3px;
    min-height: 44px;
  }
  main:has(.signal-panel) .mapbox {
    padding-top: 6px;
  }
}

.intelligence,
.intel-grid,
.intel-stats,
.source-row summary,
.intel-entry {
  display: grid;
  gap: 14px;
  min-width: 0;
  align-items: start;
}
.intelligence {
  overflow-wrap: anywhere;
}
.intel-grid {
  grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
}
.intel-stats {
  grid-template-columns: repeat(4, minmax(0, 1fr));
  margin: 15px 0;
}
.live-banner {
  background: linear-gradient(
    115deg,
    color-mix(in srgb, var(--ink) 9%, var(--panel)),
    var(--panel) 68%
  );
}
.intelligence .line {
  flex-wrap: wrap;
  gap: 8px;
}
.intelligence .line label {
  max-width: 100%;
}
.intelligence .line select {
  max-width: 100%;
}
.intel-stats > div {
  background: var(--subtle);
  border: 1px solid var(--edge);
  border-radius: 13px;
  padding: 14px;
  min-height: 95px;
}
.intel-stats strong {
  font-size: clamp(18px, 2cqw, 27px);
  font-variant-numeric: tabular-nums;
}
.intelligence small {
  display: block;
  color: var(--muted);
  line-height: 1.55;
  font-size: 12px;
}
.intel-stats svg {
  color: var(--ink);
  float: right;
}
.intel-stats small {
  margin-bottom: 10px;
}
.intelligence h4 {
  color: var(--ink);
  font-size: 13px;
  margin: 19px 0 5px;
}
.intel-entry {
  grid-template-columns: auto minmax(0, 1fr) auto;
  padding: 15px 0;
  border-top: 1px solid var(--edge);
  font-size: 14px;
  align-items: center;
}
.intel-entry > svg,
.source-row strong,
.intelligence h3 svg {
  color: var(--ink);
}
.intel-entry.news > svg {
  color: var(--amber);
}
.intel-entry small {
  margin-top: 4px;
}
.intel-entry.search > svg,
.intel-entry.mail > svg {
  color: var(--muted);
}
.source-row summary {
  grid-template-columns: minmax(0, 1fr) 18% 44px 58px;
  align-items: center;
  gap: 7px;
  cursor: pointer;
  min-height: 52px;
  font-size: 13px;
  padding: 9px 0;
  border-top: 1px solid var(--edge);
  font-variant-numeric: tabular-nums;
}
.source-row summary::-webkit-details-marker {
  display: none;
}
.source-row summary > span:first-child::before {
  content: "\u203A ";
  color: var(--ink);
}
.source-row[open] summary > span:first-child::before {
  content: "\u2304 ";
}
.source-row b {
  text-align: right;
}
.source-row div {
  padding: 11px;
  background: var(--subtle);
  border-radius: 9px;
  margin-bottom: 9px;
}
.source-row div small + small {
  margin-top: 6px;
}
.meter {
  height: 6px;
  background: var(--edge);
  border-radius: 9px;
  overflow: hidden;
}
.meter i {
  display: block;
  background: var(--ink);
  height: 100%;
  border-radius: 9px;
}
@container (max-width:1080px) {
  nav .wide {
    display: none;
  }
  nav .short {
    display: inline;
  }
}
@container (max-width:850px) {
  .intel-grid {
    grid-template-columns: 1fr;
  }
  .intel-stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@container (max-width:700px) {
  nav {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 3px;
  }
  nav button:last-child {
    grid-column: span 2;
  }
  nav button,
  .auto nav button {
    padding: 5px 0;
    gap: 3px;
    font-size: 11px;
  }
}
@container (max-width:520px) {
  .intel-stats {
    gap: 7px;
  }
  .intel-stats > div {
    padding: 10px;
  }
  .intel-entry {
    gap: 8px;
    grid-template-columns: auto minmax(0, 1fr);
  }
  .intel-entry > :last-child {
    grid-column: 2;
    justify-self: start;
  }
  .intelligence .line label {
    width: 100%;
    min-width: 0;
  }
  .source-row summary {
    grid-template-columns: minmax(0, 1fr) 40px 55px;
  }
  .meter {
    display: none;
  }
}
@container (max-width:390px) {
  nav button svg {
    display: none;
  }
  .intel-stats svg {
    display: none;
  }
}

@container (min-width:361px) and (max-width:700px) {
  nav {
    display: grid;
    grid-template-columns: 1.22fr 1fr 1fr 1fr 1fr 1.18fr 1fr;
    gap: 1px;
  }
  nav button:last-child {
    grid-column: auto;
  }
  nav button,
  .auto nav button {
    flex-direction: column;
    font-size: 11px;
    letter-spacing: -0.02em;
  }
  nav button svg {
    display: block;
  }
}
`;function Di(p){let u=p.insights||{},h=u.policy||{},x={"":"Off",...u.inboxes},y=Object.fromEntries(p.areas.map(M=>[M.id,M.name]));return`<section class="policy"><h3>Discovery and freshness</h3>
 ${me("cw_window","Publication window",{6:"6 hours",12:"12 hours",24:"24 hours",48:"48 hours"},h.window??6)}
 <small>Older publications beyond six hours carry a Delayed label. Archive pages and first checks stay silent. Changing this window starts a fresh baseline.</small>
 ${ue("cw_adaptive","Adaptive RSS checks",h.adaptive)}
 <small>Prioritise active regional sources with conditional requests or a published interval. Checks range from about 15 minutes to six hours. Publisher limits take precedence.</small>
 ${ue("cw_gdelt","Experimental national search \xB7 GDELT",h.gdelt)}
 <small>Searches South African publications hourly with general crime terms. No saved place or location is sent. Results use discovery time, appear only in Live Intelligence for administrators and never alert. Rate limits can leave gaps.</small>
 </section><section class="policy"><h3>Private bulletins</h3>
 <small>Use a dedicated authorised HA IMAP folder, including for optional Google Alerts. Match the last five characters of the integration entry ID. The sender filter alone cannot authenticate an email. HA event data and logs may contain personal information.</small>
 ${me("cw_mail_entry","IMAP entry",x,h.mail_entry||"")}
 <label>Exact folder<input name="cw_mail_folder" maxlength="160" value="${I(h.mail_folder||"")}" autocomplete="off" placeholder="Bulletins"></label>
 <label>Approved sender<input name="cw_mail_sender" type="email" maxlength="160" autocomplete="off" value="${I(h.mail_sender||"")}" placeholder="bulletins@example.org"></label>
 ${ue("cw_mail_alerts","Notify for selected local email topics",h.mail_alerts)}
 <small>At most once an hour for matching monitoring-area mail sent within six hours. Uses Home quiet hours. Only coarse classifications appear in the administrator timeline. Disabling or changing the mailbox clears the retained bulletin list.</small>
 </section><section class="policy"><h3>Proximity and destinations</h3>
 <small>Primary tracker only. Requires Home alerts, notifications and background proximity alerts. Applies only to timed local, file or HA sensor reports up to 15 minutes old.</small>
 ${ue("cw_entry_alerts","Alert on entering a recent report radius",h.entry_alerts)}
 ${ue("cw_reminder","One reminder after five minutes nearby",h.reminder)}
 ${me("cw_proximity","Raise nearby priority",{0:"Off",1:"Within 1 km",2:"Within 2 km",5:"Within 5 km"},h.proximity??0)}
 ${me("cw_destination","Destination watch",{"":"Off",...y},h.destination||"")}
 ${sA("cw_destination_radius","Radius while inside destination \xB7 km","number",h.destination_radius??5,'min="1" max="100"')}
 <small>The destination radius replaces the travel or normal radius while inside this watch. It does not move the watch.</small></section>`}var gt=p=>{if(!p)return"No data";let u=Math.max(0,Math.floor((de()-p)/60));return u<60?u+" min ago":u<1440?Math.floor(u/60)+" h ago":Math.floor(u/1440)+" d ago"},at=p=>p?ce(p)+" SAST":"Unknown";function Wl(p){let u=p.matches?Math.round(100*p.located/p.matches):null;return`<details class="source-row"><summary><span>${I(p.name)}<small>${p.failures?"Unavailable":gt(p.published)} \xB7 ${p.classified} named</small></span><span class="meter"><i style="width:${u??0}%"></i></span><strong>${u===null?"\u2014":u+"%"}</strong><b>${p.local30} / ${p.local90}</b></summary>
 <div><small>Checked \xB7 ${at(p.checked)}<br>Next check \xB7 ${at(p.next)} \xB7 ${p.failures} consecutive failures ${I(p.reason||"")}</small>
 <small>Latest named match \xB7 ${at(p.latest)}<br>Mean time from publication to first check \xB7 ${p.delay==null?"Unknown":p.delay+" min"} \xB7 ${p.follow} possible follow-ups</small>
 <small>Latest feed \xB7 ${p.items} entries \xB7 ${p.matches} classifications \xB7 ${p.located} located \xB7 ${p.duplicates} repeated matches \xB7 ${p.excluded} unmatched or excluded<br>${p.invalid||0} invalid or outside window \xB7 ${p.negated||0} negative or disputed wording \xB7 ${Math.max(0,p.matches-p.located)} without a unique place</small></div></details>`}function Pi(p,u){let h=p.data,x=h.briefing||{},y=h.overview_health||{},M=x.quality||[],D=h.admin?h.insights?.discovery||{}:{},_=p.liveScope||"all",O=de()-30*ke,Y=[],F=(Ae,Se,$e,ve)=>{Ae.published>=O&&QA(p,Ae)&&Y.push({type:Se,t:Ae.published,topic:ve,source:$e,place:Ae.place,found:Ae.found,day:Ae.reported_day,follow:Ae.follow_up,archive:Ae.archive})};for(let Ae of h.reports)Ae.time>=O&&(!p.active||EA(p.active,Ae))&&Y.push({type:"report",t:Ae.time,topic:h.categories[Ae.category]||"Report",source:Ae.source,found:Ae.received,id:Ae.id});for(let Ae of[...x.breakins||[],...x.robberies||[],...x.serious||[]])F(Ae,"news",Ae.sources.join(" \xB7 "),Ae.topic||"Break-in");for(let[Ae,Se]of Object.entries(D))for(let $e of Se.rows||[])F($e,Ae,Ae==="mail"?"Private bulletin":"GDELT",$e.topic);Y.sort((Ae,Se)=>Se.t-Ae.t);let oe=Y.filter(Ae=>_==="all"||Ae.type===_),W=["Today","Yesterday","Previous 7 days","Previous 30 days"],j=W.map(()=>[]);for(let Ae of oe.slice(0,p.limit||40)){let Se=Math.floor((de()+7200)/ke)-Math.floor((Ae.t+7200)/ke);j[Se<=0?0:Se===1?1:Se<7?2:3].push(Ae)}let ie={news:"Published",mail:"Email sent",search:"Indexed",report:"Reported occurrence"},se=Ae=>`<article class="intel-entry ${Ae.type}">${Pe(Ae.type==="report"?"MapPin":Ae.type==="mail"?"ShieldCheck":"Radio",18)}
 <div><strong>${I(Ae.topic)}${Ae.place?" \xB7 "+I(Ae.place):""}</strong>
 <small>${I(Ae.source)}${Ae.archive?" \xB7 Archive":""}${Ae.follow?" \xB7 Possible follow-up":""}</small>
 <small>${ie[Ae.type]} \xB7 ${at(Ae.t)}${Ae.day?" \xB7 Reported date "+I(Ae.day):""}<br>First seen \xB7 ${at(Ae.found)}</small></div>
 ${Ae.id?pe("detail:"+I(Ae.id),"Details","ChevronRight","link"):`<small>${gt(Ae.t)}</small>`}</article>`,fe=(Ae,Se,$e)=>`<div>${Pe(Ae,19)}<small>${Se}</small><strong>${$e}</strong></div>`,Ce=Y.find(Ae=>Ae.type==="news");return`<div class="intelligence"><section class="live-banner"><div class="line"><h3>${Pe("RadioTower")} Live Intelligence</h3>${p.nearby?"":u}</div>
 <div class="intel-stats">${fe("Radio","RSS connected",y.total?y.active+" / "+y.total:"Off")}${fe("Clock","Stale or undated",y.total?y.stale:"\u2014")}${fe("MapPin","Mentions \xB7 7 days",y.active?Y.filter(Ae=>Ae.type==="news"&&Ae.t>=de()-7*ke).length:"\u2014")}${fe("Activity","Latest publication",gt(Ce?.t))}</div>
 <p>Last successful RSS check \xB7 ${at(Math.max(0,...M.map(Ae=>Ae.checked||0)))}</p>
 <small>Unverified \xB7 Public place centres are approximate. Publication and discovery times do not establish when a crime happened. Missing coverage cannot establish safety.</small>
 ${Object.entries(D).map(([Ae,Se])=>`<p>${Ae==="mail"?"Private bulletins":"GDELT \xB7 experimental"} \xB7 ${I(Se.status||"Waiting")} \xB7 ${gt(Se.checked)}${Se.next?" \xB7 Next check "+at(Se.next):""}</p>`).join("")}
 ${h.online?.["FORGE Map"]?`<p>FORGE Map \xB7 ${I(h.online["FORGE Map"].status)} \xB7 Latest timed report ${gt(h.online["FORGE Map"].latest)} \xB7 Checked ${gt(h.online["FORGE Map"].checked)}</p>`:""}</section>
 <div class="intel-grid"><section><div class="line"><h3>Timeline</h3>${me("liveScope","Show",{all:"All updates",report:"Timed reports",news:"RSS mentions",..."search"in D?{search:"National search"}:{},..."mail"in D?{mail:"Private bulletins"}:{}},_)}</div>
 ${j.map((Ae,Se)=>Ae.length?`<h4>${W[Se]}</h4>${Ae.map(se).join("")}`:"").join("")||"<p>No matching updates in 30 days.</p>"}
 ${oe.length>(p.limit||40)?pe("liveMore","Show more","Plus"):""}
 </section><section><h3>Source performance</h3><p>${h.monitoring?"Monitoring area":"Home"} \xB7 Front pages since tracking began. Counts reflect classified mentions, including follow-ups.</p>
 <small>Located share of the latest classifications \xB7 Local matches over 30 / 90 days. Expand for exclusions and publication delays.</small>
 ${M.map(Wl).join("")||"<p>No RSS diagnostics available yet.</p>"}</section></div></div>`}var Ya=`:host {
  display: block;
  container-type: inline-size;
}
ha-card,
dialog {
  --bg: #081524;
  --panel: #102136;
  --edge: #223750;
  --txt: #f2f7ff;
  --muted: #a4b7ce;
  --accent: #53e5be;
  --red: #ff7480;
  --amber: #ffc364;
  --blue: #7cbaff;
  color-scheme: dark;
  color: var(--txt);
  background: var(--bg);
  font:
    14px/1.45 Inter,
    Roboto,
    system-ui,
    sans-serif;
}
ha-card {
  display: block;
  border-radius: 20px;
  border: 1px solid var(--edge);
  overflow: hidden;
}
.light,
.light dialog {
  --bg: #edf3f8;
  --panel: white;
  --edge: #d3dfe9;
  --txt: #102136;
  --muted: #52677d;
  --accent: #00755e;
  --red: #bd243e;
  --amber: #99540a;
  --blue: #225fc1;
  color-scheme: light;
}
* {
  box-sizing: border-box;
}
main {
  display: grid;
  gap: 16px;
  padding: 22px;
  grid-template-columns: minmax(0, 1fr);
  background: radial-gradient(ellipse at top left, #2878ad14, transparent 54%);
}
section,
dialog {
  border: 1px solid var(--edge);
  border-radius: 17px;
  background: var(--panel);
  padding: 17px;
  box-shadow: 0 6px 20px #0000000d;
  min-width: 0;
}
header,
.brand,
.line,
nav,
.tools,
.status,
.notice,
.legend,
.legend span,
.switch,
.metrics section,
button,
.badge,
.home,
.cluster,
.tile,
.empty {
  display: flex;
  align-items: center;
  gap: 9px;
}
header,
.line {
  justify-content: space-between;
  gap: 12px;
}
.brand {
  margin-right: auto;
  gap: 13px;
}
.brand svg {
  width: 45px;
  height: 51px;
}
h2,
h3,
p {
  margin: 0;
}
h2 {
  font-size: 25px;
  line-height: 1.24;
  letter-spacing: -0.8px;
  font-weight: 740;
}
h3 {
  font-size: 17px;
  letter-spacing: -0.3px;
  margin: 4px 0 10px;
}
.line h3 {
  margin: 0;
}
.line {
  margin-bottom: 12px;
}
p,
small,
.notice,
.legend,
.bar,
label {
  font-size: 13px;
  color: var(--muted);
}
p {
  margin: 12px 0;
  overflow-wrap: anywhere;
}
small,
.bar,
.legend,
.notice {
  font-size: 12px;
}
.mint,
h2 span,
a,
.link,
.chosen,
output {
  color: var(--accent);
}
.red,
.l3,
output {
  color: var(--red);
}
.amber,
.l1 {
  color: var(--amber);
}
.blue,
.l0 {
  color: var(--blue);
}
.l2 {
  color: #ff9259;
}
.light .l2 {
  color: #b93a00;
}
.status,
.badge,
.tile {
  background: color-mix(in srgb, currentColor 11%, transparent);
  border-radius: 11px;
  justify-content: center;
}
.status {
  font-size: 12px;
  font-weight: 650;
  padding: 8px 12px;
  border-radius: 30px;
}
i {
  display: inline-block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: currentColor;
}
button,
input,
select {
  font: inherit;
  color: var(--txt);
  background: var(--panel);
  border: 1px solid var(--edge);
  border-radius: 10px;
  padding: 9px 12px;
  min-width: 0;
}
button {
  cursor: pointer;
  justify-content: center;
  font-size: 13px;
  font-weight: 600;
  transition: background 0.18s ease;
  min-height: 38px;
}
button svg,
.notice svg,
.badge,
.tile {
  flex-shrink: 0;
}
button:hover {
  background: color-mix(in srgb, var(--accent) 13%, var(--panel));
}
button:focus-visible,
input:focus-visible,
select:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: -2px;
}
.primary,
.primary:hover {
  background: #51e2ba;
  color: #08283a;
  border: 0;
}
.link {
  padding: 3px;
  background: none;
  border: 0;
  min-height: 30px;
  font-size: 12px;
}
nav {
  gap: 4px;
  border-bottom: 1px solid var(--edge);
}
nav button {
  border: 0;
  flex: 1;
  border-radius: 10px 10px 0 0;
  white-space: nowrap;
  background: none;
  color: var(--muted);
  padding: 13px 6px;
  border-bottom: 2px solid transparent;
}
nav .chosen {
  background: color-mix(in srgb, var(--accent) 8%, transparent);
  border-bottom-color: var(--accent);
}
.filters,
.metrics,
.split,
.main {
  display: grid;
  gap: 14px;
  grid-template-columns: repeat(4, minmax(0, 1fr));
}
.split {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}
.main {
  grid-template-columns: 1.45fr minmax(315px, 1fr);
}
label {
  display: grid;
  gap: 5px;
  font-weight: 500;
  min-width: 0;
}
label select,
label input:not([type="checkbox"]) {
  width: 100%;
  font-size: 14px;
  min-height: 41px;
}
.notice {
  margin-top: -4px;
  flex-wrap: wrap;
}
.notice span:last-child {
  margin-left: auto;
}
.metrics section {
  gap: 13px;
}
.tile {
  width: 42px;
  height: 42px;
  border-radius: 13px;
}
.metrics b {
  display: block;
  font-size: 24px;
  letter-spacing: -0.8px;
  line-height: 1.32;
}
.empty {
  flex-direction: column;
  justify-content: center;
  padding: 48px 0;
  color: var(--muted);
  text-align: center;
  font-size: 13px;
  min-height: 210px;
}
.empty strong {
  color: var(--txt);
  font-size: 15px;
}
.report {
  width: 100%;
  padding: 13px 0;
  justify-content: start;
  text-align: left;
  background: none;
  border: 0;
  border-bottom: 1px solid var(--edge);
  border-radius: 0;
}
.report:last-child {
  border-bottom: 0;
}
.report small {
  display: block;
  font-weight: 450;
  margin-top: 3px;
}
.right {
  margin-left: auto;
  text-align: right;
  white-space: nowrap;
}
.badge {
  width: 35px;
  height: 35px;
}
.mapbox {
  display: flex;
  flex-direction: column;
  gap: 11px;
}
.mapbox .line {
  margin: 0;
}
.canvas {
  flex: 1;
  position: relative;
  isolation: isolate;
  min-height: clamp(520px, 65vh, 760px);
  border-radius: 12px;
  overflow: hidden;
}
.main .canvas {
  min-height: 370px;
}
#map {
  position: absolute;
  inset: 0;
  background: #0a2136;
  z-index: 0;
}
.float {
  position: absolute;
  top: 10px;
  right: 10px;
  padding: 8px;
}
.legend,
.tools {
  flex-wrap: wrap;
  gap: 12px;
}
.legend span {
  gap: 5px;
}
.legend span:last-child {
  margin-left: auto;
}
.mapnote {
  position: absolute;
  bottom: 24px;
  left: 5px;
  background: #0d2238;
  color: white;
  font-size: 11px;
}
.marker .badge,
.home,
.cluster {
  border-radius: 50%;
  justify-content: center;
  background: #102238;
  border: 2px solid;
  box-shadow: 0 2px 9px #0006;
}
.marker .badge {
  color: white;
}
.marker .l0 {
  background: #2264a7;
}
.marker .l1 {
  background: #aa620c;
}
.marker .l2 {
  background: #cd4e10;
}
.marker .l3 {
  background: #d62d48;
}
.cluster {
  background: #12334a;
  color: white;
  border-color: #62e8c2;
  font-size: 15px;
  font-weight: 700;
}
.home {
  color: #51e2ba;
}
.place {
  text-shadow:
    0 1px 3px #031120,
    0 0 4px #031120;
  color: #d9ecff;
  text-align: center;
  font-weight: 600;
  pointer-events: none !important;
  font-size: 12px;
}
.leaflet-bar a {
  background: #0c1d31;
  color: white;
  border-color: #395168;
}
.leaflet-control-attribution {
  font-size: 10px;
}
.search {
  position: relative;
}
.search svg {
  position: absolute;
  left: 12px;
  top: 12px;
  color: var(--muted);
}
.search input {
  width: 100%;
  padding-left: 40px;
}
#results:not(:empty) {
  position: absolute;
  background: var(--panel);
  z-index: 5;
  padding: 6px;
  width: 100%;
  box-shadow: 0 10px 20px #0003;
  max-height: 250px;
  overflow: auto;
}
#results button {
  width: 100%;
  justify-content: start;
}
.switch {
  font-size: 13px;
  color: var(--txt);
  padding: 4px 0;
  cursor: pointer;
}
input[type="checkbox"] {
  width: 17px;
  height: 17px;
  margin: 0;
  accent-color: var(--accent);
}
dialog {
  max-height: 90dvh;
  width: min(460px, 93vw);
  padding: 22px;
}
dialog::backdrop {
  background: #020b18b8;
}
form {
  display: grid;
  gap: 13px;
}
fieldset {
  border: 1px solid var(--edge);
  border-radius: 12px;
  min-width: 0;
}
#settings section {
  display: grid;
  align-content: start;
  gap: 12px;
}
#settings p {
  margin: 0;
}
output:not(:empty) {
  display: block;
  padding: 8px;
}
.bar {
  display: grid;
  grid-template-columns: minmax(86px, 36%) 1fr auto;
  align-items: center;
  gap: 9px;
  margin: 8px 0;
}
.bar b {
  color: var(--txt);
}
meter {
  display: block;
  width: 100%;
  height: 14px;
  accent-color: var(--accent);
  background: transparent;
}
meter::-webkit-meter-bar {
  background: var(--edge);
  border: none;
}
meter::-webkit-meter-optimum-value {
  background: var(--accent);
}
.prev::-webkit-meter-optimum-value {
  background: var(--muted);
}
.scroll {
  max-height: 270px;
  overflow: auto;
}
.saps small {
  color: var(--amber);
  font-weight: 650;
}
.full {
  position: fixed;
  inset: 0;
  z-index: 99999;
  overflow: auto;
  border-radius: 0;
}
.full main {
  padding: 0;
}
.full main > :not(.mapbox, .main, dialog),
.full .main > :not(.mapbox),
.full .mapbox > :not(.canvas) {
  display: none;
}
.full .main {
  display: block;
}
.full .mapbox {
  padding: 0;
  border: 0;
}
.full .canvas {
  height: 100dvh;
  flex: auto;
  border-radius: 0;
}
@container (max-width:850px) {
  main {
    padding: 15px;
    gap: 12px;
  }
  nav {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  nav button {
    padding: 10px 3px;
  }
  .metrics section {
    padding: 11px;
    gap: 7px;
  }
  .metrics .tile {
    width: 32px;
    height: 32px;
  }
  .metrics b {
    font-size: 20px;
  }
  .main {
    grid-template-columns: 1fr;
  }
}
@container (max-width:640px) {
  main {
    padding: 12px;
  }
  header {
    flex-wrap: wrap;
    gap: 8px;
  }
  .brand {
    gap: 8px;
  }
  .brand svg {
    width: 33px;
    height: 39px;
  }
  h2 {
    font-size: 20px;
  }
  .brand small {
    font-size: 11px;
  }
  header .primary {
    padding: 8px;
    font-size: 12px;
  }
  .status {
    order: 3;
    padding: 3px 8px;
    font-size: 11px;
  }
  .filters,
  .metrics {
    grid-template-columns: 1fr 1fr;
    gap: 8px;
  }
  .split {
    grid-template-columns: 1fr;
  }
  nav button {
    flex-direction: column;
    gap: 4px;
    font-size: 11px;
  }
  .notice {
    display: block;
    font-size: 11px;
  }
  .notice svg {
    display: none;
  }
  .notice span {
    display: block;
  }
  section {
    padding: 12px;
  }
  .metrics small,
  .report small,
  .legend {
    font-size: 11px;
  }
  label select {
    padding: 8px;
    font-size: 13px;
  }
  .legend {
    gap: 8px;
  }
  .legend span:last-child {
    display: none;
  }
  .main .canvas {
    min-height: 310px;
  }
  .canvas {
    min-height: 450px;
  }
}
@container (max-width:360px) {
  .metrics .tile {
    display: none;
  }
  .report {
    font-size: 12px;
  }
  .brand small {
    display: none;
  }
  header .primary svg {
    display: none;
  }
}
@media (prefers-reduced-motion: reduce) {
  * {
    transition: none !important;
    animation: none !important;
  }
}

.activity,
#district,
.play {
  background: var(--panel);
  color: var(--muted);
  padding: 12px 16px;
  border-radius: 13px;
  font-size: 13px;
  border: 1px solid var(--edge);
}
.activity,
.play {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}
.activity strong,
#district strong {
  color: var(--txt);
}
.play input {
  flex: 1;
  min-width: 100px;
  accent-color: var(--accent);
}
header {
  flex-wrap: wrap;
}
nav button {
  white-space: normal;
  overflow-wrap: anywhere;
}
#district {
  border-left: 3px solid var(--amber);
}
@container (max-width:520px) {
  .play small {
    width: 100%;
  }
  .activity {
    display: grid;
    gap: 5px;
  }
  header button {
    flex: auto;
  }
  .brand {
    flex-basis: 55%;
  }
  .status {
    order: 0;
  }
}

.urgent {
  color: var(--amber);
  border-color: var(--amber);
}
output:empty {
  display: none;
}
output[role="status"] {
  color: var(--accent);
}
header .only {
  flex: none;
}
.compact .empty {
  min-height: auto;
  padding: 12px 0;
}
.legend span:last-child {
  display: flex;
}

.nearby {
  display: grid;
  gap: 9px;
  border-left: 3px solid var(--accent);
}
.nearby .tracker-id {
  overflow-wrap: anywhere;
  user-select: text;
  font-family: monospace;
}
.nearby [role="status"] {
  font-size: 14px;
}
.home.phone {
  color: #8acaff;
}

.l-1 {
  color: var(--muted);
}
.marker .l-1 {
  background: #485971;
}
.online,
.coverage {
  display: grid;
  gap: 12px;
  min-width: 0;
}
.coverage {
  grid-template-columns: minmax(150px, 1fr) minmax(0, 3fr);
  align-items: center;
}
.coverage small {
  display: block;
  margin-top: 4px;
}
.source-info {
  display: flex;
  gap: 4px 14px;
  flex-wrap: wrap;
  font-size: 13px;
  align-items: baseline;
}
.source-info + .source-info {
  margin-top: 6px;
}
@container (max-width:640px) {
  .coverage {
    grid-template-columns: 1fr;
  }
}

.provinces {
  font-size: 13px;
  margin-top: 8px;
}
.provinces summary {
  cursor: pointer;
  color: var(--accent);
}
.provinces div {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1.3fr);
  padding: 6px 0;
  gap: 8px;
  max-width: 480px;
  border-bottom: 1px solid var(--line);
}
.provinces div span:last-child {
  text-align: right;
}

.area-check {
  display: flex;
  align-items: baseline;
  gap: 6px 18px;
  flex-wrap: wrap;
  border-left: 3px solid var(--accent);
}
.online a,
.coverage a,
.area-check a {
  color: var(--accent);
  font-size: 14px;
}
.coverage details + a {
  display: inline-block;
  margin-top: 8px;
}
.area-check details {
  width: 100%;
  font-size: 14px;
}
.area-check summary {
  cursor: pointer;
  color: var(--accent);
}
.area-check small {
  display: block;
}

.digest {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 4px;
  padding: 9px 5px;
  border-bottom: 1px solid var(--edge);
  font-size: 13px;
}
.digest small {
  grid-column: 1/-1;
}
.scorekey {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  flex-wrap: wrap;
}
.scorekey i {
  width: 96px;
  height: 8px;
  border-radius: 5px;
  background: linear-gradient(90deg, hsl(213, 75%, 36%), hsl(282, 75%, 70%));
}
.trend {
  display: grid;
  grid-template-columns: repeat(8, minmax(0, 1fr));
  align-items: end;
  gap: 3px;
  margin: 14px 0 10px;
  max-width: 640px;
}
.trend div {
  display: grid;
  justify-items: center;
  gap: 4px;
  font-variant-numeric: tabular-nums;
  font-size: clamp(9px, 2.5cqw, 13px);
}
.trend i {
  width: 72%;
  background: var(--muted);
  border-radius: 4px 4px 1px 1px;
}
.trend div:nth-child(n + 5) i {
  background: var(--accent);
}
.trend small {
  font-size: inherit;
  text-align: center;
}

.scope-status,
.benchmark {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 6px 14px;
  padding: 12px 16px;
  font-size: 13px;
  background: var(--panel);
  border: 1px solid var(--edge);
  border-radius: 12px;
}
.scope-status small {
  margin-left: auto;
}
.benchmark {
  border-left: 3px solid var(--accent);
}
.bulletins small {
  display: block;
  margin-top: 5px;
}
.bulletins .scroll {
  max-height: 260px;
}
.benchmark .scroll {
  width: 100%;
  max-height: 220px;
}
.benchmark details,
.benchmark small {
  width: 100%;
}
.bulletins summary,
.health summary,
.dated summary,
.benchmark summary,
.history-breakdown summary {
  color: var(--accent);
  cursor: pointer;
  padding: 6px 0;
  font-size: 13px;
}
.health .source-info {
  padding: 8px 0;
  border-top: 1px solid var(--edge);
}
.health .source-info small {
  width: 100%;
}

.seasons {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 5px;
  margin: 10px 0;
}
.seasons div {
  padding: 6px 3px;
  text-align: center;
  border: 1px solid var(--edge);
  border-radius: 8px;
}
.seasons strong,
.seasons small {
  display: block;
}
@container (max-width:520px) {
  .digest {
    grid-template-columns: 1fr;
  }
  .digest span {
    color: var(--muted);
  }
}

.auto,
.auto dialog {
  --bg: var(
    --ha-card-background,
    var(--card-background-color, var(--primary-background-color, #081524))
  );
  --panel: var(
    --secondary-background-color,
    var(--card-background-color, #102136)
  );
  --edge: var(--ha-card-border-color, var(--divider-color, #456075));
  --accent: var(--primary-color, #53e5be);
  --txt: var(--primary-text-color, #f2f7ff);
  --muted: var(--secondary-text-color, #a4b7ce);
  font-family: var(--ha-font-family-body, Roboto, system-ui, sans-serif);
  font-size: var(--ha-font-size-m, 14px);
}
.auto.light,
.auto.light dialog {
  --bg: var(
    --ha-card-background,
    var(--card-background-color, var(--primary-background-color, #fff))
  );
  --panel: var(
    --secondary-background-color,
    var(--card-background-color, #eff3f7)
  );
  --edge: var(--ha-card-border-color, var(--divider-color, #cfdae6));
  --txt: var(--primary-text-color, #162535);
  --muted: var(--secondary-text-color, #4a5d70);
  --accent: var(--primary-color, #006d71);
}
ha-card.auto,
.auto section,
.auto dialog {
  border-radius: var(--ha-card-border-radius, 12px);
  border-width: var(--ha-card-border-width, 1px);
  box-shadow: var(--ha-card-box-shadow, none);
}
.auto :is(h2, h3) {
  font-family: var(--ha-font-family-heading, inherit);
}
.auto :is(button, input, select) {
  border-radius: var(--ha-border-radius-md, 10px);
}
.auto .primary,
.auto .primary:hover {
  background: var(--accent);
  color: var(--text-primary-color, #fff);
}
.custom .primary,
.custom .primary:hover {
  background: var(--accent);
  color: var(--on-accent, #081524);
}
.custom dialog {
  --bg: inherit;
  --panel: inherit;
  --accent: inherit;
  --txt: inherit;
}
.custom,
.custom dialog {
  --edge: color-mix(in srgb, var(--txt) 25%, var(--panel));
  --muted: color-mix(in srgb, var(--txt) 78%, var(--panel));
}
.oled,
.oled dialog {
  --bg: #000;
  --panel: #080808;
  --edge: #303030;
}
:is(.auto, .oled, .custom) main {
  background: none;
}
:is(.auto, .custom, .oled) input {
  accent-color: var(--accent);
}
.auto .leaflet-bar a {
  background: var(--panel);
  color: var(--txt);
  border-color: var(--edge);
}
.light #map {
  background: #b9dbe9;
}
.light .place {
  color: #1f3547;
  text-shadow:
    0 0 3px #fff,
    0 1px 3px white;
}
.filters.folded {
  display: none;
}
.tools,
.scope-status,
.digest {
  overflow-wrap: anywhere;
}
input[type="color"] {
  width: 100%;
  height: 48px;
}

.main.stack,
.main.no-map {
  grid-template-columns: minmax(0, 1fr);
}
.main.list-first > section:not(.mapbox) {
  order: -1;
}
.main.list-first {
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.5fr);
}
.reader details {
  margin-top: 12px;
}
.reader .scroll {
  max-height: 300px;
}
.reader .switch {
  min-height: 40px;
}
.reader small,
.local-watch small,
#testResult {
  display: block;
  margin-block: 7px;
}
.local-watch {
  border-inline-start: 3px solid var(--accent);
  padding-inline-start: 12px;
  margin: 14px 0;
}
@container (max-width:800px) {
  .main.list-first {
    grid-template-columns: minmax(0, 1fr);
  }
  .dense main {
    gap: 8px;
    padding: 8px;
  }
  .dense section {
    padding: 10px;
  }
  .dense .main .canvas {
    height: 240px;
  }
  .dense .metrics section {
    padding: 8px;
  }
}
`;var Za=`/* The card lives in HA grids and panels. Size from the card, not the window. */
ha-card {
  --ink: color-mix(in srgb, var(--accent) 65%, var(--txt));
  --subtle: color-mix(in srgb, var(--txt) 5%, transparent);
  --control: color-mix(in srgb, var(--edge) 78%, var(--muted));
  --focus: var(--ink);
  --orange: #ffa172;
  --on-accent: #06271f;
  --space: clamp(14px, 2.2cqw, 28px);
  font-variant-numeric: tabular-nums;
  line-height: 1.5;
}
.light {
  --orange: #a13e00;
}
:where(ha-card) :is(section, form, div, button, label, p, h2, h3, span) {
  min-width: 0;
}
main {
  padding: var(--space);
  gap: 16px;
}
main > * {
  min-width: 0;
}
section {
  padding: clamp(14px, 1.65cqw, 22px);
}
h2 {
  font-size: clamp(21px, 2.35cqw, 30px);
  font-weight: 730;
  letter-spacing: -0.035em;
}
h3 {
  font-size: 18px;
  font-weight: 680;
}
button {
  min-height: 44px;
  font-weight: 620;
}
button:active:not(:disabled) {
  box-shadow: inset 0 0 0 2px currentColor;
}
button:disabled {
  cursor: default;
}
header {
  gap: 14px;
}
.brand {
  gap: 12px;
}
.brand svg {
  width: 44px;
  height: 48px;
  flex: none;
}
.brand small {
  font-size: 13px;
  letter-spacing: 0.01em;
}
.brand h2 span,
.link,
.chosen,
output[role="status"],
.mint,
summary,
a {
  color: var(--ink);
}
.l2 {
  color: var(--orange);
}
.actions {
  display: flex;
  gap: 10px;
}
.actions button {
  padding-inline: 17px;
}
.status {
  flex: none;
  padding: 6px 12px;
  white-space: nowrap;
  gap: 8px;
  border: 1px solid color-mix(in srgb, currentColor 22%, transparent);
}
.status i {
  width: 7px;
  height: 7px;
  box-shadow: 0 0 0 4px color-mix(in srgb, currentColor 12%, transparent);
}
.auto:not(.light) .primary {
  color: var(--text-primary-color, var(--on-accent));
}
.link {
  min-height: 38px;
  padding: 6px 8px;
  font-size: 13px;
}
nav {
  display: flex;
  gap: 6px;
  border: none;
  padding: 5px;
  background: var(--subtle);
  border-radius: 14px;
}
nav button,
.auto nav button {
  position: relative;
  flex: 1 1 0;
  padding: 10px 4px;
  gap: 8px;
  min-height: 44px;
  border: 1px solid transparent;
  border-radius: 10px;
  font-size: 14px;
}
nav .chosen {
  border-color: color-mix(in srgb, var(--accent) 38%, transparent);
  background: color-mix(in srgb, var(--accent) 13%, var(--bg));
}
nav .short {
  display: none;
}
.toolbar {
  display: grid;
  grid-template-columns: minmax(0, 1.8fr) auto minmax(158px, 0.85fr) auto;
  gap: 10px;
  align-items: end;
}
.toolbar :is(.watch-select, .period-select) {
  position: relative;
}
.toolbar :is(.watch-select, .period-select) svg {
  position: absolute;
  left: 13px;
  top: 50%;
  transform: translateY(-50%);
  pointer-events: none;
  color: var(--ink);
}
.toolbar :is(.watch-select, .period-select) label > span {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
.toolbar :is(.watch-select, .period-select) select {
  padding-inline: 40px 24px;
  font-size: 14px;
  min-height: 44px;
  font-weight: 600;
  text-overflow: ellipsis;
}
.toolbar button:not(.link),
input:not([type="range"]),
select {
  border-color: var(--control);
}
.toolbar :is(.shortcut, .more-filters) {
  padding-inline: 16px;
}
.more-filters[aria-expanded="true"] svg:last-child {
  transform: rotate(180deg);
}
.more-filters b {
  font-size: 12px;
  background: var(--subtle);
  padding: 0 6px;
  border-radius: 10px;
}
.filters,
.active-filters {
  grid-column: 1/-1;
}
.filters {
  align-items: end;
  grid-template-columns: repeat(auto-fit, minmax(min(175px, 100%), 1fr));
  border-top: 1px solid var(--edge);
  padding-top: 12px;
}
.active-filters {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}
.active-filters small {
  color: var(--txt);
  font-size: 14px;
}
label select,
label input:not([type="checkbox"]) {
  min-height: 44px;
}
select {
  cursor: pointer;
}
.switch {
  min-height: 40px;
  line-height: 1.3;
}
.switch input {
  flex: none;
  width: 19px;
  height: 19px;
}
.notice {
  margin-top: -6px;
  gap: 6px;
  font-size: 12px;
}
.notice span:last-child {
  text-align: right;
}
.metrics {
  gap: 12px;
}
.metrics section {
  position: relative;
  isolation: isolate;
  justify-content: space-between;
  gap: 6px;
  background:
    linear-gradient(
      110deg,
      color-mix(in srgb, currentColor 6%, transparent),
      transparent 76%
    ),
    var(--panel);
  border-color: color-mix(in srgb, currentColor 12%, var(--edge));
  padding: 16px 18px;
}
.metrics small,
.news-summary strong {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--txt);
  font-size: 14px;
  font-weight: 550;
}
.metrics small svg {
  color: var(--tone);
  flex: none;
}
.metrics .mint {
  --tone: var(--ink);
}
.metrics .red {
  --tone: var(--red);
}
.metrics .amber {
  --tone: var(--amber);
}
.metrics .blue {
  --tone: var(--blue);
}
.metrics b {
  margin-top: 6px;
  color: var(--txt);
  font-size: clamp(26px, 2.75cqw, 36px);
  font-weight: 680;
  line-height: 1.1;
  letter-spacing: -0.045em;
}
.metrics b span {
  font-size: 0.55em;
  font-weight: 550;
  letter-spacing: -0.01em;
}
.metric-art {
  display: grid;
  place-items: center;
  flex: none;
  align-self: center;
  pointer-events: none;
}
.metric-art > svg {
  width: 46px;
  height: 46px;
  stroke-width: 1.2;
  opacity: 0.86;
}
.mini-bars {
  display: flex;
  align-items: end;
  gap: 3px;
  height: 36px;
  border-bottom: 1px solid currentColor;
}
.mini-bars i {
  width: 4px;
  border-radius: 2px 2px 0 0;
}
.bearing {
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  border-radius: 50%;
  border: 1px dashed currentColor;
}
.bearing svg {
  fill: color-mix(in srgb, currentColor 20%, transparent);
}
.main {
  grid-template-columns: minmax(0, 1.55fr) minmax(345px, 1fr);
  gap: 16px;
}
.mapbox,
.recent {
  padding: 16px;
  gap: 10px;
}
.mapbox .line,
.recent .line {
  margin: 0;
  min-height: 38px;
}
.mapbox .line .link,
.recent .line .link {
  flex-direction: row-reverse;
  gap: 4px;
}
.main .canvas {
  min-height: 350px;
}
.canvas {
  border: 1px solid var(--edge);
}
#map .leaflet-control-zoom {
  border-radius: 12px;
  border: 1px solid #ffffff45;
  overflow: hidden;
  box-shadow: 0 2px 10px #0003;
}
#map .leaflet-control-zoom a {
  width: 40px;
  height: 40px;
  display: grid;
  place-items: center;
}
.float {
  width: 43px;
  height: 43px;
  background: var(--bg);
  box-shadow: 0 2px 12px #0003;
}
.place {
  font-size: 12px;
  line-height: 1.3;
}
#map .leaflet-control-attribution {
  background: #f3f8ffed;
  color: #122339;
  padding: 2px 6px;
  border-top-left-radius: 6px;
}
#map .leaflet-control-attribution a {
  color: #07456c;
}
#map .leaflet-control-scale-line {
  background: #f3f8ffed;
  color: #122339;
}
.legend span {
  gap: 6px;
}
.legend i {
  width: 9px;
  height: 9px;
}
.recent {
  display: flex;
  flex-direction: column;
  gap: 0;
}
.recent > small {
  margin-bottom: 8px;
}
.recent .report {
  flex: 1 0 auto;
}
.report,
.auto .report {
  padding: 13px 3px;
  gap: 12px;
  border-radius: 0;
  font-size: 14px;
}
.report strong {
  font-weight: 650;
}
.report small {
  font-size: 12px;
  line-height: 1.45;
}
.report .badge {
  width: 40px;
  height: 40px;
  border-radius: 12px;
}
.report .severity {
  font-size: 12px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 3px 9px;
  border-radius: 7px;
  background: color-mix(in srgb, currentColor 11%, transparent);
}
.severity::before {
  content: "";
  width: 6px;
  height: 6px;
  background: currentColor;
  border-radius: 50%;
}
.empty {
  flex: 1;
  padding: 25px 12px;
  gap: 10px;
}
.empty-icon {
  display: grid;
  place-items: center;
  width: 74px;
  height: 74px;
  border-radius: 50%;
  background: var(--subtle);
  color: var(--ink);
  margin-bottom: 8px;
}
.empty span {
  max-width: 32ch;
}
.news-summary {
  display: grid;
  grid-template-columns: 1.25fr 1fr 1fr;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  background: var(--panel);
  border: 1px solid var(--edge);
  border-radius: 14px;
}
.news-summary strong svg {
  color: var(--ink);
}
.news-summary small {
  display: block;
  margin-top: 3px;
}
.mention-action {
  align-self: stretch;
  background: var(--subtle);
  justify-content: start;
  gap: 10px;
  font-size: 14px;
}
.mention-action b {
  font-size: 18px;
  margin-left: auto;
}
.mention-action svg {
  color: var(--ink);
}
.secondary-actions,
.secondary-actions .source-info {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}
.secondary-actions:empty {
  display: none;
}
.scope-status,
.activity,
.coverage,
.benchmark {
  border-radius: 12px;
  padding: 12px 16px;
}
.scope-status,
.activity {
  background: none;
  border-color: var(--edge);
  align-items: center;
}
.scope-status strong,
.activity strong {
  font-size: 14px;
}
.rss-health {
  background: var(--panel);
}
.benchmark,
.local-watch {
  border: none;
  padding: 0;
  margin: 0;
}
.benchmark {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  flex: 0 0 100%;
  align-items: start;
  gap: 10px;
}
.benchmark > strong {
  font-size: 16px;
}
.benchmark .source-info {
  align-items: center;
  gap: 12px;
}
.bulletins details + details,
.benchmark details,
.combined details {
  border-top: 1px solid var(--edge);
}
.bulletins small,
.benchmark small,
.area-check small,
form small {
  font-size: 13px;
}
details > summary,
.benchmark summary,
.bulletins summary,
.health summary {
  padding: 10px 0;
  font-weight: 600;
  font-size: 14px;
  cursor: pointer;
  color: var(--ink);
}
details[open] > summary {
  color: var(--txt);
}
details summary::marker {
  color: var(--ink);
}
.scroll {
  scrollbar-gutter: stable;
  scrollbar-color: var(--control) transparent;
}
.health .source-info {
  align-items: baseline;
  gap: 4px 12px;
  padding: 14px 0;
}
.digest {
  padding: 12px 3px;
}
#settings {
  grid-template-columns: repeat(2, minmax(0, 1fr));
  align-items: start;
  gap: 16px;
}
#settings > .split,
#settings > .save-bar {
  grid-column: 1/-1;
}
#settings > .split {
  align-items: start;
}
#settings section {
  gap: 10px;
}
#settings h3 {
  margin: 0;
  padding-bottom: 10px;
  border-bottom: 1px solid var(--edge);
}
#settings .split .split {
  grid-template-columns: 1fr;
}
.save-bar {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 12px;
}
.save-bar button {
  min-width: 180px;
}
dialog::backdrop {
  backdrop-filter: blur(4px);
}
dialog .line {
  gap: 12px;
  align-items: center;
}
dialog .line button {
  width: 44px;
}
dialog p {
  font-size: 14px;
}
.bar meter {
  height: 16px;
}
.bar meter::-webkit-meter-bar {
  background: var(--subtle);
  border-radius: 9px;
}
.bar meter::-webkit-meter-optimum-value {
  border-radius: 9px;
}
.bar meter::-moz-meter-bar {
  background: var(--accent);
}
.bar .prev::-moz-meter-bar {
  background: var(--muted);
}
:where(button, summary, a, input, select, [tabindex]):focus-visible,
ha-card :is(button, input, select, a, summary):focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: 2px;
}
ha-card .primary:focus-visible {
  box-shadow: 0 0 0 2px var(--bg);
}
ha-card #map a:focus-visible {
  outline: 3px solid currentColor;
  outline-offset: -4px;
}
@media (hover: hover) {
  .report:hover {
    background: var(--subtle);
  }
  summary:hover,
  .link:hover {
    text-decoration: underline;
    text-underline-offset: 3px;
  }
}

.contrast,
.contrast dialog {
  color-scheme: dark;
  --bg: #03070e;
  --panel: #0b1320;
  --edge: #71849e;
  --txt: #fff;
  --muted: #dbe8fa;
  --accent: #72ffdb;
  --red: #ffa9bb;
  --blue: #a6d8ff;
  --amber: #ffdf86;
  --orange: #ffc094;
  --control: #8ca4bc;
  --ink: var(--accent);
}
.contrast :is(.primary, .primary:hover) {
  background: var(--accent);
  color: #061423;
}
.contrast :is(.status, .chosen, .report .severity) {
  border: 1px solid currentColor;
}
.contrast .report small,
.contrast small {
  font-size: 14px;
}
.contrast .link,
.contrast summary {
  text-decoration: underline;
  text-underline-offset: 3px;
}
.full .canvas {
  border: none;
}
@container (max-width:1050px) {
  .metrics section {
    padding: 14px 12px;
  }
  .metric-art {
    display: none;
  }
  .filters {
    grid-template-columns: 1fr 1fr;
  }
  nav button,
  .auto nav button {
    flex-direction: column;
    gap: 4px;
    font-size: 13px;
  }
  .brand svg {
    width: 36px;
    height: 40px;
  }
  .actions button {
    padding-inline: 10px;
  }
  header {
    gap: 10px;
  }
  .news-summary {
    grid-template-columns: 1fr 1fr;
  }
  .news-summary > .news-heading {
    grid-column: 1/-1;
    display: flex;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;
  }
}
@container (max-width:850px) {
  .main,
  #settings {
    grid-template-columns: minmax(0, 1fr);
  }
  main {
    gap: 12px;
  }
  .metrics small {
    font-size: 13px;
  }
  .metrics {
    gap: 8px;
  }
  .metrics small svg {
    display: none;
  }
  .brand {
    flex: 1 1 auto;
  }
  header {
    flex-wrap: wrap;
  }
  .actions button {
    font-size: 13px;
  }
  .status {
    font-size: 12px;
    padding: 4px 9px;
    order: 0;
  }
  .toolbar :is(.shortcut, .more-filters) {
    padding-inline: 10px;
  }
  nav .wide {
    display: none;
  }
  nav .short {
    display: inline;
  }
}
@container (max-width:700px) {
  .toolbar {
    grid-template-columns: minmax(0, 1fr) minmax(112px, auto);
    gap: 8px;
  }
  .toolbar :is(.watch-select, .period-select) select {
    padding-inline: 34px 8px;
  }
  .toolbar :is(.watch-select, .period-select) svg {
    left: 10px;
  }
  .toolbar :is(.shortcut, .more-filters) {
    font-size: 13px;
    padding-inline: 9px;
    gap: 6px;
  }
  .metrics {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .metrics section {
    padding: 11px 13px;
  }
  .metric-art {
    display: grid;
  }
  .metrics small svg {
    display: block;
  }
  .metrics b {
    margin-top: 4px;
  }
  .metrics small {
    gap: 5px;
  }
  .actions {
    width: 100%;
    gap: 8px;
  }
  .actions button {
    flex: 1;
  }
  .notice span:last-child {
    text-align: left;
  }
  .notice {
    line-height: 1.5;
  }
  .mention-action {
    padding: 9px;
    gap: 6px;
  }
  .news-summary {
    padding: 10px;
    gap: 8px;
  }
  .news-summary > .news-heading {
    gap: 0 12px;
  }
  .news-summary small {
    font-size: 12px;
  }
  .mapbox,
  .recent {
    padding: 12px;
  }
  .main .canvas {
    min-height: 300px;
  }
  .mapbox .line,
  .recent .line {
    gap: 6px;
  }
  .save-bar button {
    width: 100%;
  }
}
@container (max-width:520px) {
  main {
    padding: 12px;
    gap: 10px;
  }
  header {
    gap: 8px;
  }
  .brand {
    gap: 7px;
  }
  .brand small {
    font-size: 11px;
  }
  .brand svg {
    width: 30px;
    height: 35px;
  }
  h2 {
    font-size: 19px;
  }
  h3 {
    font-size: 16px;
  }
  .status {
    font-size: 11px;
  }
  nav {
    gap: 1px;
    padding: 4px;
  }
  nav button,
  .auto nav button {
    font-size: 11px;
    padding: 6px 0;
    gap: 3px;
    letter-spacing: -0.02em;
  }
  .metrics section {
    padding: 10px;
  }
  .metrics small {
    font-size: 12px;
  }
  .metric-art {
    display: none;
  }
  .metrics b {
    font-size: 24px;
  }
  .mapbox,
  .recent {
    padding: 10px;
  }
  .mapbox .line .link,
  .recent .line .link {
    padding-inline: 3px;
  }
  .mapbox {
    gap: 6px;
  }
  .report,
  .auto .report {
    font-size: 13px;
    gap: 8px;
  }
  .report .badge {
    width: 34px;
    height: 34px;
  }
  .report .severity {
    padding: 2px 6px;
  }
  .report small {
    font-size: 12px;
  }
  .mention-action {
    text-align: left;
    font-size: 13px;
    line-height: 1.3;
  }
  .mention-action svg:first-child {
    display: none;
  }
  .news-summary small {
    font-size: 12px;
  }
  #map .leaflet-control-scale {
    margin-bottom: 23px;
  }
  .filters select {
    text-overflow: ellipsis;
  }
  .scope-status,
  .activity,
  .coverage {
    padding: 12px;
  }
  input:not([type="checkbox"]),
  select,
  .toolbar :is(.watch-select, .period-select) select {
    font-size: 16px;
  }
}
@container (max-width:360px) {
  main {
    padding: 9px;
  }
  nav {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  nav button,
  .auto nav button {
    flex-direction: row;
    font-size: 12px;
    gap: 4px;
  }
  .metrics small svg,
  .toolbar :is(.watch-select, .period-select) svg {
    display: none;
  }
  .toolbar :is(.watch-select, .period-select) select {
    padding-inline: 6px;
  }
  .report .badge {
    display: none;
  }
  .actions button {
    padding-inline: 5px;
  }
  .news-summary {
    grid-template-columns: 1fr;
  }
  .mention-action svg:first-child {
    display: inline;
  }
  .brand svg {
    width: 24px;
  }
  h2 {
    font-size: 17px;
  }
}
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation: none !important;
    transition: none !important;
    scroll-behavior: auto !important;
  }
}
@media (forced-colors: active) {
  .chosen,
  button[aria-current="page"] {
    outline: 2px solid Highlight;
    outline-offset: -3px;
  }
  .report .severity,
  .badge,
  .status {
    border: 1px solid CanvasText;
  }
  .mini-bars i {
    background: CanvasText;
  }
}

.settings-tools,
.settings-tools label {
  display: flex;
  gap: 12px;
  align-items: center;
  flex-wrap: wrap;
}
.settings-tools label {
  flex-wrap: nowrap;
  color: var(--ink);
}
.settings-tools select {
  max-width: 100%;
  min-width: 0;
}
#settings :is(h3, .save-bar button) {
  scroll-margin-block-start: 90px;
}
#settings h3:focus {
  outline: 2px solid var(--focus);
  outline-offset: 4px;
  border-radius: 4px;
}
#settings .save-bar output {
  color: var(--txt);
}
#changes {
  color: var(--amber);
}
.nearby .tools {
  gap: 6px;
}
.nearby .tools button {
  min-height: 44px;
}
.nearby [aria-pressed="true"] {
  border-color: currentColor;
  background: color-mix(in srgb, var(--accent) 12%, var(--panel));
}
@container (max-width:640px) {
  .nearby .tools {
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: 4px;
  }
  .nearby .tools button {
    padding: 4px;
    font-size: 12px;
  }
  .nearby {
    padding: 12px;
    gap: 6px;
  }
  .nearby .split {
    grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr);
    gap: 8px;
    align-items: end;
  }
  .nearby select {
    text-overflow: ellipsis;
  }
  .nearby [role="status"] {
    font-size: 13px;
  }
  .settings-tools label {
    width: 100%;
  }
  .settings-tools select {
    width: 100%;
  }
}

.serious-toggle {
  display: none;
}
.serious-topics {
  grid-column: 1/-1;
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 8px;
}
.serious-topics .mention-action {
  padding: 8px 10px;
  gap: 6px;
  text-align: left;
  line-height: 1.25;
}
.serious-topics small {
  grid-column: 1/-1;
  margin: 0;
  font-size: 12px;
}
.mention-action.matched b {
  color: var(--ink);
}
.mention-action.matched {
  border-color: color-mix(in srgb, var(--ink) 55%, var(--edge));
}
@container (max-width:1380px) {
  .serious-topics {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
@container (max-width:700px) {
  .serious-topics {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .serious-toggle {
    grid-column: 1/-1;
    display: flex;
    justify-content: flex-start;
    color: var(--ink);
    background: transparent;
    padding: 6px 9px;
  }
  .serious-toggle svg:last-child {
    margin-left: auto;
  }
  .serious-toggle[aria-expanded="true"] svg:last-child {
    transform: rotate(180deg);
  }
  .serious-topics.folded {
    display: none;
  }
}
@container (max-width:360px) {
  .serious-topics {
    grid-template-columns: minmax(0, 1fr);
  }
}
`;var _i=`/* The illustration never encodes a map position or the availability of a feed. */
header {
  position: relative;
  isolation: isolate;
}
.skyline {
  position: absolute;
  inset: -14px 0 -8px;
  z-index: -1;
  pointer-events: none;
  display: flex;
  justify-content: center;
  overflow: hidden;
  color: var(--ink);
  opacity: 0.86;
}
.skyline svg {
  width: 51%;
  height: 100%;
  mask-image: linear-gradient(
    to right,
    transparent,
    black 26%,
    black 70%,
    transparent
  );
}
header .status {
  background: var(--panel);
}
.brand h2 {
  letter-spacing: -0.045em;
}
.brand small {
  color: var(--muted);
}
nav .chosen {
  box-shadow: inset 0 -2px var(--ink);
}
.metrics section {
  border-radius: 15px;
  overflow: hidden;
  background:
    radial-gradient(
      ellipse at top right,
      color-mix(in srgb, var(--tone) 15%, transparent),
      transparent 82%
    ),
    var(--panel);
}
.metrics .metric-art {
  color: var(--tone);
}
.metrics .metric-art svg {
  opacity: 1;
}
.metrics .metric-art .dial {
  width: 52px;
  height: 52px;
}
.metrics .mini-bars {
  gap: 3px;
  border: 0;
  background: repeating-linear-gradient(
    90deg,
    var(--subtle) 0 4px,
    transparent 4px 7px
  );
}
.metrics .mini-bars i {
  border-radius: 3px;
}
.metrics .bearing {
  outline: 4px solid color-mix(in srgb, currentColor 11%, transparent);
  border: 1px solid;
}
.metrics .bearing svg {
  fill: currentColor;
}
.recent .report {
  border-bottom: 1px solid var(--edge);
  border-radius: 9px;
  padding-inline: 7px;
}
.recent .report:last-child {
  border-bottom: none;
}
.report .badge {
  flex-shrink: 0;
}
#map .leaflet-marker-icon.linked-pin {
  z-index: 1100 !important;
  filter: drop-shadow(0 1px 7px #06111e);
  outline: 3px solid var(--ink);
  outline-offset: 4px;
  border-radius: 50%;
}
#map .cluster {
  background: #113653;
  box-shadow:
    0 0 0 5px #51e2ba32,
    0 5px 12px #00122265;
}
#map .home {
  box-shadow:
    0 0 0 5px #61edc229,
    0 2px 9px #0004;
}
#map .leaflet-tooltip {
  background: var(--panel);
  color: var(--txt);
  border-color: var(--control);
  box-shadow: 0 3px 12px #0003;
  border-radius: 9px;
}
#map .leaflet-tooltip-top::before {
  border-top-color: var(--control);
}
#map .leaflet-popup-content-wrapper,
#map .leaflet-popup-tip {
  background: var(--panel);
  color: var(--txt);
}
#map .leaflet-popup-close-button {
  color: var(--txt);
}
.topic-bulletinMap {
  --signal: #53dfc4;
}
.topic-robberyMap {
  --signal: #ffc461;
}
.topic-murder {
  --signal: #ff8296;
}
.topic-homeRobbery {
  --signal: #ffab72;
}
.topic-kidnapping {
  --signal: #bc9bff;
}
.topic-shooting {
  --signal: #ff89ca;
}
.topic-hijacking {
  --signal: #75c4ff;
}
.topic-armedRobbery {
  --signal: #ffa178;
}
.news-summary {
  gap: 10px;
  border-radius: 16px;
}
.news-summary .mention-action,
.news-story {
  --hue: color-mix(in srgb, var(--signal) 79%, var(--txt));
  border: 1px solid var(--edge);
  padding: 9px 12px;
  position: relative;
  text-align: left;
  line-height: 1.2;
  gap: 9px;
  border-radius: 12px;
  background: color-mix(in srgb, var(--hue) 4%, var(--panel));
  color: var(--txt);
}
.news-summary .mention-action:is(.matched, :hover, :focus-visible) {
  background: linear-gradient(
    110deg,
    color-mix(in srgb, var(--hue) 15%, var(--panel)),
    color-mix(in srgb, var(--hue) 5%, var(--panel))
  );
  border-color: color-mix(in srgb, var(--hue) 52%, var(--edge));
}
.news-summary .mention-action b {
  font-size: 22px;
  letter-spacing: -0.04em;
  font-weight: 700;
  flex: none;
}
.news-summary .mention-action.matched b,
.news-summary .mention-action svg:first-child,
.news-story svg:first-child {
  color: var(--hue);
}
.news-summary .mention-action svg:first-child,
.news-story svg:first-child {
  display: block;
  width: 33px;
  height: 33px;
  flex: none;
}
.wash {
  fill: color-mix(in srgb, currentColor 20%, transparent);
}
.light :is(.news-summary .mention-action, .news-story) {
  --hue: color-mix(in srgb, var(--signal) 42%, var(--txt));
}
.contrast :is(.news-summary .mention-action, .news-story) {
  --hue: var(--txt);
}
.news-summary .serious-topics small {
  color: var(--muted);
}
.news-recap {
  border-top: 1px solid var(--edge);
  padding-top: 13px;
}
.news-recap small {
  display: block;
  color: var(--muted);
  line-height: 1.5;
  margin-top: 2px;
  font-weight: 450;
}
.news-recap em {
  font-style: normal;
  color: var(--amber);
  font-weight: 650;
}
.news-story {
  width: 100%;
  margin-top: 9px;
  justify-content: flex-start;
  overflow-wrap: anywhere;
  font-weight: 450;
}
.news-story svg:last-child {
  margin-left: auto;
  flex: none;
  color: var(--ink);
}
.recent:has(.news-recap) .empty {
  min-height: 0;
  padding: 15px 0;
  gap: 3px;
}
.recent:has(.news-recap) .empty-icon {
  display: none;
}
.recent:has(.news-recap) .empty span {
  max-width: none;
}
@container (min-width:1100px) {
  .news-summary {
    grid-template-columns: repeat(8, minmax(0, 1fr));
    align-items: stretch;
    gap: 8px;
    padding: 14px;
  }
  .news-summary .news-heading {
    grid-column: 1/-1;
    display: flex;
    align-items: center;
    gap: 13px;
    flex-wrap: wrap;
  }
  .news-summary .news-heading small {
    margin: 0;
  }
  .news-summary .news-heading strong {
    font-size: 16px;
  }
  .news-summary .serious-topics {
    display: contents;
  }
  .news-summary .mention-action {
    display: grid;
    grid-template-columns: 1fr auto;
    grid-template-rows: auto 1fr;
    gap: 6px 2px;
    padding: 11px 10px 9px;
  }
  .mention-action span {
    grid-column: 1/-1;
    grid-row: 2;
    align-self: start;
    overflow-wrap: anywhere;
    font-size: 13px;
  }
  .news-summary .mention-action b {
    font-size: 26px;
  }
  .news-summary .mention-action svg:first-child {
    width: 37px;
    height: 37px;
  }
  .news-summary .serious-topics small {
    grid-column: 1/-1;
  }
}
@container (min-width:1450px) {
  .news-summary .mention-action {
    padding: 12px 16px;
  }
  .news-summary .mention-action span {
    font-size: 14px;
  }
  .news-summary .mention-action svg:first-child {
    width: 43px;
    height: 43px;
  }
  .news-summary .mention-action b {
    font-size: 30px;
  }
}
@container (max-width:1160px) {
  .skyline {
    justify-content: flex-start;
    padding-left: 23%;
  }
  .skyline svg {
    width: 55%;
  }
}
@container (max-width:850px) {
  .skyline {
    display: none;
  }
  .news-summary .mention-action {
    font-size: 13px;
    gap: 7px;
    padding: 8px;
  }
}
@container (max-width:700px) {
  .news-summary {
    gap: 7px;
  }
  .news-summary .mention-action svg:first-child {
    width: 25px;
    height: 25px;
  }
  .news-summary .mention-action {
    font-size: 12px;
    overflow-wrap: anywhere;
    gap: 5px;
    padding: 6px;
  }
  .news-summary .mention-action b {
    font-size: 18px;
  }
  .news-summary .serious-topics {
    gap: 7px;
  }
  .news-heading strong {
    font-size: 14px;
  }
}
/* Keep the map in reach on narrow phones and laptop displays. */
@container (min-width:300px) and (max-width:360px) {
  .news-summary,
  .news-summary .serious-topics {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .news-summary .mention-action svg:first-child {
    width: 20px;
    height: 20px;
  }
  .news-summary .mention-action {
    gap: 3px;
    padding: 6px 4px;
  }
}
@media (max-height: 950px) {
  @container (min-width:950px) {
    main {
      gap: 11px;
      padding-block: 16px;
    }
    .metrics section {
      padding-block: 9px;
    }
    .metrics b {
      font-size: 28px;
      margin-top: 2px;
    }
    .news-summary {
      padding-block: 10px;
      gap: 6px 8px;
    }
    .news-summary .mention-action {
      padding-block: 7px;
      gap: 4px;
    }
    .news-summary .mention-action svg:first-child {
      width: 32px;
      height: 32px;
    }
    .main .mapbox,
    .recent {
      padding-block: 9px;
    }
  }
}
.recent .report:is(:focus-visible, :hover) {
  box-shadow: inset 3px 0 var(--ink);
  background: color-mix(in srgb, var(--ink) 9%, var(--panel));
}
@media (prefers-reduced-motion: no-preference) {
  @keyframes sweep {
    from {
      transform: rotate(-1turn);
    }
  }
  .enter .radar g {
    transform-origin: 24px 24px;
    animation: sweep 2.2s cubic-bezier(0.2, 0.6, 0.3, 1) backwards;
  }
  @keyframes sketch {
    0% {
      stroke-dashoffset: 160;
      opacity: 0.3;
    }
    100% {
      stroke-dashoffset: 0;
      opacity: 1;
    }
  }
  .enter .mention-action svg path:not(.wash) {
    stroke-dasharray: 160;
    animation: sketch 0.72s ease-out calc(42ms * var(--i, 0)) backwards;
  }
  .enter .skyline circle {
    transform-box: fill-box;
    transform-origin: center;
    animation: place-pin 0.85s ease-out 0.18s backwards;
  }
  .enter .skyline circle:nth-child(even) {
    animation-delay: 0.52s;
  }

  @keyframes rise {
    from {
      opacity: 0;
      transform: translateY(9px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
  @keyframes grow {
    from {
      transform: scaleY(0);
    }
    to {
      transform: scaleY(1);
    }
  }
  @keyframes draw-dial {
    from {
      stroke-dasharray: 0 100;
    }
  }
  @keyframes route {
    from {
      stroke-dashoffset: 40;
    }
    to {
      stroke-dashoffset: 0;
    }
  }
  @keyframes beacon {
    0% {
      opacity: 0.7;
      transform: scale(0.82);
    }
    100% {
      opacity: 0;
      transform: scale(2.9);
    }
  }
  @keyframes place-pin {
    0% {
      scale: 0.45;
      opacity: 0;
    }
    70% {
      scale: 1.14;
    }
    100% {
      scale: 1;
      opacity: 1;
    }
  }
  @keyframes spread {
    from {
      stroke-dashoffset: 78;
      stroke-opacity: 0;
      fill-opacity: 0;
    }
    to {
      stroke-dashoffset: 0;
    }
  }
  .enter .link-arc {
    animation: route 2.8s ease-out;
  }
  .enter :is(.metrics section, .mention-action, .report, .news-story),
  .enter .filters:not(.folded) {
    animation: rise 0.38s cubic-bezier(0.2, 0.8, 0.3, 1) backwards;
    animation-delay: calc(42ms * var(--i, 0));
  }
  .enter .mini-bars i {
    transform-origin: bottom;
    animation: grow 0.55s cubic-bezier(0.2, 0.75, 0.2, 1) calc(45ms * var(--i))
      backwards;
  }
  .enter .dial circle:last-child {
    animation: draw-dial 0.95s ease-out;
  }
  .enter .watch-ring {
    animation: spread 1.5s ease-out;
  }
  .enter #map .home::before,
  #map .linked-pin::before {
    content: "";
    pointer-events: none;
    position: absolute;
    inset: -2px;
    border-radius: 50%;
    border: 2px solid currentColor;
    opacity: 0;
    animation: beacon 1.25s ease-out 2;
  }
  .enter #map .marker .badge,
  .enter #map .cluster,
  .enter #map .leaflet-tooltip {
    animation: place-pin 0.45s ease-out;
  }
  .mention-action,
  .report,
  .news-story,
  nav button,
  .actions button,
  .report .badge,
  .mention-action svg {
    transition:
      transform 0.17s ease-out,
      border-color 0.17s ease-out,
      background-color 0.17s ease-out,
      box-shadow 0.17s ease-out;
  }
  .mention-action:active,
  .news-story:active {
    transform: scale(0.975);
  }
  @media (hover: hover) {
    .mention-action:hover,
    .news-story:hover,
    .actions button:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px #0002;
    }
    .mention-action:hover svg:first-child,
    .report:hover .badge {
      transform: scale(1.12) rotate(-4deg);
    }
    .report:hover {
      transform: translateX(2px);
    }
  }
}
`;var Ka=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 104" fill="none"><path d="M48 5 89 20v27Q88 79 48 99 8 79 7 47V20Z" stroke="#53e7c0" stroke-width="7" fill="#0c1f35"/><path d="M48 79S23 54 23 38a25 25 0 0 1 50 0c0 16-25 41-25 41" fill="#ff606b"/><circle cx="48" cy="39" r="11" fill="#0b1a2c"/><circle cx="48" cy="39" r="6" fill="white"/></svg>
`;var Xl={"Eastern Cape":[4124,4050],"Free State":[2455,2391],Gauteng:[6137,5825],"KwaZulu-Natal":[5283,4856],Limpopo:[2346,2233],Mpumalanga:[2081,1881],"North West":[2452,2447],"Northern Cape":[1222,1177],"Western Cape":[5124,4722]},ef={"Eastern Cape":[15.4,14.3],"Western Cape":[14.2,12.8],"KwaZulu-Natal":[10,8.8],Gauteng:[8.5,7.1],"Free State":[7.2,6.4],"North West":[5.3,6.2],"Northern Cape":[8.3,5.6],Mpumalanga:[5.5,5],Limpopo:[3,2.9]},Af={"Eastern Cape":[15.6,16.2],"Western Cape":[15.3,14.4],"KwaZulu-Natal":[10,9],Gauteng:[8.4,8.1],"Free State":[6.3,6.6],"Northern Cape":[5.3,6],Mpumalanga:[5.3,4.8],"North West":[5.7,5.1],Limpopo:[3.2,2.6]};function ot(p){let u=Math.max(...Object.values(p),1);return Object.entries(p).map(([h,x])=>`<div class="bar"><span>${I(h)}</span><meter min="0" max="${u}" value="${x}"></meter><b>${x}</b></div>`).join("")}var xt=(p,u)=>`<section><h3>${p}</h3>${u}</section>`;function tf(p,u,h){let x={},y=Ar(de());y.setUTCHours(0,0,0,0),u==="month"&&y.setUTCDate(1),u==="week"&&y.setUTCDate(y.getUTCDate()-(y.getUTCDay()+6)%7);let M=de()-h*ke,D=de()+1;for(;D>M;){let _=y.getTime()/1e3-7200,O=y.toISOString().slice(0,u==="month"?7:10);x[O]=p.filter(Y=>Y.time>=_&&Y.time<D).length,D=_,u==="month"?y.setUTCMonth(y.getUTCMonth()-1):y.setUTCDate(y.getUTCDate()-(u==="week"?7:1))}return`<div class="scroll">${ot(x)}</div>`}function Ei(p,u,h){let x=p.compare==="jan"?ef:Af,{categories:y,areas:M}=p.data,D=p.days,_=de()-D*ke,O=h.filter(ie=>ie.time<=_&&ie.time>_-D*ke),Y=ie=>u.reduce((se,fe)=>{let Ce=ie(fe);return se[Ce]=(se[Ce]||0)+1,se},{}),F=Object.fromEntries(Object.entries(Y(ie=>ie.lat.toFixed(2)+", "+ie.lon.toFixed(2))).filter(([,ie])=>ie>=3).sort((ie,se)=>se[1]-ie[1]).slice(0,6)),oe=M.map(ie=>[ie.name,p.data.reports.filter(se=>se.time>_&&EA(ie,se)&&(p.source==="all"||p.source===se.source)&&(p.cat==="all"||p.cat===se.category)&&(p.level==="all"||se.severity===p.level)).length]).filter(([,ie])=>ie>=20),W={},j={};for(let ie of["Mon","Tue","Wed","Thu","Fri","Sat","Sun"])j[ie]=0;for(let ie=0;ie<24;ie+=4)W[String(ie).padStart(2,"0")+":00"]=0;for(let ie of u){let se=Ar(ie.time);j[Object.keys(j)[(se.getUTCDay()+6)%7]]++,W[Object.keys(W)[Math.floor(se.getUTCHours()/4)]]++}return`<p>Unverified reports \xB7 SAST \xB7 ${u.length} selected. Empty periods can reflect missing coverage. Counts are not risk estimates.</p>
 <div class="split">${xt("Report trend",me("period","Group by",{day:"Day",week:"Week starting Monday",month:"Month"},p.period)+tf(u,p.period,D))}
 ${xt("Comparison \xB7 rolling periods",(D*2<=365?ot({Selected:u.length,Previous:O.length}):"Previous year outside retention")+"<h3>Categories</h3>"+ot(Y(ie=>y[ie.category])))}
 ${xt("Day of week",ot(j))}${xt("Time of day \xB7 4 h blocks",ot(W))}
 ${xt("Hotspots \xB7 approximate grid",Object.keys(F).length?ot(F):"Requires 3 reports in the same rounded cell.")}
 ${xt("Watch areas \xB7 all matching watches",oe.length>1?ot(Object.fromEntries(oe))+"<p>Overlapping watches can share reports. Radius and category coverage vary.</p>":"Requires 20 reports in each of at least two watches.")}
 </div>
 <section><h3>South African crime statistics</h3>
 <a href="https://crimehub.org/topics/crime-statistics" target="_blank" rel="noopener noreferrer">ISS Crime Hub \u2197</a> \xB7 <a href="https://www.crimestatssa.com/" target="_blank" rel="noopener noreferrer">Crime Stats SA \u2197</a> \xB7 <a href="https://safesuburb.co.za/" target="_blank" rel="noopener noreferrer">SafeSuburb \u2197</a>
 <small>Historical comparisons only \xB7 No incident pins</small></section>
 <section class="burglary"><small>Historical police statistics \xB7 Fixed reference \xB7 All provinces</small><h3>Residential burglaries \xB7 SAPS</h3>
 <p>July\u2013September 2025 \u2192 2026 \xB7 South Africa \xB7 31,224 \u2192 29,582 (\u22125.3%). Recorded counts across whole provinces. Dashboard filters do not apply.</p>
 ${Object.entries(Xl).map(([ie,[se,fe]])=>`<div class="bar"><span>${ie}</span><div><meter class="prev" max="6200" value="${se}"></meter><meter max="6200" value="${fe}"></meter></div><b>${se} \u2192 ${fe}</b></div>`).join("")}
 <a href="https://www.saps.gov.za/services/downloads/2026/2026-2027_-_2nd_Quarter_WEB.pdf#page=98" target="_blank" rel="noopener noreferrer">SAPS Q2 2026/27 \xB7 p. 98 \u2197</a></section>
 <section class="saps"><small>Historical police statistics \xB7 fixed reference</small><h3>SAPS recorded murder rate per 100,000</h3>
 ${me("compare","Period",{jul:"Jul\u2013Sep",jan:"Jan\u2013Mar"},p.compare||"jul")}
 <p>${p.compare==="jan"?"January\u2013March 2025 (grey) and January\u2013March 2026 (mint). Dashboard filters do not apply.":"July\u2013September 2025 (grey) and July\u2013September 2026 (mint). Dashboard filters do not apply."}</p>
 ${Object.entries(x).map(([ie,[se,fe]])=>`<div class="bar"><span>${ie}</span><div><meter class="prev" max="18" value="${se}"></meter><meter max="18" value="${fe}"></meter></div><b>${se.toFixed(1)} \u2192 ${fe.toFixed(1)}</b></div>`).join("")}
 ${p.compare!=="jan"?'<a href="https://www.saps.gov.za/services/downloads/2026/2026-2027_-_2nd_Quarter_WEB.pdf#page=20" target="_blank" rel="noopener">SAPS Q2 2026/27 \xB7 p. 20 \u2197</a>':'<a href="https://www.saps.gov.za/services/downloads/2025/2025-2026_-_4th_Quarter_WEB.pdf#page=19" target="_blank" rel="noopener">SAPS Q4 2025/26 \xB7 page 19 \u2197</a>'}</section>`}var Ja={auto:"Home Assistant \xB7 Native",dark:"Deep navy",light:"Light",contrast:"High contrast",oled:"Midnight black \xB7 OLED",custom:"Custom colours"},rf={bg:["Background","#081524"],panel:["Panels","#102136"],txt:["Text","#f2f7ff"],accent:["Accent","#53e5be"]};function Xa(p,u=!1){return p.theme!=="custom"?"":Object.entries(rf).map(([h,[x,y]])=>{let M="colour_"+h,D=typeof p[M]=="string"&&/^#[a-f0-9]{6}$/i.test(p[M])?p[M]:y;if(u)return sA(M,x,"color",D);let[_,O,Y]=D.slice(1).match(/../g).map(F=>parseInt(F,16));return"--"+h+":"+D+";"+(h==="accent"?"--on-accent:"+(_*299+O*587+Y*114>145e3?"#000":"#fff")+";":"")}).join("")}var $i=p=>p.h?.user?.id&&!p.config.compact?"cwza:"+p.h.user.id+":"+location.pathname:null;function it(p){let u=$i(p);if(u)try{let h={};p.rememberPhone&&(h.phone=p.nearby?{id:p.tracker||"",km:p.nearRadius,auto:!!p.autoNear}:JSON.parse(localStorage.getItem(u)||"{}").phone),p.keepFilters&&(h.filters={days:p.days,cat:p.cat,level:p.level,source:p.source,fold:!!p.fold}),h.phone||h.filters?localStorage.setItem(u,JSON.stringify(h)):localStorage.removeItem(u),p.storageError=!1}catch{p.storageError=!0}}function eo(p,u=!1){let h=$i(p);if(h)try{let{phone:x,filters:y}=JSON.parse(localStorage.getItem(h)||"{}");x&&typeof x.id=="string"&&/^(?:device_tracker\.[a-z0-9_]+)?$/.test(x.id)&&(p.rememberPhone=!0,p.autoNear=x.auto===!0,(u||p.autoNear&&p.tab<4)&&(p.area="nearby",p.view=null,p.tracker=x.id,p.nearRadius=Number.isInteger(x.km)&&x.km>=1&&x.km<=100?x.km:5)),!u&&y&&(p.keepFilters=!0,p.fold=y.fold===!0,[1,7,30,90,365].includes(y.days)&&(p.days=y.days),Object.keys(p.data.categories).includes(y.cat)&&(p.cat=y.cat),[...p.data.levels,"Unrated"].includes(y.level)&&(p.level=y.level),p.sources.includes(y.source)&&(p.source=y.source))}catch{p.storageError=!0}}function Li(p){let u=p.data.settings,h=Object.keys(p.h?.states||{}).filter(x=>x.startsWith("device_tracker.")&&p.h.states[x].attributes?.source_type==="gps");return u.gps_tracker&&u.gps_tracker!=="none"&&h.push(u.gps_tracker),`<section><h3>Background GPS monitoring</h3>
 <p>Separate from Near me. Choose a consenting phone. HA can record proximity counts and distances. GPS stays in HA.</p>
 <div class="split">${me("gps_tracker","GPS tracker",{none:"Disabled",...eA(h)},u.gps_tracker||"none")}${sA("gps_radius","Radius \xB7 km","number",u.gps_radius||5,'min="1" max="100"')}</div>
 ${ue("gps_alerts","Send proximity alerts",u.gps_alerts)}
 <small>New local, file or sensor reports up to 15 minutes old. Uses Home categories, severity, watch alerts and quiet hours. Requires notifications on and a GPS update under 30 minutes with known accuracy inside the radius. For news mentions, use Local news alerts.</small></section>`}var Rt={1:"24 hours",7:"7 days",30:"30 days",90:"90 days",365:"365 days"},bt=(p,u="")=>`<div class="line"><h3>${p}</h3>${u}</div>`,Ti=(p,u,h,x)=>sA(p,p==="lat"?"Latitude":"Longitude","number",x.toFixed(2),`min="${u}" max="${h}" step="0.01"`),Ri=p=>`<div class="split">${Ti("lat",-35,-22,p.lat)}${Ti("lon",16,33.1,p.lon)}</div><p>Approximate coordinates only. Tap the Crime Map to choose another point.</p>`,st=class p extends HTMLElement{static getConfigElement(){return document.createElement("crime-watch-za-editor")}static getStubConfig(){return{theme:"auto",start:"Overview",home:!1,days:7}}getCardSize(){return 12}getGridOptions(){return{columns:12,rows:"auto",min_columns:6}}constructor(){super(),this.root=this.attachShadow({mode:"open"}),this.addEventListener("fullscreenchange",()=>{!document.fullscreenElement&&this.full&&(this.full=!1,this.render())}),Object.assign(this,{area:"home",tracker:"",nearRadius:5,mode:"reports",series:"21",frame:24,followLink:()=>{if(this.smallKind)return;let u=location.hash.match(/^#cwza-(map|brief|news)-([a-zA-Z0-9]+)$/);if(u&&this.data&&!this.config?.compact){if(this.opened===u[0])return;this.opened=u[0];let[,y,M]=u;y==="map"?this.data.reports.some(D=>D.id===M)&&this.action("show:"+M):this.data.briefing&&["breakins","robberies",...Object.keys($A)].includes(M)&&(y==="brief"?Si(this,M):(this.switchArea("all"),this.action(M==="breakins"?"bulletinMap":M==="robberies"?"robberyMap":"seriousMap:"+M)));return}let h=location.hash.match(/^#cwza-([a-f0-9]{24})$/)?.[1];if(!h){this.opened=null;return}if(this.config?.compact||!this.data||this.opened===h)return;let x=this.data.reports.find(y=>y.id===h);x?(this.opened=h,this.detail(x)):this.opening!==h&&(this.opening=h,this.refresh())},source:"all",cat:"all",level:"all",period:"day",limit:40,layers:{radius:!0,markers:!0,heat:!1,streets:!1,labels:!0,urban:!0,roads:!0}}),this.root.addEventListener("click",u=>{let h=u.target.closest?.("[data-a]")?.dataset.a;h&&this.action(h)}),this.root.addEventListener("submit",u=>{u.preventDefault(),this.save(u.target)}),this.root.addEventListener("change",u=>{let{name:h,value:x,checked:y}=u.target;if(h==="zone"){let M=x!=="";for(let D of this.root.querySelectorAll("#watch [name=lat],#watch [name=lon]"))D.disabled=M;return}if(!(u.target.closest("form,dialog")||h==="frame")){if(this.stopPlayback(),this.frame=24,["rememberPhone","autoNear","keepFilters"].includes(h)){this[h]=y,this.rememberPhone||(this.autoNear=!1),it(this),this.render();return}if(["follow","accuracyRing","scanRing","heatSize"].includes(h)){this[h]=h==="heatSize"?+x:y,h==="follow"&&y&&(this.view=null),this.render();return}if(h==="tracker"||h==="nearRadius"){if(!this.nearby)return;this.seriousOpen=void 0,h==="tracker"?this.tracker=x:Number.isInteger(+x)&&+x>=1&&+x<=100&&(this.nearRadius=+x),this.rememberPhone&&it(this),this.view=null,this.limit=40,this.render();return}if(h==="compareDistrict"){this.compareDistrict=x,this.showDistrict?.(this.districtIndex);return}if(h==="historyShade"&&x==="burglary"&&(this.series="21"),h==="series"&&x!=="21"&&this.historyShade==="burglary"&&(this.historyShade="counts"),h==="mode"||h==="quarter"||h==="series"){h==="mode"&&(x==="wolf"||this.mode==="wolf")&&(this.view=null),x==="wolf"&&this.nearby&&this.switchArea("home"),this[h]=x,h==="mode"&&x==="district"&&lr(this),this.render();return}if(Object.hasOwn(this.layers,h))this.layers[h]=y;else if(["compare","newsArea","dateDays","newsTopic","newsScope","liveScope","historyShade","compareDistrict","area","level","cat","period","days","source"].includes(h))h==="area"?this.switchArea(x):this[h]=h==="days"?Number(x):x,this.limit=40;else return;this.keepFilters&&["days","cat","level","source"].includes(h)&&it(this),this.render()}}),this.root.addEventListener("input",u=>{u.target.name==="frame"&&(this.frame=+u.target.value,this.updateTime()),u.target.name==="search"&&this.search(u.target.value)})}get af(){return this.config?.language==="af"||(!this.config?.language||this.config.language==="auto")&&this.h?.language==="af"}stopPlayback(){clearInterval(this.playTimer),this.playing=!1}updateTime(){let u=this.root.querySelector("#time");if(!u)return;let h=this.end-(24-this.frame)*this.days*ke/24,x=this.rows.filter(y=>y.time<=h);u.textContent=ce(h)+" SAST \xB7 "+x.length,this.root.querySelector("[name=frame]").value=this.frame,this.replay?.(x)}setConfig(u){this.nearby&&this.switchArea("home"),this.config={...p.getStubConfig(),...u},this.follow=u.follow!==!1,this.accuracyRing=!0,this.scanRing=u.scan!==!1,this.expanded=!1,this.tab=Math.max(0,$t.indexOf(this.config.start)),this.layers.home=!!this.config.home,this.days=Object.hasOwn(Rt,u.days)?Number(u.days):7,this.data&&this.render()}set hass(u){let h=this.h?.connection!==u.connection||this.h?.user?.id!==u.user?.id,x=this.h?.themes?.darkMode!==u.themes?.darkMode,y=this.nearby&&this.tracker&&this.h?.states?.[this.tracker]!==u.states?.[this.tracker];h&&(this.nearby&&this.switchArea("home"),this.restored=!1,this.fromWatch=null,this.area="home",this.keepFilters=this.rememberPhone=this.autoNear=!1,this.fold=!0,this.previousWatch="home",this.cat=this.source=this.level="all",this.days=Object.hasOwn(Rt,this.config.days)?Number(this.config.days):7,this.data=null,this.dirty=!1,this.render()),this.h=u,h||!this.loaded?this.refresh():y&&this.data&&this.isConnected?(this.follow&&(this.view=null),this.render()):x&&this.config.theme==="auto"&&(this.root.querySelector("ha-card")?.classList.toggle("light",u.themes?.darkMode===!1),!this.dirty&&!this.root.querySelector("dialog[open]")&&this.render())}connectedCallback(){window.addEventListener("hashchange",this.followLink),this.timer=setInterval(()=>this.refresh(),3e4),this.h&&this.refresh(),this.data&&this.render()}disconnectedCallback(){window.removeEventListener("hashchange",this.followLink),this.stopPlayback(),clearInterval(this.timer),clearTimeout(this.locationExpiry),this.nearby&&(this.restored=!1,this.loaded=!1,this.data=null,this.switchArea("home"),this.root.replaceChildren()),this.pendingMap?.disconnect(),this.pendingMap=null;let u=this.map;this.map=null,u?.off("moveend"),u?.remove()}async refresh(){if(!(!this.h||!this.isConnected||this.loading||this.busy)){this.loading=!0,this.loaded=!0;try{let u=this.h.connection,h=await this.call("get",this.tab===5||!this.data?.revision?{}:{revision:this.data.revision});if(u!==this.h.connection)return;let x=h.unchanged?this.data:h;if(this.busy)return;if(!h.unchanged&&JSON.stringify(x)!==JSON.stringify(this.data)||this.error||this.expiry<=de()){if(this.root.querySelector("dialog[open]")||this.root.activeElement?.closest("form")||this.root.activeElement?.name==="search"||this.dirty)return;if(this.data&&this.data!==x){let y=new Set(this.data.reports.map(M=>M.id));this.newReports=new Set(x.reports.filter(M=>!y.has(M.id)&&de()-M.time<900&&de()-M.time>=0).map(M=>M.id))}this.data=x,this.restored||(eo(this),this.restored=!0),this.error="",this.render()}}catch(u){this.dirty=!1,this.full=!1,this.error=u.message||"Connection lost",this.data=null,this.render()}finally{this.loading=!1}}}call(u,h={}){return this.h.callWS({type:"crime_watch_za/dashboard",op:u,payload:h})}async commit(u,h){if(!this.busy){this.busy=!0;try{if(this.data=await this.call(u,h),(u==="monitoring"||u==="setup")&&(this.switchArea(this.data.monitoring?"monitoring":"home"),this.tab=this.data.monitoring?0:4,this.mode="reports",this.fold=!0,this.limit=40),this.dirty=!1,this.error="",this.render(),u==="settings"){let x=this.root.querySelector(".save-bar output");x&&(x.textContent=this.af?"Instellings gestoor":"Settings saved")}u==="report"&&(this.root.querySelector("output").textContent=this.af?"Plaaslike verslag gestoor":"Local report saved")}catch(x){let y=this.root.querySelector("dialog[open] output")||this.root.querySelector("#settings .save-bar output")||this.root.querySelector("output");y&&(y.textContent=x.message||"Unable to save. Check connection.")}finally{this.busy=!1}}}get nearby(){return this.area==="nearby"}switchArea(u){this.fromWatch=this.data&&this.active&&!this.nearby&&u!==this.area&&u!=="nearby"&&!this.layers.streets&&this.map?._loaded?this.map.getCenter():null,u==="nearby"&&!this.nearby&&(this.previousWatch=this.area),this.area=u,this.seriousOpen=void 0,this.view=null,this.tracker="",this.nearRadius=5,u==="nearby"&&eo(this,!0),this.location=null,clearTimeout(this.locationExpiry)}get origin(){return this.area==="monitoring"?this.active:this.nearby&&!this.location?.paused?this.location:this.data.areas[0]}get active(){return this.nearby?this.location:this.area==="monitoring"?this.data.monitoring?{...this.data.monitoring,id:"monitoring",categories:Object.keys(this.data.categories)}:null:this.data.areas.find(u=>u.id===this.area)}get sources(){return[...new Set([...Object.keys(this.data.online||{}),...this.data.reports.map(u=>u.source)])]}get filtered(){return this.data.reports.filter(u=>EA(this.active,u)&&(this.source==="all"||this.source===u.source)&&(this.cat==="all"||this.cat===u.category)&&(this.level==="all"||this.level===u.severity))}row(u){let[h,x]=nA(this.origin,u);return`<button class="report" data-a="detail:${I(u.id)}">${tr(u,this.data.levels)}<span><strong>${I(this.data.categories[u.category])}</strong><small>${u.approx_time?"\u2248 ":""}${ce(u.time)} \xB7 ${I(u.source)}</small></span><span class="right"><strong class="severity l${this.data.levels.indexOf(u.severity)}">${u.severity}</strong><small>${h.toFixed(1)} km ${x}</small></span></button>`}list(u,h){return u.length?u.slice(0,h).map(x=>this.row(x)).join(""):`<div class="empty"><div class="empty-icon">${Pe("Radar",38)}</div><strong>No matching reports</strong><span>Reports may be missing. This does not establish safety.</span>${this.active&&!this.active.paused?pe("historyHere","Historical district statistics","Map","link"):""}</div>`}mapPanel(u){let h=this.layers,x=u&&this.mode==="district";return`<section class="mapbox">${bt("Crime map",u?pe("locate","Reset view","LocateFixed"):pe("tab:1","Explore","ArrowUpRight","link"))}
  ${u?`${me("mode","Map layer",{reports:"Incident reports",district:"Historical SAPS districts",suburb:"Suburb report density",...this.data.online?.["FORGE Map"]?{dates:"FORGE Map \xB7 Date only"}:{},...this.data.briefing?{news:"News by place"}:{},...this.data.admin?{wolf:"Community Wolf \xB7 Area scores"}:{}},this.mode)}${this.mode==="wolf"?"":`<div class="search">${Pe("Search")}<input name="search" aria-label="Search places" placeholder="Find suburb, town or province" autocomplete="off"><div id="results"></div></div>`}
  ${x?W0(this):this.mode==="dates"?b0(this):this.mode==="news"?k0(this):this.mode==="wolf"?I0(this.data.wolf):this.mode==="suburb"?'<small>Unverified reports grouped by nearest indexed place within 2 km \xB7 <b id="suburbCount"></b></small><div id="suburbCompare"></div>':`${K0(this,this.rows)}<div class="tools layer-controls">${Pe("Layers")}${Object.entries({markers:"Reports",heat:"Heatmap",labels:"Place labels",urban:"Urban areas",roads:"Roads",radius:"Radius",...this.nearby||this.area==="monitoring"?{}:{home:"Home pin",streets:"Online streets"}}).map(([y,M])=>ue(y,M,h[y],"1",{markers:"MapPin",heat:"Activity",labels:"Eye",urban:"LayoutDashboard",roads:"Navigation",radius:"Target",home:"House",streets:"Map"}[y])).join("")}</div>
  ${this.nearby||this.area==="monitoring"?"":`<small>Online streets share the viewed region with OpenStreetMap. ${this.data.admin?"Tap the map to report or add a watch.":""}</small>`}`}`:""}
  ${u&&this.mode==="reports"?`<div class="tools map-tune">${h.heat?me("heatSize","Heat radius \xB7 px",{18:"18",30:"30",48:"48",72:"72"},this.heatSize||30):""}${this.active?ue("scanRing","Radar sweep",this.scanRing):""}</div>`:""}
  <div class="canvas"><div id="map" role="region" aria-label="Crime map"></div>${pe("full",this.full?"Exit fullscreen":"Fullscreen",this.full?"Shrink":"Expand","only float")}<div class="mapnote"></div>
  ${u&&this.mode!=="reports"?"":`<details class="map-key"><summary>${Pe("Layers",16)} Legend</summary><div class="legend">${this.data.levels.map((y,M)=>`<span><i class="l${M}"></i>${y}</span>`).join("")}${this.data.online?.["FORGE Map"]?'<span><i class="l-1"></i>Unrated</span>':""}<span>Approximate</span></div></details>`}</div></section>`}overview(u){let h={numbers:hi(this,u),topics:gi(this),status:Va(this),brief:vi(this.data),local:`
  <div class="main ${this.config.layout==="stack"?"stack":this.config.layout==="list"?"list-first":""} ${this.config.hide_map?"no-map":""}">${this.config.hide_map?"":this.mapPanel(!1)}<section class="recent">${bt("Recent incidents",pe("tab:2","View all","ChevronRight","link"))}<small>Unverified \xB7 ${this.area==="monitoring"?"distance from centre":this.nearby?"distance from phone":"distance from home"}</small>${this.list(u,this.config.dense?3:5)}${u.length?"":xi(this)}</section></div>`};return ct(this.config).map(x=>this.config["hide_"+x]?"":h[x]).join("")}watches(){let{admin:u,areas:h}=this.data,x=this.data.monitoring;return`${bt("My Watch Areas",u?pe("add","New area","Plus","primary"):"")}
    ${u||x?`<section class="area-check"><h3>Monitoring area</h3>
    <p>${x?I(x.place)+" \xB7 "+Number(x.radius)+" km":"Choose a public town or suburb to check local coverage."}</p>
    <small>News alerts are optional. Home and Near me use their own centres.</small>
    ${x?pe("openCentre","View coverage","Map"):""}
    ${u?pe("startGuide","Guided setup","Settings","link"):""}
    ${u?pe("configureCentre",x?"Edit monitoring area":"Set monitoring area","Settings"):""}</section>`:""}
    <div class="split">${h.map(y=>`<section>${bt(I(y.name),pe("focus:"+y.id,"Show on map","MapPin","only"))}
  ${y.zone?`<p>${I(y.zone)} \xB7 ${y.paused?"Zone unavailable \xB7 watch paused":"Zone linked"}</p>`:""}<p>${y.kind} \xB7 ${y.radius} km \xB7 ${y.categories.length} categories</p>
  <p>${y.alerts?"Alerts from "+y.severity:"Alerts disabled"} \xB7 ${y.start===y.end?"No quiet hours":"Quiet "+y.start+" \u2013 "+y.end}</p>
  ${u?pe("edit:"+y.id,"Edit watch","Settings"):""}</section>`).join("")}</div>`}settings(){let{admin:u,settings:h,targets:x,feed:y}=this.data;return u?`<div class="settings-tools">
  <label>${Pe("Settings")}<select id="jump" aria-label="Jump to setting"><option value="">Jump to setting</option></select></label>
  <output role="status" id="changes"></output>
  </div><form id="settings">${La(this.data)}${li(this.data)}${Li(this)}${yi(this)}${F0(this.data)}${Di(this.data)}<div class="split"><section><h3>Notifications</h3>
  ${ue("alerts","Send notifications",h.alerts)}
  ${me("companion","Delivery target",Object.hasOwn(x,h.companion)?x:{...x,[h.companion]:"Unavailable device"},h.companion)}
  ${pe("testDelivery","Send test notification","ShieldCheck","link")}<output id="testResult" role="status"></output><small>Uses the saved destination. No coordinates or incident will be sent. One test per minute.</small>
  ${ue("daily","Daily summary",h.daily)}${ue("weekly","Weekly summary on Mondays",h.weekly)}
  ${sA("dashboard_path","Mobile dashboard path","text",h.dashboard_path||"/crime-watch-za/0")}
  ${sA("summary_hour","Summary hour \xB7 SAST","number",h.summary_hour,'min="0" max="23"')}
  <p>Watch thresholds and quiet hours are set under My Watch Areas. Automation triggers remain enabled when delivery is off.</p></section>
  <section><h3>Sources & privacy</h3>${ue("import_feed","Read authorised watch file",h.import_feed)}
  ${me("feed_entity","Authorised HA sensor",{none:"Disabled",...eA([...this.data.feeds||[],...h.feed_entity&&h.feed_entity!=="none"?[h.feed_entity]:[]])},h.feed_entity||"none")}
  <small>${I(this.data.sensor?.status||"")} ${this.data.sensor?.modified?ce(this.data.sensor.modified):""}</small>
  ${ue("auto_history","Check GitHub for district updates",h.auto_history)}
  <small>Checks the public archive on map open. No coordinates or reports are sent.</small>
  <p>Local reports are always available. Only enable imports with permission. Reads /config/crime_watch_za.json every 5 minutes.</p>
  ${y.attempt?`<p>Last attempt \xB7 ${ce(y.attempt)}<br>File modified \xB7 ${ce(y.modified)}</p>`:""}
  ${ue("shared","Share dashboard with all HA users",h.shared)}
  <p>Includes watch names, coordinates and home location. Sensor access follows Home Assistant permissions.</p>
  <p>Never enter personal details. Reports are retained for up to 365 days or 5,000 records.</p></section></div>
  <div class="save-bar"><output role="alert"></output><button class="primary">${Pe("Check")}Save settings</button></div></form>`:"<section>Only administrators can configure Crime Watch ZA.</section>"}render(){this.stopPlayback();let u=this.root.activeElement,h=u?.name?["name",u.name]:u?.dataset.a?["data-a",u.dataset.a]:null,x=new Set([...this.root.querySelectorAll("details[open] > summary")].map(j=>j.textContent));this.showDistrict=null,this.replay=null,this.pendingMap?.disconnect(),this.pendingMap=null;let y=this.map;this.map=null,y?.off("moveend"),y?.remove();let M=this.data;clearTimeout(this.locationExpiry),this.location=this.nearby&&M?ai(this):null,this.location?.paused?(this.view=null,this.full=!1,document.fullscreenElement===this&&document.exitFullscreen?.()):this.location&&(this.locationExpiry=setTimeout(()=>this.render(),Math.max(1,(this.location.updated+1800)*1e3-Date.now())));let D=this.config.theme==="light"||this.config.theme==="auto"&&this.h?.themes?.darkMode===!1,_="",O=[];if(M){!this.active&&this.area!=="all"&&this.switchArea("home");let j=this.area==="monitoring"?JSON.stringify(M.monitoring):"";j!==this.centreKey&&(this.view=null),this.centreKey=j,(!Object.keys(M.online||{}).length||!this.sources.includes(this.source))&&(this.source="all"),!M.online?.["FORGE Map"]&&this.level==="Unrated"&&(this.level="all");let ie=this.filtered;O=ie.filter(ve=>ve.time>de()-this.days*ke),this.end=de(),this.rows=O;let se=M.admin&&!this.nearby&&this.area!=="monitoring"&&this.config.one_tap&&!this.active?.paused?pe("quickSave:suspicious",this.af?"Meld verdagte aktiwiteit nou":"Report suspicious activity now","Siren","urgent"):"";(this.mode==="wolf"&&(!M.admin||this.nearby)||this.mode==="dates"&&!M.online?.["FORGE Map"]||this.mode==="news"&&!M.briefing)&&(this.mode="reports");let fe=this.tab===1&&["district","wolf","dates","news"].includes(this.mode),Ce=M.metrics.availability,Ae=me("area","Watch",Object.fromEntries([...M.areas.map(ve=>[ve.id,ve.name+" \xB7 "+ve.radius+" km"]),["nearby","Near me"],...M.monitoring?[["monitoring",M.monitoring.radius+" km \xB7 "+M.monitoring.place+" \xB7 Monitoring area"]]:[],["all","All reports"]]),this.area),Se=this.tab<4&&!fe,$e=M.admin&&!this.nearby&&this.area!=="monitoring";_=`<header>${Ua()}<div class="brand">${Ka}<div><h2>Crime Watch <span>ZA</span></h2><small>Neighbourhood monitoring</small></div></div>
       <div class="status ${["Available","Local only"].includes(Ce)?"mint":"amber"}"><i></i>${M.briefing||M.wolf?"Reports \xB7 ":""}${I(Ce)}</div>
       ${$e?`<div class="actions">${pe("quick","Quick report","Siren")}${pe("report","Add report","Plus","primary")}</div>`:""}</header>
       ${se}<output role="status"></output>${mi(this.tab)}
       ${Se?ci(this,Ae,me("days","Period",Rt,this.days),me("cat","Category",{all:"All categories",...M.categories},this.cat),me("level","Severity",{all:"All levels",...eA(M.levels),...M.online?.["FORGE Map"]?{Unrated:"Unrated"}:{}},this.level)):""}
       ${Se?`<div class="notice">${Pe("CircleAlert",16)}<span>${Object.keys(M.online||{}).length?"":Ce==="Local only"?"Local reports only. ":Ce==="Available"?"Local and watch reports. ":"Watch feed "+Ce.toLowerCase()+". Showing saved reports. "}Unverified \xB7 no live police feed.</span><span>${M.metrics.updated?"Updated ":""}${ce(M.metrics.updated)} \xB7 SAST</span></div>`:""}
   ${this.nearby?(fe||this.tab===6?Ae:"")+oi(this):fe&&this.mode!=="wolf"?Ae:""}
   ${this.location?.paused?"":[()=>this.overview(O),()=>this.mapPanel(!0),()=>`${M0(this,O)}<section>${bt("Incidents \xB7 "+O.length)}<small>Unverified \xB7 ${this.area==="monitoring"?"distance from centre":this.nearby?"distance from phone":"distance from home"}</small>${this.list(O,this.limit)}${O.length>this.limit?pe("more","Show more"):""}</section>`,()=>Ei(this,O,ie),()=>this.watches(),()=>this.settings(),()=>Pi(this,Ae)][this.tab]()}
   ${Se&&!this.location?.paused?`<div class="secondary-actions">${this.active&&O.length?pe("historyHere","Historical district statistics","Map","link"):""}${w0(this)}</div>`:""}
   ${this.tab===0&&!this.location?.paused&&!this.config.hide_activity?Ha(this):""}
   ${this.tab===0&&M.admin&&!M.monitoring?`<section class="source-info"><strong>Choose your area and optional news alerts</strong>${pe("startGuide","Guided setup","Settings","link")}</section>`:""}
   ${this.tab===0&&!this.config.hide_health?S0(this):""}
   ${this.tab<4&&!fe&&!this.location?.paused?p0(this,O)+fi(this,ie,O):""}
   ${this.area==="monitoring"&&Se?`<section class="area-check"><strong>${I(M.monitoring.place)} \xB7 ${Number(M.monitoring.radius)} km</strong><small>Public place centre \xB7 Separate news alert settings</small>
    ${M.admin?pe("configureCentre","Edit monitoring area","Settings","link"):""}
    ${g0(M)}
    </section>`:""}
   ${this.tab===0&&!this.location?.paused?h0(this)+(this.config.hide_news?"":Q0(this)):""}
   <dialog></dialog>`,this.smallKind?_=Va(this,this.smallKind)||"<small>Update Crime Watch ZA</small>":this.config.compact&&!this.expanded?_=`<header>${Ua()}<div class="brand">${Ka}<h3>Crime Watch ZA</h3></div>${pe("expand","Open","Expand","only")}</header>${se}<output role="status"></output>${Ha(this)}<small>${I(Ce)} \xB7 Unverified \xB7 ${this.days} d</small>${this.list(O,2)}<dialog></dialog>`:this.config.compact&&(_=pe("expand","Collapse","Shrink")+_)}else _=`<section>${I(this.error||"Loading Crime Watch ZA\u2026")} ${pe("retry","Retry","RefreshCw")}</section>`;let Y=M?[this.tab,this.mode,this.area,this.tracker,this.nearRadius,this.full,this.expanded].join("|"):"",F=Y&&Y!==this.visualScene;this.visualScene=Y,this.root.innerHTML=`<style>/* required styles */\r
\r
.leaflet-pane,\r
.leaflet-tile,\r
.leaflet-marker-icon,\r
.leaflet-marker-shadow,\r
.leaflet-tile-container,\r
.leaflet-pane > svg,\r
.leaflet-pane > canvas,\r
.leaflet-zoom-box,\r
.leaflet-image-layer,\r
.leaflet-layer {\r
	position: absolute;\r
	left: 0;\r
	top: 0;\r
	}\r
.leaflet-container {\r
	overflow: hidden;\r
	}\r
.leaflet-tile,\r
.leaflet-marker-icon,\r
.leaflet-marker-shadow {\r
	-webkit-user-select: none;\r
	   -moz-user-select: none;\r
	        user-select: none;\r
	  -webkit-user-drag: none;\r
	}\r
/* Prevents IE11 from highlighting tiles in blue */\r
.leaflet-tile::selection {\r
	background: transparent;\r
}\r
/* Safari renders non-retina tile on retina better with this, but Chrome is worse */\r
.leaflet-safari .leaflet-tile {\r
	image-rendering: -webkit-optimize-contrast;\r
	}\r
/* hack that prevents hw layers "stretching" when loading new tiles */\r
.leaflet-safari .leaflet-tile-container {\r
	width: 1600px;\r
	height: 1600px;\r
	-webkit-transform-origin: 0 0;\r
	}\r
.leaflet-marker-icon,\r
.leaflet-marker-shadow {\r
	display: block;\r
	}\r
/* .leaflet-container svg: reset svg max-width decleration shipped in Joomla! (joomla.org) 3.x */\r
/* .leaflet-container img: map is broken in FF if you have max-width: 100% on tiles */\r
.leaflet-container .leaflet-overlay-pane svg {\r
	max-width: none !important;\r
	max-height: none !important;\r
	}\r
.leaflet-container .leaflet-marker-pane img,\r
.leaflet-container .leaflet-shadow-pane img,\r
.leaflet-container .leaflet-tile-pane img,\r
.leaflet-container img.leaflet-image-layer,\r
.leaflet-container .leaflet-tile {\r
	max-width: none !important;\r
	max-height: none !important;\r
	width: auto;\r
	padding: 0;\r
	}\r
\r
.leaflet-container img.leaflet-tile {\r
	/* See: https://bugs.chromium.org/p/chromium/issues/detail?id=600120 */\r
	mix-blend-mode: plus-lighter;\r
}\r
\r
.leaflet-container.leaflet-touch-zoom {\r
	-ms-touch-action: pan-x pan-y;\r
	touch-action: pan-x pan-y;\r
	}\r
.leaflet-container.leaflet-touch-drag {\r
	-ms-touch-action: pinch-zoom;\r
	/* Fallback for FF which doesn't support pinch-zoom */\r
	touch-action: none;\r
	touch-action: pinch-zoom;\r
}\r
.leaflet-container.leaflet-touch-drag.leaflet-touch-zoom {\r
	-ms-touch-action: none;\r
	touch-action: none;\r
}\r
.leaflet-container {\r
	-webkit-tap-highlight-color: transparent;\r
}\r
.leaflet-container a {\r
	-webkit-tap-highlight-color: rgba(51, 181, 229, 0.4);\r
}\r
.leaflet-tile {\r
	filter: inherit;\r
	visibility: hidden;\r
	}\r
.leaflet-tile-loaded {\r
	visibility: inherit;\r
	}\r
.leaflet-zoom-box {\r
	width: 0;\r
	height: 0;\r
	-moz-box-sizing: border-box;\r
	     box-sizing: border-box;\r
	z-index: 800;\r
	}\r
/* workaround for https://bugzilla.mozilla.org/show_bug.cgi?id=888319 */\r
.leaflet-overlay-pane svg {\r
	-moz-user-select: none;\r
	}\r
\r
.leaflet-pane         { z-index: 400; }\r
\r
.leaflet-tile-pane    { z-index: 200; }\r
.leaflet-overlay-pane { z-index: 400; }\r
.leaflet-shadow-pane  { z-index: 500; }\r
.leaflet-marker-pane  { z-index: 600; }\r
.leaflet-tooltip-pane   { z-index: 650; }\r
.leaflet-popup-pane   { z-index: 700; }\r
\r
.leaflet-map-pane canvas { z-index: 100; }\r
.leaflet-map-pane svg    { z-index: 200; }\r
\r
.leaflet-vml-shape {\r
	width: 1px;\r
	height: 1px;\r
	}\r
.lvml {\r
	behavior: url(#default#VML);\r
	display: inline-block;\r
	position: absolute;\r
	}\r
\r
\r
/* control positioning */\r
\r
.leaflet-control {\r
	position: relative;\r
	z-index: 800;\r
	pointer-events: visiblePainted; /* IE 9-10 doesn't have auto */\r
	pointer-events: auto;\r
	}\r
.leaflet-top,\r
.leaflet-bottom {\r
	position: absolute;\r
	z-index: 1000;\r
	pointer-events: none;\r
	}\r
.leaflet-top {\r
	top: 0;\r
	}\r
.leaflet-right {\r
	right: 0;\r
	}\r
.leaflet-bottom {\r
	bottom: 0;\r
	}\r
.leaflet-left {\r
	left: 0;\r
	}\r
.leaflet-control {\r
	float: left;\r
	clear: both;\r
	}\r
.leaflet-right .leaflet-control {\r
	float: right;\r
	}\r
.leaflet-top .leaflet-control {\r
	margin-top: 10px;\r
	}\r
.leaflet-bottom .leaflet-control {\r
	margin-bottom: 10px;\r
	}\r
.leaflet-left .leaflet-control {\r
	margin-left: 10px;\r
	}\r
.leaflet-right .leaflet-control {\r
	margin-right: 10px;\r
	}\r
\r
\r
/* zoom and fade animations */\r
\r
.leaflet-fade-anim .leaflet-popup {\r
	opacity: 0;\r
	-webkit-transition: opacity 0.2s linear;\r
	   -moz-transition: opacity 0.2s linear;\r
	        transition: opacity 0.2s linear;\r
	}\r
.leaflet-fade-anim .leaflet-map-pane .leaflet-popup {\r
	opacity: 1;\r
	}\r
.leaflet-zoom-animated {\r
	-webkit-transform-origin: 0 0;\r
	    -ms-transform-origin: 0 0;\r
	        transform-origin: 0 0;\r
	}\r
svg.leaflet-zoom-animated {\r
	will-change: transform;\r
}\r
\r
.leaflet-zoom-anim .leaflet-zoom-animated {\r
	-webkit-transition: -webkit-transform 0.25s cubic-bezier(0,0,0.25,1);\r
	   -moz-transition:    -moz-transform 0.25s cubic-bezier(0,0,0.25,1);\r
	        transition:         transform 0.25s cubic-bezier(0,0,0.25,1);\r
	}\r
.leaflet-zoom-anim .leaflet-tile,\r
.leaflet-pan-anim .leaflet-tile {\r
	-webkit-transition: none;\r
	   -moz-transition: none;\r
	        transition: none;\r
	}\r
\r
.leaflet-zoom-anim .leaflet-zoom-hide {\r
	visibility: hidden;\r
	}\r
\r
\r
/* cursors */\r
\r
.leaflet-interactive {\r
	cursor: pointer;\r
	}\r
.leaflet-grab {\r
	cursor: -webkit-grab;\r
	cursor:    -moz-grab;\r
	cursor:         grab;\r
	}\r
.leaflet-crosshair,\r
.leaflet-crosshair .leaflet-interactive {\r
	cursor: crosshair;\r
	}\r
.leaflet-popup-pane,\r
.leaflet-control {\r
	cursor: auto;\r
	}\r
.leaflet-dragging .leaflet-grab,\r
.leaflet-dragging .leaflet-grab .leaflet-interactive,\r
.leaflet-dragging .leaflet-marker-draggable {\r
	cursor: move;\r
	cursor: -webkit-grabbing;\r
	cursor:    -moz-grabbing;\r
	cursor:         grabbing;\r
	}\r
\r
/* marker & overlays interactivity */\r
.leaflet-marker-icon,\r
.leaflet-marker-shadow,\r
.leaflet-image-layer,\r
.leaflet-pane > svg path,\r
.leaflet-tile-container {\r
	pointer-events: none;\r
	}\r
\r
.leaflet-marker-icon.leaflet-interactive,\r
.leaflet-image-layer.leaflet-interactive,\r
.leaflet-pane > svg path.leaflet-interactive,\r
svg.leaflet-image-layer.leaflet-interactive path {\r
	pointer-events: visiblePainted; /* IE 9-10 doesn't have auto */\r
	pointer-events: auto;\r
	}\r
\r
/* visual tweaks */\r
\r
.leaflet-container {\r
	background: #ddd;\r
	outline-offset: 1px;\r
	}\r
.leaflet-container a {\r
	color: #0078A8;\r
	}\r
.leaflet-zoom-box {\r
	border: 2px dotted #38f;\r
	background: rgba(255,255,255,0.5);\r
	}\r
\r
\r
/* general typography */\r
.leaflet-container {\r
	font-family: "Helvetica Neue", Arial, Helvetica, sans-serif;\r
	font-size: 12px;\r
	font-size: 0.75rem;\r
	line-height: 1.5;\r
	}\r
\r
\r
/* general toolbar styles */\r
\r
.leaflet-bar {\r
	box-shadow: 0 1px 5px rgba(0,0,0,0.65);\r
	border-radius: 4px;\r
	}\r
.leaflet-bar a {\r
	background-color: #fff;\r
	border-bottom: 1px solid #ccc;\r
	width: 26px;\r
	height: 26px;\r
	line-height: 26px;\r
	display: block;\r
	text-align: center;\r
	text-decoration: none;\r
	color: black;\r
	}\r
.leaflet-bar a,\r
.leaflet-control-layers-toggle {\r
	background-position: 50% 50%;\r
	background-repeat: no-repeat;\r
	display: block;\r
	}\r
.leaflet-bar a:hover,\r
.leaflet-bar a:focus {\r
	background-color: #f4f4f4;\r
	}\r
.leaflet-bar a:first-child {\r
	border-top-left-radius: 4px;\r
	border-top-right-radius: 4px;\r
	}\r
.leaflet-bar a:last-child {\r
	border-bottom-left-radius: 4px;\r
	border-bottom-right-radius: 4px;\r
	border-bottom: none;\r
	}\r
.leaflet-bar a.leaflet-disabled {\r
	cursor: default;\r
	background-color: #f4f4f4;\r
	color: #bbb;\r
	}\r
\r
.leaflet-touch .leaflet-bar a {\r
	width: 30px;\r
	height: 30px;\r
	line-height: 30px;\r
	}\r
.leaflet-touch .leaflet-bar a:first-child {\r
	border-top-left-radius: 2px;\r
	border-top-right-radius: 2px;\r
	}\r
.leaflet-touch .leaflet-bar a:last-child {\r
	border-bottom-left-radius: 2px;\r
	border-bottom-right-radius: 2px;\r
	}\r
\r
/* zoom control */\r
\r
.leaflet-control-zoom-in,\r
.leaflet-control-zoom-out {\r
	font: bold 18px 'Lucida Console', Monaco, monospace;\r
	text-indent: 1px;\r
	}\r
\r
.leaflet-touch .leaflet-control-zoom-in, .leaflet-touch .leaflet-control-zoom-out  {\r
	font-size: 22px;\r
	}\r
\r
\r
/* layers control */\r
\r
.leaflet-control-layers {\r
	box-shadow: 0 1px 5px rgba(0,0,0,0.4);\r
	background: #fff;\r
	border-radius: 5px;\r
	}\r
.leaflet-control-layers-toggle {\r
	background-image: none;\r
	width: 36px;\r
	height: 36px;\r
	}\r
.leaflet-retina .leaflet-control-layers-toggle {\r
	background-image: none;\r
	background-size: 26px 26px;\r
	}\r
.leaflet-touch .leaflet-control-layers-toggle {\r
	width: 44px;\r
	height: 44px;\r
	}\r
.leaflet-control-layers .leaflet-control-layers-list,\r
.leaflet-control-layers-expanded .leaflet-control-layers-toggle {\r
	display: none;\r
	}\r
.leaflet-control-layers-expanded .leaflet-control-layers-list {\r
	display: block;\r
	position: relative;\r
	}\r
.leaflet-control-layers-expanded {\r
	padding: 6px 10px 6px 6px;\r
	color: #333;\r
	background: #fff;\r
	}\r
.leaflet-control-layers-scrollbar {\r
	overflow-y: scroll;\r
	overflow-x: hidden;\r
	padding-right: 5px;\r
	}\r
.leaflet-control-layers-selector {\r
	margin-top: 2px;\r
	position: relative;\r
	top: 1px;\r
	}\r
.leaflet-control-layers label {\r
	display: block;\r
	font-size: 13px;\r
	font-size: 1.08333em;\r
	}\r
.leaflet-control-layers-separator {\r
	height: 0;\r
	border-top: 1px solid #ddd;\r
	margin: 5px -10px 5px -6px;\r
	}\r
\r
/* Default icon URLs */\r
.leaflet-default-icon-path { /* used only in path-guessing heuristic, see L.Icon.Default */\r
	background-image: none;\r
	}\r
\r
\r
/* attribution and scale controls */\r
\r
.leaflet-container .leaflet-control-attribution {\r
	background: #fff;\r
	background: rgba(255, 255, 255, 0.8);\r
	margin: 0;\r
	}\r
.leaflet-control-attribution,\r
.leaflet-control-scale-line {\r
	padding: 0 5px;\r
	color: #333;\r
	line-height: 1.4;\r
	}\r
.leaflet-control-attribution a {\r
	text-decoration: none;\r
	}\r
.leaflet-control-attribution a:hover,\r
.leaflet-control-attribution a:focus {\r
	text-decoration: underline;\r
	}\r
.leaflet-attribution-flag {\r
	display: inline !important;\r
	vertical-align: baseline !important;\r
	width: 1em;\r
	height: 0.6669em;\r
	}\r
.leaflet-left .leaflet-control-scale {\r
	margin-left: 5px;\r
	}\r
.leaflet-bottom .leaflet-control-scale {\r
	margin-bottom: 5px;\r
	}\r
.leaflet-control-scale-line {\r
	border: 2px solid #777;\r
	border-top: none;\r
	line-height: 1.1;\r
	padding: 2px 5px 1px;\r
	white-space: nowrap;\r
	-moz-box-sizing: border-box;\r
	     box-sizing: border-box;\r
	background: rgba(255, 255, 255, 0.8);\r
	text-shadow: 1px 1px #fff;\r
	}\r
.leaflet-control-scale-line:not(:first-child) {\r
	border-top: 2px solid #777;\r
	border-bottom: none;\r
	margin-top: -2px;\r
	}\r
.leaflet-control-scale-line:not(:first-child):not(:last-child) {\r
	border-bottom: 2px solid #777;\r
	}\r
\r
.leaflet-touch .leaflet-control-attribution,\r
.leaflet-touch .leaflet-control-layers,\r
.leaflet-touch .leaflet-bar {\r
	box-shadow: none;\r
	}\r
.leaflet-touch .leaflet-control-layers,\r
.leaflet-touch .leaflet-bar {\r
	border: 2px solid rgba(0,0,0,0.2);\r
	background-clip: padding-box;\r
	}\r
\r
\r
/* popup */\r
\r
.leaflet-popup {\r
	position: absolute;\r
	text-align: center;\r
	margin-bottom: 20px;\r
	}\r
.leaflet-popup-content-wrapper {\r
	padding: 1px;\r
	text-align: left;\r
	border-radius: 12px;\r
	}\r
.leaflet-popup-content {\r
	margin: 13px 24px 13px 20px;\r
	line-height: 1.3;\r
	font-size: 13px;\r
	font-size: 1.08333em;\r
	min-height: 1px;\r
	}\r
.leaflet-popup-content p {\r
	margin: 17px 0;\r
	margin: 1.3em 0;\r
	}\r
.leaflet-popup-tip-container {\r
	width: 40px;\r
	height: 20px;\r
	position: absolute;\r
	left: 50%;\r
	margin-top: -1px;\r
	margin-left: -20px;\r
	overflow: hidden;\r
	pointer-events: none;\r
	}\r
.leaflet-popup-tip {\r
	width: 17px;\r
	height: 17px;\r
	padding: 1px;\r
\r
	margin: -10px auto 0;\r
	pointer-events: auto;\r
\r
	-webkit-transform: rotate(45deg);\r
	   -moz-transform: rotate(45deg);\r
	    -ms-transform: rotate(45deg);\r
	        transform: rotate(45deg);\r
	}\r
.leaflet-popup-content-wrapper,\r
.leaflet-popup-tip {\r
	background: white;\r
	color: #333;\r
	box-shadow: 0 3px 14px rgba(0,0,0,0.4);\r
	}\r
.leaflet-container a.leaflet-popup-close-button {\r
	position: absolute;\r
	top: 0;\r
	right: 0;\r
	border: none;\r
	text-align: center;\r
	width: 24px;\r
	height: 24px;\r
	font: 16px/24px Tahoma, Verdana, sans-serif;\r
	color: #757575;\r
	text-decoration: none;\r
	background: transparent;\r
	}\r
.leaflet-container a.leaflet-popup-close-button:hover,\r
.leaflet-container a.leaflet-popup-close-button:focus {\r
	color: #585858;\r
	}\r
.leaflet-popup-scrolled {\r
	overflow: auto;\r
	}\r
\r
.leaflet-oldie .leaflet-popup-content-wrapper {\r
	-ms-zoom: 1;\r
	}\r
.leaflet-oldie .leaflet-popup-tip {\r
	width: 24px;\r
	margin: 0 auto;\r
\r
	-ms-filter: "progid:DXImageTransform.Microsoft.Matrix(M11=0.70710678, M12=0.70710678, M21=-0.70710678, M22=0.70710678)";\r
	filter: progid:DXImageTransform.Microsoft.Matrix(M11=0.70710678, M12=0.70710678, M21=-0.70710678, M22=0.70710678);\r
	}\r
\r
.leaflet-oldie .leaflet-control-zoom,\r
.leaflet-oldie .leaflet-control-layers,\r
.leaflet-oldie .leaflet-popup-content-wrapper,\r
.leaflet-oldie .leaflet-popup-tip {\r
	border: 1px solid #999;\r
	}\r
\r
\r
/* div icon */\r
\r
.leaflet-div-icon {\r
	background: #fff;\r
	border: 1px solid #666;\r
	}\r
\r
\r
/* Tooltip */\r
/* Base styles for the element that has a tooltip */\r
.leaflet-tooltip {\r
	position: absolute;\r
	padding: 6px;\r
	background-color: #fff;\r
	border: 1px solid #fff;\r
	border-radius: 3px;\r
	color: #222;\r
	white-space: nowrap;\r
	-webkit-user-select: none;\r
	-moz-user-select: none;\r
	-ms-user-select: none;\r
	user-select: none;\r
	pointer-events: none;\r
	box-shadow: 0 1px 3px rgba(0,0,0,0.4);\r
	}\r
.leaflet-tooltip.leaflet-interactive {\r
	cursor: pointer;\r
	pointer-events: auto;\r
	}\r
.leaflet-tooltip-top:before,\r
.leaflet-tooltip-bottom:before,\r
.leaflet-tooltip-left:before,\r
.leaflet-tooltip-right:before {\r
	position: absolute;\r
	pointer-events: none;\r
	border: 6px solid transparent;\r
	background: transparent;\r
	content: "";\r
	}\r
\r
/* Directions */\r
\r
.leaflet-tooltip-bottom {\r
	margin-top: 6px;\r
}\r
.leaflet-tooltip-top {\r
	margin-top: -6px;\r
}\r
.leaflet-tooltip-bottom:before,\r
.leaflet-tooltip-top:before {\r
	left: 50%;\r
	margin-left: -6px;\r
	}\r
.leaflet-tooltip-top:before {\r
	bottom: 0;\r
	margin-bottom: -12px;\r
	border-top-color: #fff;\r
	}\r
.leaflet-tooltip-bottom:before {\r
	top: 0;\r
	margin-top: -12px;\r
	margin-left: -6px;\r
	border-bottom-color: #fff;\r
	}\r
.leaflet-tooltip-left {\r
	margin-left: -6px;\r
}\r
.leaflet-tooltip-right {\r
	margin-left: 6px;\r
}\r
.leaflet-tooltip-left:before,\r
.leaflet-tooltip-right:before {\r
	top: 50%;\r
	margin-top: -6px;\r
	}\r
.leaflet-tooltip-left:before {\r
	right: 0;\r
	margin-right: -12px;\r
	border-left-color: #fff;\r
	}\r
.leaflet-tooltip-right:before {\r
	left: 0;\r
	margin-left: -12px;\r
	border-right-color: #fff;\r
	}\r
\r
/* Printing */\r
\r
@media print {\r
	/* Prevent printers from removing background-images of controls. */\r
	.leaflet-control {\r
		-webkit-print-color-adjust: exact;\r
		print-color-adjust: exact;\r
		}\r
	}\r

.leaflet-cluster-anim .leaflet-marker-icon, .leaflet-cluster-anim .leaflet-marker-shadow {
	-webkit-transition: -webkit-transform 0.3s ease-out, opacity 0.3s ease-in;
	-moz-transition: -moz-transform 0.3s ease-out, opacity 0.3s ease-in;
	-o-transition: -o-transform 0.3s ease-out, opacity 0.3s ease-in;
	transition: transform 0.3s ease-out, opacity 0.3s ease-in;
}

.leaflet-cluster-spider-leg {
	/* stroke-dashoffset (duration and function) should match with leaflet-marker-icon transform in order to track it exactly */
	-webkit-transition: -webkit-stroke-dashoffset 0.3s ease-out, -webkit-stroke-opacity 0.3s ease-in;
	-moz-transition: -moz-stroke-dashoffset 0.3s ease-out, -moz-stroke-opacity 0.3s ease-in;
	-o-transition: -o-stroke-dashoffset 0.3s ease-out, -o-stroke-opacity 0.3s ease-in;
	transition: stroke-dashoffset 0.3s ease-out, stroke-opacity 0.3s ease-in;
}
${Ya}${Za}${_i}${Wa}</style><ha-card class="${this.config.glass?"glass":""} ${this.config.wall?"wall":""} ${this.config.large?"large":""} ${this.config.animation==="off"?"still":this.config.animation==="subtle"?"subtle-motion":""} ${F?"enter":""} ${this.config.dense?"dense":""} ${this.config.compact&&!this.expanded?"compact":""} ${D?"light":""} ${Object.hasOwn(Ja,this.config.theme)?this.config.theme:"auto"} ${this.full?"full":""}" style="${Xa(this.config)}"><main>${_}</main></ha-card>`,YA(this.root,this.af);for(let j of this.root.querySelectorAll("details > summary"))x.has(j.textContent)&&(j.parentElement.open=!0);if(h){let[j,ie]=h,se=this.root.querySelector(`[${j}="${CSS.escape(ie)}"]`)||ie==="resetFilters"&&this.root.querySelector('[data-a="filters"]');se&&!se.closest("dialog")&&queueMicrotask(()=>{se.isConnected&&!this.root.activeElement&&se.focus({preventScroll:!0})})}this.expiry=this.tab===3?de()+60:Math.min(...O.map(j=>j.time+this.days*ke),1/0),this.expiry=Math.min(this.expiry,de()+60);let oe=this.root.querySelector("#map");if(oe&&this.isConnected){let j=()=>{!oe.isConnected||!oe.clientWidth||!oe.clientHeight||(this.pendingMap?.disconnect(),this.pendingMap=null,pi(this,oe,O,this.active,this.tab===0),this.newReports=null,this.frame!==24&&this.root.querySelector("#time")&&this.updateTime())};oe.clientWidth&&oe.clientHeight?j():(this.pendingMap=new ResizeObserver(j),this.pendingMap.observe(oe))}if(this.tab===1&&this.mode==="reports"&&this.root.querySelector("#time")){let j=this.root.querySelector("#time");this.frame===24&&(j.textContent=ce(this.end)+" SAST \xB7 "+O.length)}oe||(this.newReports=null),this.followLink();let W=this.root.querySelector("#settings");if(W){let j=this.root.querySelector("#jump"),ie=[...W.querySelectorAll("section > h3")];ie.push(W.querySelector(".save-bar button")),ie.forEach((se,fe)=>{j.add(new Option(se.textContent.trim(),String(fe)))}),j.addEventListener("change",()=>{if(j.value==="")return;let se=ie[Number(j.value)];j.value="",se.tagName==="H3"&&(se.tabIndex=-1),se.focus({preventScroll:!0}),se.scrollIntoView({block:"start"})}),W.addEventListener("input",()=>{this.dirty||(this.dirty=!0,this.root.querySelector("#changes").textContent=this.af?"Ongestoorde veranderinge":"Unsaved changes",this.root.querySelector(".save-bar output").textContent="")})}}modal(u,h){let x=this.root.querySelector("dialog");x.innerHTML=bt(I(u),pe("close","Close","X","only"))+h+'<output role="alert"></output>',YA(x,this.af),x.setAttribute("aria-label",x.querySelector("h3").textContent),x.classList.remove("drawer"),x.open||x.showModal()}detail(u){let[h,x]=nA(this.origin,u);this.modal(this.data.categories[u.category],`${u.ack?`<p>Acknowledged \xB7 ${ce(u.ack)} SAST</p>`:""}<p>${u.severity} \xB7 ${u.source} \xB7 Unverified</p>${ui(u)}<p>Occurred ${u.approx_time?"\u2248 ":""}${ce(u.time)} SAST<br>Received ${ce(u.received)} SAST ${u.received-u.time>3600?"\xB7 delayed":""}</p><p>Approx. ${h.toFixed(1)} km ${x} ${this.area==="monitoring"?"from centre":this.nearby&&!this.location?.paused?"from phone":"from home"}<br>${u.lat.toFixed(2)}, ${u.lon.toFixed(2)}</p>${pe("show:"+u.id,"Show on map","MapPin")} ${this.data.admin&&u.source==="Local"?pe("remove_report:"+u.id,"Remove","Trash2"):""}`),this.root.querySelector("dialog").classList.add("drawer")}pin(u){this.point={lat:u.lat,lon:u.lng},this.modal("Selected map point",`<p>${u.lat.toFixed(2)}, ${u.lng.toFixed(2)}</p>${pe("here","Add report","Plus")} ${pe("watchhere","Add watch","ShieldCheck")}`)}report(u){this.modal("Add local report",`<form id="report">${me("category","Category",this.data.categories,"other")}${me("severity","Severity",eA(this.data.levels),"Moderate")}${sA("time","Occurred \xB7 SAST","datetime-local",ce(de()).replace(" ","T"))}${Ri(u)}<p>Unverified. Saving can trigger notifications.</p><button class="primary">Save report</button></form>`)}edit(u,h){let x=u?.id==="home";if(this.modal(u?"Edit watch":"New watch",`<form id="watch" data-id="${u?.id||""}">
  ${x?"Home \xB7 HA location":sA("name","Label \xB7 avoid private names or addresses","text",u?.name||"",'maxlength="32"')+me("kind","Type",eA(["Work","School","Custom"]),u?.kind||"Custom")+me("zone","Follow HA zone",{"":"Manual coordinates",...this.data.zones,...u?.zone?{[u.zone]:this.data.zones?.[u.zone]||u.zone}:{}},u?.zone||"")+Ri(u||h)}
  ${sA("radius","Radius \xB7 km","number",u?.radius||5,'min="1" max="100"')}
  <fieldset><legend>Categories</legend>${Object.entries(this.data.categories).map(([y,M])=>ue("categories",M,!u||u.categories.includes(y),y)).join("")}</fieldset>
  ${ue("alerts","Enable watch alerts",u?.alerts??!0)}
  ${me("severity","Minimum severity",eA(this.data.levels),u?.severity||"Low")}
  <div class="split">${sA("start","Quiet from","time",u?.start||"00:00")}${sA("end","Until \xB7 SAST","time",u?.end||"00:00")}</div>
  <p>Equal times disable quiet hours.</p><button class="primary">Save watch</button> ${u&&!x?pe("delete:"+u.id,"Remove","Trash2"):""}</form>`),u?.zone)for(let y of this.root.querySelectorAll("#watch [name=lat],#watch [name=lon]"))y.disabled=!0}async configureCentre(u=!1){let h=this.data.monitoring;this.modal(u?"1 of 3 \xB7 Monitoring area":"Monitoring area",`<form id="monitoring" data-guide="${u?1:0}">
      <p>Search offline for a town or suburb. Your choice is shared with authorised dashboard users.</p>
      <label>Find a town or suburb<input type="search" autocomplete="off" maxlength="100" id="findCentre" value="${I(h?.name||"")}"></label>
      <label>Place and province<select name="place" required><option value="">Loading\u2026</option></select></label>
      <small role="status"></small>
      ${sA("radius","Radius \xB7 km","number",h?.radius||5,'min="1" max="100" step="1"')}
      <button class="primary" disabled>${u?"Continue":"Save monitoring area"}</button>
      ${h&&!u?pe("clearCentre","Clear monitoring area","Trash2"):""}
    </form>`);let x=this.root.querySelector("#monitoring");try{let[y]=await FA();if(!x.isConnected)return;let M=new Map,D=x.querySelector("#findCentre"),_=x.elements.place;for(let[F,oe,W,j,ie]of y){if(ie)continue;let se=F+", "+oe,fe=se.toLowerCase(),Ce=W+","+j;M.has(fe)?M.get(fe)?.point!==Ce&&M.set(fe,null):M.set(fe,{name:F,label:se,point:Ce})}let O=[...M.values()].filter(Boolean),Y=(F=!1)=>{let oe=D.value.trim().toLowerCase(),W=oe.length<2?[]:O.filter(j=>j.label.toLowerCase().includes(oe)).sort((j,ie)=>Number(ie.label===h?.place&&F)-Number(j.label===h?.place&&F)||+(ie.name.toLowerCase()===oe)-+(j.name.toLowerCase()===oe)||j.label.localeCompare(ie.label));_.replaceChildren(new Option(this.af?"Kies \u2019n plek":"Choose a place",""),...W.slice(0,60).map(j=>new Option(j.label,j.label))),F&&h&&(_.value=h.place),x.querySelector("[role=status]").textContent=oe.length<2?this.af?"Tik minstens twee letters":"Type at least two letters":W.length>60?this.af?"Eerste 60 resultate \xB7 verfyn jou soektog":"First 60 matches \xB7 refine your search":W.length+(this.af?" plekke":" matching places"),x.querySelector(".primary").disabled=!_.value};D.addEventListener("input",()=>Y()),_.addEventListener("change",()=>x.querySelector(".primary").disabled=!_.value),Y(!0),D.focus(),D.select()}catch{x.querySelector("[role=status]").textContent=this.af?"Soektog nie beskikbaar nie":"Offline place search unavailable"}}save(u){let h=new FormData(u),x=Object.fromEntries(h);for(let y of["radius","gps_radius","lat","lon","summary_hour"])h.has(y)&&(x[y]=Number(x[y]));for(let y of u.querySelectorAll("input[type=checkbox]"))x[y.name]=y.checked;if(u.id==="monitoring"&&u.dataset.guide==="1")return l0(this,x);if(u.id==="guide")return f0(this,u);if(u.id==="settings"){x.policy=ki(u,x),x.news_options=Ta(u,this.data);for(let y of["newsBreakins","newsRobberies","newsGps","newsPace","newsScopeMode","publisher"])delete x[y]}u.id==="report"&&(x.time+=":00+02:00"),u.id==="watch"&&(x.categories=h.getAll("categories"),x.id=u.dataset.id),this.commit(u.id,x)}async search(u){let h=this.root.querySelector("#results"),x=u.toLowerCase().trim();if(h.innerHTML="",!(x.length<2))try{let[y]=await FA();if(this.root.querySelector("[name=search]")?.value!==u)return;this.results=y.filter(([M])=>M.toLowerCase().includes(x)).sort(([M],[D])=>Number(D.toLowerCase().startsWith(x))-Number(M.toLowerCase().startsWith(x))).slice(0,10),h.innerHTML=this.results.map(([M,D,,,_],O)=>pe("place:"+O,M+" \xB7 "+(_?"Province":D))).join("")||"No indexed place"}catch{h.textContent="Search unavailable"}}action(u){let[h,x]=u.split(":");if((this.nearby||this.area==="monitoring")&&["quick","quickSave","report","here","watchhere"].includes(h))return;let y=this.data?.areas[0],M=this.data?.reports.find(D=>D.id===x);switch(h){case"startGuide":return this.data.admin?this.configureCentre(!0):void 0;case"setupApply":return this.data.admin&&this.setupDraft?this.commit("setup",this.setupDraft):void 0;case"simulate":return this.data.admin?Ci(this):void 0;case"testDelivery":return this.data.admin?u0(this):void 0;case"configureCentre":return this.data.admin?this.configureCentre():void 0;case"clearCentre":return this.data.admin&&confirm(this.af?"Verwyder die moniteringsgebied?":"Clear the monitoring area? Your watches will stay unchanged.")?this.commit("monitoring",{clear:!0}):void 0;case"openCentre":this.switchArea("monitoring"),this.tab=0,this.mode="reports",this.limit=40;break;case"comparePlaces":this.comparing=!this.comparing,this.showDistrict?.(this.districtIndex);return;case"nearShortcut":this.switchArea(this.nearby?this.previousWatch||"home":"nearby"),this.limit=40,this.frame=24;break;case"resetFilters":this.cat=this.level=this.source="all",this.days=Object.hasOwn(Rt,this.config.days)?Number(this.config.days):7,this.limit=40,this.frame=24,this.keepFilters&&it(this);break;case"filters":this.fold=!this.fold,this.keepFilters&&it(this);break;case"refresh":return this.data.admin?(this.root.querySelector("output").textContent="Checking eligible feeds\u2026",this.commit("refresh",{})):void 0;case"radius":if(!this.nearby||![1,5,10,25,50].includes(+x))return;this.seriousOpen=void 0,this.nearRadius=+x,this.view=null,this.rememberPhone&&it(this);break;case"older":if(![7,30,90,365].includes(Number(x)))return;this.days=Number(x),this.frame=24,this.limit=40;break;case"toggleSerious":{let D=this.root.querySelector('[data-a="toggleSerious"]'),_=this.root.querySelector("#seriousTopics");this.seriousOpen=D.getAttribute("aria-expanded")!=="true",D.setAttribute("aria-expanded",String(this.seriousOpen)),_.classList.toggle("folded",!this.seriousOpen);return}case"seriousMap":case"robberyMap":case"bulletinMap":if(h==="seriousMap"&&!Object.hasOwn($A,x))return;this.newsScope=h==="seriousMap"?x:h==="robberyMap"?"robberies":"breakins",this.mode="news",this.tab=1,this.view=null,this.frame=24;break;case"newsMap":case"datedMap":this.tab=1,this.newsScope="all",this.mode=h==="newsMap"?"news":"dates",this.view=null,this.frame=24;break;case"historyHere":this.expanded=!0,this.view=null,this.tab=1,this.mode="district",this.series="21",lr(this);break;case"expand":this.expanded=!this.expanded,!this.expanded&&this.nearby&&this.switchArea("home");break;case"quick":{let D=this.active||y;return D.paused?this.modal("Zone unavailable \xB7 watch paused",""):this.modal("Quick report",`<p>${I(D.name)} \xB7 Moderate \xB7 SAST</p><p>Tap a category to immediately save an unverified report at the rounded watch centre. Alerts may be sent.</p><div class="split">${Object.entries(this.data.categories).map(([_,O])=>pe("quickSave:"+_,O)).join("")}</div>`)}case"quickSave":{let D=this.active||y;return this.commit("report",{lat:+D.lat.toFixed(2),lon:+D.lon.toFixed(2),time:de()-1,severity:"Moderate",category:x})}case"play":{let D=this.root.querySelector("[data-a=play]"),_=()=>{D.textContent=this.playing?"Pause":"Play",D.title=D.ariaLabel=D.textContent,YA(D,this.af)};if(this.playing){this.stopPlayback(),_();return}this.frame===24&&(this.frame=0),this.playing=!0,_(),this.updateTime(),this.playTimer=setInterval(()=>{this.frame++,this.updateTime(),this.frame===24&&(this.stopPlayback(),_())},850);return}case"retry":return this.refresh();case"tab":this.tab=Number(x),[4,5].includes(this.tab)&&this.nearby&&this.switchArea("home"),this.frame=24,this.tab===1&&this.mode==="district"&&lr(this),this.dirty=!1,this.full=!1;break;case"more":this.limit+=40;break;case"full":this.full=!this.full,this.full?this.requestFullscreen?.().catch(()=>{}):document.fullscreenElement===this&&document.exitFullscreen?.();break;case"close":return this.root.querySelector("dialog").close();case"report":return this.report(this.active||y);case"here":return this.report(this.point);case"add":return this.edit(null,y);case"watchhere":return this.edit(null,this.point);case"edit":return this.edit(this.data.areas.find(D=>D.id===x));case"detail":return this.detail(M);case"delete":case"remove_report":return this.modal("Confirm removal",pe("confirm:"+x+":"+h,"Remove permanently","Trash2"));case"confirm":return this.commit(u.split(":")[2],{id:x});case"focus":this.switchArea(x),this.mode="reports",this.view=null,this.tab=1;break;case"locate":this.view=null;break;case"liveMore":this.limit+=40;break;case"show":this.mode="reports",this.expanded=!0,this.frame=24,(!this.nearby||!this.rows.includes(M))&&(this.switchArea("all"),this.cat=this.level=this.source="all",this.days=365),this.view={center:[M.lat,M.lon],zoom:14},this.tab=1,this.layers.markers=!0;break;case"place":{let[,,D,_,O]=this.results[x];this.switchArea("all"),this.view={center:[D,_],zoom:O?7:13};break}}this.render()}},Ao=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),Bi(this),this.shadowRoot.addEventListener("change",u=>{let{name:h,value:x,checked:y}=u.target;this.config={...this.config,[h]:u.target.type==="checkbox"?y:h==="days"?Number(x):x},h==="theme"&&this.setConfig(this.config),this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:this.config},bubbles:!0,composed:!0}))})}setConfig(u){this.config={...st.getStubConfig(),...u},this.shadowRoot.innerHTML=`<style>${Ya}${Za}${Wa}</style><ha-card class="auto"><main>${me("theme","Colour theme",Ja,this.config.theme)}${Xa(this.config,!0)}${me("start","Opening tab",eA($t),this.config.start)}${me("days","Report period",Rt,this.config.days)}${ue("home","Show home marker",this.config.home)}${ue("one_tap","One tap to report suspicious activity at the watch centre (sends alerts)",this.config.one_tap)}${ue("compact","Compact overview",this.config.compact)}
 ${Mi(this.config)}${me("layout","Layout",{map:"Map first",list:"Recent incidents first",stack:"Single column"},this.config.layout||"map")}
 ${ue("dense","Compact mobile spacing",this.config.dense)}
 ${ue("hide_health","Hide feed health",this.config.hide_health)}
 ${ue("hide_activity","Hide activity chart",this.config.hide_activity)}
 ${ue("hide_map","Hide overview map",this.config.hide_map)}
 ${ue("hide_news","Hide regional news",this.config.hide_news)}${me("language","Language",{auto:"Home Assistant",en:"English",af:"Afrikaans"},this.config.language||"auto")}</main></ha-card>`,YA(this.shadowRoot,this.config.language==="af")}},to=class extends st{static getStubConfig(){return{...st.getStubConfig(),compact:!0}}setConfig(u){super.setConfig({compact:!0,...u})}getCardSize(){return 4}};if(!customElements.get("crime-watch-za")){customElements.define("crime-watch-za-compact",to),(window.customCards??=[]).push({type:"crime-watch-za-compact",name:"Crime Watch ZA \xB7 Compact",description:"Neighbourhood activity and latest reports",preview:!0}),customElements.define("crime-watch-za-editor",Ao),customElements.define("crime-watch-za",st);for(let[p,u]of Object.entries({gps:"GPS status",coverage:"Local coverage",alerts:"Alert history"})){let h="crime-watch-za-"+p;customElements.define(h,class extends st{get smallKind(){return p}getCardSize(){return 2}setConfig(x){super.setConfig({...x,compact:!0,start:"Overview"})}}),window.customCards.push({type:h,name:"Crime Watch ZA \xB7 "+u,description:u+" for the saved monitor",preview:!0})}(window.customCards??=[]).push({type:"crime-watch-za",name:"Crime Watch ZA",description:"South African neighbourhood reports and watch areas",preview:!0})}})();
/*! Bundled license information:

lucide/dist/esm/defaultAttributes.js:
lucide/dist/esm/icons/activity.js:
lucide/dist/esm/icons/arrow-up-right.js:
lucide/dist/esm/icons/bell.js:
lucide/dist/esm/icons/biceps-flexed.js:
lucide/dist/esm/icons/calendar-days.js:
lucide/dist/esm/icons/car-front.js:
lucide/dist/esm/icons/car.js:
lucide/dist/esm/icons/chart-no-axes-combined.js:
lucide/dist/esm/icons/check.js:
lucide/dist/esm/icons/chevron-down.js:
lucide/dist/esm/icons/chevron-right.js:
lucide/dist/esm/icons/circle-alert.js:
lucide/dist/esm/icons/clipboard-list.js:
lucide/dist/esm/icons/clock.js:
lucide/dist/esm/icons/credit-card.js:
lucide/dist/esm/icons/crosshair.js:
lucide/dist/esm/icons/expand.js:
lucide/dist/esm/icons/eye.js:
lucide/dist/esm/icons/hammer.js:
lucide/dist/esm/icons/house.js:
lucide/dist/esm/icons/key-round.js:
lucide/dist/esm/icons/layers.js:
lucide/dist/esm/icons/layout-dashboard.js:
lucide/dist/esm/icons/locate-fixed.js:
lucide/dist/esm/icons/map-pin.js:
lucide/dist/esm/icons/map.js:
lucide/dist/esm/icons/megaphone.js:
lucide/dist/esm/icons/navigation.js:
lucide/dist/esm/icons/plus.js:
lucide/dist/esm/icons/radar.js:
lucide/dist/esm/icons/radio-tower.js:
lucide/dist/esm/icons/radio.js:
lucide/dist/esm/icons/refresh-cw.js:
lucide/dist/esm/icons/rotate-ccw.js:
lucide/dist/esm/icons/search.js:
lucide/dist/esm/icons/settings.js:
lucide/dist/esm/icons/shield-alert.js:
lucide/dist/esm/icons/shield-check.js:
lucide/dist/esm/icons/shrink.js:
lucide/dist/esm/icons/siren.js:
lucide/dist/esm/icons/sliders-horizontal.js:
lucide/dist/esm/icons/target.js:
lucide/dist/esm/icons/trash-2.js:
lucide/dist/esm/icons/triangle-alert.js:
lucide/dist/esm/icons/x.js:
lucide/dist/esm/lucide.js:
  (**
   * @license lucide v0.468.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)
*/
})();
