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
(()=>{var xe=(function(b){b=b||{};var p=typeof b<"u"?b:{},C={},B;for(B in p)p.hasOwnProperty(B)&&(C[B]=p[B]);var T=[],U="";function Y(_){return p.locateFile?p.locateFile(_,U):U+_}var J;typeof document<"u"&&document.currentScript&&(U=document.currentScript.src),U.indexOf("blob:")!==0?U=U.substr(0,U.lastIndexOf("/")+1):U="",J=function(G,W,F){var A=new XMLHttpRequest;A.open("GET",G,!0),A.responseType="arraybuffer",A.onload=function(){if(A.status==200||A.status==0&&A.response){W(A.response);return}var kA=J0(G);if(kA){W(kA.buffer);return}F()},A.onerror=F,A.send(null)};var eA=p.print||console.log.bind(console),AA=p.printErr||console.warn.bind(console);for(B in C)C.hasOwnProperty(B)&&(p[B]=C[B]);C=null,p.arguments&&(T=p.arguments);var dA=0,uA=function(_){dA=_},mA=function(){return dA},PA=8;function iA(_,G,W,F){switch(W=W||"i8",W.charAt(W.length-1)==="*"&&(W="i32"),W){case"i1":Be[_>>0]=G;break;case"i8":Be[_>>0]=G;break;case"i16":q0[_>>1]=G;break;case"i32":De[_>>2]=G;break;case"i64":K0=[G>>>0,(Ve=G,+Co(Ve)>=1?Ve>0?(Do(+Bo(Ve/4294967296),4294967295)|0)>>>0:~~+So((Ve-+(~~Ve>>>0))/4294967296)>>>0:0)],De[_>>2]=K0[0],De[_+4>>2]=K0[1];break;case"float":$0[_>>2]=G;break;case"double":W0[_>>3]=G;break;default:Re("invalid type for setValue: "+W)}}function lA(_,G,W){switch(G=G||"i8",G.charAt(G.length-1)==="*"&&(G="i32"),G){case"i1":return Be[_>>0];case"i8":return Be[_>>0];case"i16":return q0[_>>1];case"i32":return De[_>>2];case"i64":return De[_>>2];case"float":return $0[_>>2];case"double":return W0[_>>3];default:Re("invalid type for getValue: "+G)}return null}var hA=!1;function _A(_,G){_||Re("Assertion failed: "+G)}function wA(_){var G=p["_"+_];return _A(G,"Cannot call unknown function "+_+", make sure it is exported"),G}function XA(_,G,W,F,A){var DA={string:function(pA){var CA=0;if(pA!=null&&pA!==0){var w0=(pA.length<<2)+1;CA=_t(w0),a0(pA,CA,w0)}return CA},array:function(pA){var CA=_t(pA.length);return V0(pA,CA),CA}};function kA(pA){return G==="string"?Se(pA):G==="boolean"?!!pA:pA}var v=wA(_),MA=[],te=0;if(F)for(var qA=0;qA<F.length;qA++){var zA=DA[W[qA]];zA?(te===0&&(te=jo()),MA[qA]=zA(F[qA])):MA[qA]=F[qA]}var RA=v.apply(null,MA);return RA=kA(RA),te!==0&&No(te),RA}function pe(_,G,W,F){W=W||[];var A=W.every(function(kA){return kA==="number"}),DA=G!=="string";return DA&&A&&!F?wA(_):function(){return XA(_,G,W,arguments,F)}}var t0=typeof TextDecoder<"u"?new TextDecoder("utf8"):void 0;function Fe(_,G,W){for(var F=G+W,A=G;_[A]&&!(A>=F);)++A;if(A-G>16&&_.subarray&&t0)return t0.decode(_.subarray(G,A));for(var DA="";G<A;){var kA=_[G++];if(!(kA&128)){DA+=String.fromCharCode(kA);continue}var v=_[G++]&63;if((kA&224)==192){DA+=String.fromCharCode((kA&31)<<6|v);continue}var MA=_[G++]&63;if((kA&240)==224?kA=(kA&15)<<12|v<<6|MA:kA=(kA&7)<<18|v<<12|MA<<6|_[G++]&63,kA<65536)DA+=String.fromCharCode(kA);else{var te=kA-65536;DA+=String.fromCharCode(55296|te>>10,56320|te&1023)}}return DA}function Se(_,G){return _?Fe(je,_,G):""}function j0(_,G,W,F){if(!(F>0))return 0;for(var A=W,DA=W+F-1,kA=0;kA<_.length;++kA){var v=_.charCodeAt(kA);if(v>=55296&&v<=57343){var MA=_.charCodeAt(++kA);v=65536+((v&1023)<<10)|MA&1023}if(v<=127){if(W>=DA)break;G[W++]=v}else if(v<=2047){if(W+1>=DA)break;G[W++]=192|v>>6,G[W++]=128|v&63}else if(v<=65535){if(W+2>=DA)break;G[W++]=224|v>>12,G[W++]=128|v>>6&63,G[W++]=128|v&63}else{if(W+3>=DA)break;G[W++]=240|v>>18,G[W++]=128|v>>12&63,G[W++]=128|v>>6&63,G[W++]=128|v&63}}return G[W]=0,W-A}function a0(_,G,W){return j0(_,je,G,W)}var g0=typeof TextDecoder<"u"?new TextDecoder("utf-16le"):void 0;function V0(_,G){Be.set(_,G)}function Ne(_,G){return _%G>0&&(_+=G-_%G),_}var we,Be,je,q0,po,De,mo,$0,W0;function kt(_){we=_,p.HEAP8=Be=new Int8Array(_),p.HEAP16=q0=new Int16Array(_),p.HEAP32=De=new Int32Array(_),p.HEAPU8=je=new Uint8Array(_),p.HEAPU16=po=new Uint16Array(_),p.HEAPU32=mo=new Uint32Array(_),p.HEAPF32=$0=new Float32Array(_),p.HEAPF64=W0=new Float64Array(_)}var ho=5271296,bt=28384,yt=p.TOTAL_MEMORY||33554432;p.buffer?we=p.buffer:we=new ArrayBuffer(yt),yt=we.byteLength,kt(we),De[bt>>2]=ho;function x0(_){for(;_.length>0;){var G=_.shift();if(typeof G=="function"){G();continue}var W=G.func;typeof W=="number"?G.arg===void 0?p.dynCall_v(W):p.dynCall_vi(W,G.arg):W(G.arg===void 0?null:G.arg)}}var Ct=[],co=[],go=[],St=[];function xo(){if(p.preRun)for(typeof p.preRun=="function"&&(p.preRun=[p.preRun]);p.preRun.length;)bo(p.preRun.shift());x0(Ct)}function vo(){x0(co)}function wo(){x0(go)}function ko(){if(p.postRun)for(typeof p.postRun=="function"&&(p.postRun=[p.postRun]);p.postRun.length;)yo(p.postRun.shift());x0(St)}function bo(_){Ct.unshift(_)}function yo(_){St.unshift(_)}var Co=Math.abs,So=Math.ceil,Bo=Math.floor,Do=Math.min,Oe=0,Y0=null,o0=null;function Mo(_){Oe++,p.monitorRunDependencies&&p.monitorRunDependencies(Oe)}function Eo(_){if(Oe--,p.monitorRunDependencies&&p.monitorRunDependencies(Oe),Oe==0&&(Y0!==null&&(clearInterval(Y0),Y0=null),o0)){var G=o0;o0=null,G()}}p.preloadedImages={},p.preloadedAudios={};var ke=null,Z0="data:application/octet-stream;base64,";function Bt(_){return String.prototype.startsWith?_.startsWith(Z0):_.indexOf(Z0)===0}var Ve,K0;ke="data:application/octet-stream;base64,AAAAAAAAAAAAAAAAAQAAAAIAAAADAAAABAAAAAUAAAAGAAAAAQAAAAQAAAADAAAABgAAAAUAAAACAAAAAAAAAAIAAAADAAAAAQAAAAQAAAAGAAAAAAAAAAUAAAADAAAABgAAAAQAAAAFAAAAAAAAAAEAAAACAAAABAAAAAUAAAAGAAAAAAAAAAIAAAADAAAAAQAAAAUAAAACAAAAAAAAAAEAAAADAAAABgAAAAQAAAAGAAAAAAAAAAUAAAACAAAAAQAAAAQAAAADAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAEAAAAAAAAABQAAAAAAAAAAAAAAAAAAAAIAAAADAAAAAAAAAAAAAAACAAAAAAAAAAEAAAADAAAAAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAABAAAAAYAAAAAAAAABQAAAAAAAAAAAAAABAAAAAUAAAAAAAAAAAAAAAAAAAACAAAAAAAAAAYAAAAAAAAABgAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAgAAAAMAAAAEAAAABQAAAAYAAAABAAAAAgAAAAMAAAAEAAAABQAAAAYAAAAAAAAAAgAAAAMAAAAEAAAABQAAAAYAAAAAAAAAAQAAAAMAAAAEAAAABQAAAAYAAAAAAAAAAQAAAAIAAAAEAAAABQAAAAYAAAAAAAAAAQAAAAIAAAADAAAABQAAAAYAAAAAAAAAAQAAAAIAAAADAAAABAAAAAYAAAAAAAAAAQAAAAIAAAADAAAABAAAAAUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAwAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAgAAAAIAAAAAAAAAAAAAAAYAAAAAAAAAAwAAAAIAAAADAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAFAAAABAAAAAAAAAABAAAAAAAAAAAAAAAFAAAABQAAAAAAAAAAAAAAAAAAAAYAAAAAAAAABAAAAAAAAAAGAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAAFAAAAAgAAAAQAAAADAAAACAAAAAEAAAAHAAAABgAAAAkAAAAAAAAAAwAAAAIAAAACAAAABgAAAAoAAAALAAAAAAAAAAEAAAAFAAAAAwAAAA0AAAABAAAABwAAAAQAAAAMAAAAAAAAAAQAAAB/AAAADwAAAAgAAAADAAAAAAAAAAwAAAAFAAAAAgAAABIAAAAKAAAACAAAAAAAAAAQAAAABgAAAA4AAAALAAAAEQAAAAEAAAAJAAAAAgAAAAcAAAAVAAAACQAAABMAAAADAAAADQAAAAEAAAAIAAAABQAAABYAAAAQAAAABAAAAAAAAAAPAAAACQAAABMAAAAOAAAAFAAAAAEAAAAHAAAABgAAAAoAAAALAAAAGAAAABcAAAAFAAAAAgAAABIAAAALAAAAEQAAABcAAAAZAAAAAgAAAAYAAAAKAAAADAAAABwAAAANAAAAGgAAAAQAAAAPAAAAAwAAAA0AAAAaAAAAFQAAAB0AAAADAAAADAAAAAcAAAAOAAAAfwAAABEAAAAbAAAACQAAABQAAAAGAAAADwAAABYAAAAcAAAAHwAAAAQAAAAIAAAADAAAABAAAAASAAAAIQAAAB4AAAAIAAAABQAAABYAAAARAAAACwAAAA4AAAAGAAAAIwAAABkAAAAbAAAAEgAAABgAAAAeAAAAIAAAAAUAAAAKAAAAEAAAABMAAAAiAAAAFAAAACQAAAAHAAAAFQAAAAkAAAAUAAAADgAAABMAAAAJAAAAKAAAABsAAAAkAAAAFQAAACYAAAATAAAAIgAAAA0AAAAdAAAABwAAABYAAAAQAAAAKQAAACEAAAAPAAAACAAAAB8AAAAXAAAAGAAAAAsAAAAKAAAAJwAAACUAAAAZAAAAGAAAAH8AAAAgAAAAJQAAAAoAAAAXAAAAEgAAABkAAAAXAAAAEQAAAAsAAAAtAAAAJwAAACMAAAAaAAAAKgAAAB0AAAArAAAADAAAABwAAAANAAAAGwAAACgAAAAjAAAALgAAAA4AAAAUAAAAEQAAABwAAAAfAAAAKgAAACwAAAAMAAAADwAAABoAAAAdAAAAKwAAACYAAAAvAAAADQAAABoAAAAVAAAAHgAAACAAAAAwAAAAMgAAABAAAAASAAAAIQAAAB8AAAApAAAALAAAADUAAAAPAAAAFgAAABwAAAAgAAAAHgAAABgAAAASAAAANAAAADIAAAAlAAAAIQAAAB4AAAAxAAAAMAAAABYAAAAQAAAAKQAAACIAAAATAAAAJgAAABUAAAA2AAAAJAAAADMAAAAjAAAALgAAAC0AAAA4AAAAEQAAABsAAAAZAAAAJAAAABQAAAAiAAAAEwAAADcAAAAoAAAANgAAACUAAAAnAAAANAAAADkAAAAYAAAAFwAAACAAAAAmAAAAfwAAACIAAAAzAAAAHQAAAC8AAAAVAAAAJwAAACUAAAAZAAAAFwAAADsAAAA5AAAALQAAACgAAAAbAAAAJAAAABQAAAA8AAAALgAAADcAAAApAAAAMQAAADUAAAA9AAAAFgAAACEAAAAfAAAAKgAAADoAAAArAAAAPgAAABwAAAAsAAAAGgAAACsAAAA+AAAALwAAAEAAAAAaAAAAKgAAAB0AAAAsAAAANQAAADoAAABBAAAAHAAAAB8AAAAqAAAALQAAACcAAAAjAAAAGQAAAD8AAAA7AAAAOAAAAC4AAAA8AAAAOAAAAEQAAAAbAAAAKAAAACMAAAAvAAAAJgAAACsAAAAdAAAARQAAADMAAABAAAAAMAAAADEAAAAeAAAAIQAAAEMAAABCAAAAMgAAADEAAAB/AAAAPQAAAEIAAAAhAAAAMAAAACkAAAAyAAAAMAAAACAAAAAeAAAARgAAAEMAAAA0AAAAMwAAAEUAAAA2AAAARwAAACYAAAAvAAAAIgAAADQAAAA5AAAARgAAAEoAAAAgAAAAJQAAADIAAAA1AAAAPQAAAEEAAABLAAAAHwAAACkAAAAsAAAANgAAAEcAAAA3AAAASQAAACIAAAAzAAAAJAAAADcAAAAoAAAANgAAACQAAABIAAAAPAAAAEkAAAA4AAAARAAAAD8AAABNAAAAIwAAAC4AAAAtAAAAOQAAADsAAABKAAAATgAAACUAAAAnAAAANAAAADoAAAB/AAAAPgAAAEwAAAAsAAAAQQAAACoAAAA7AAAAPwAAAE4AAABPAAAAJwAAAC0AAAA5AAAAPAAAAEgAAABEAAAAUAAAACgAAAA3AAAALgAAAD0AAAA1AAAAMQAAACkAAABRAAAASwAAAEIAAAA+AAAAKwAAADoAAAAqAAAAUgAAAEAAAABMAAAAPwAAAH8AAAA4AAAALQAAAE8AAAA7AAAATQAAAEAAAAAvAAAAPgAAACsAAABUAAAARQAAAFIAAABBAAAAOgAAADUAAAAsAAAAVgAAAEwAAABLAAAAQgAAAEMAAABRAAAAVQAAADEAAAAwAAAAPQAAAEMAAABCAAAAMgAAADAAAABXAAAAVQAAAEYAAABEAAAAOAAAADwAAAAuAAAAWgAAAE0AAABQAAAARQAAADMAAABAAAAALwAAAFkAAABHAAAAVAAAAEYAAABDAAAANAAAADIAAABTAAAAVwAAAEoAAABHAAAAWQAAAEkAAABbAAAAMwAAAEUAAAA2AAAASAAAAH8AAABJAAAANwAAAFAAAAA8AAAAWAAAAEkAAABbAAAASAAAAFgAAAA2AAAARwAAADcAAABKAAAATgAAAFMAAABcAAAANAAAADkAAABGAAAASwAAAEEAAAA9AAAANQAAAF4AAABWAAAAUQAAAEwAAABWAAAAUgAAAGAAAAA6AAAAQQAAAD4AAABNAAAAPwAAAEQAAAA4AAAAXQAAAE8AAABaAAAATgAAAEoAAAA7AAAAOQAAAF8AAABcAAAATwAAAE8AAABOAAAAPwAAADsAAABdAAAAXwAAAE0AAABQAAAARAAAAEgAAAA8AAAAYwAAAFoAAABYAAAAUQAAAFUAAABeAAAAZQAAAD0AAABCAAAASwAAAFIAAABgAAAAVAAAAGIAAAA+AAAATAAAAEAAAABTAAAAfwAAAEoAAABGAAAAZAAAAFcAAABcAAAAVAAAAEUAAABSAAAAQAAAAGEAAABZAAAAYgAAAFUAAABXAAAAZQAAAGYAAABCAAAAQwAAAFEAAABWAAAATAAAAEsAAABBAAAAaAAAAGAAAABeAAAAVwAAAFMAAABmAAAAZAAAAEMAAABGAAAAVQAAAFgAAABIAAAAWwAAAEkAAABjAAAAUAAAAGkAAABZAAAAYQAAAFsAAABnAAAARQAAAFQAAABHAAAAWgAAAE0AAABQAAAARAAAAGoAAABdAAAAYwAAAFsAAABJAAAAWQAAAEcAAABpAAAAWAAAAGcAAABcAAAAUwAAAE4AAABKAAAAbAAAAGQAAABfAAAAXQAAAE8AAABaAAAATQAAAG0AAABfAAAAagAAAF4AAABWAAAAUQAAAEsAAABrAAAAaAAAAGUAAABfAAAAXAAAAE8AAABOAAAAbQAAAGwAAABdAAAAYAAAAGgAAABiAAAAbgAAAEwAAABWAAAAUgAAAGEAAAB/AAAAYgAAAFQAAABnAAAAWQAAAG8AAABiAAAAbgAAAGEAAABvAAAAUgAAAGAAAABUAAAAYwAAAFAAAABpAAAAWAAAAGoAAABaAAAAcQAAAGQAAABmAAAAUwAAAFcAAABsAAAAcgAAAFwAAABlAAAAZgAAAGsAAABwAAAAUQAAAFUAAABeAAAAZgAAAGUAAABXAAAAVQAAAHIAAABwAAAAZAAAAGcAAABbAAAAYQAAAFkAAAB0AAAAaQAAAG8AAABoAAAAawAAAG4AAABzAAAAVgAAAF4AAABgAAAAaQAAAFgAAABnAAAAWwAAAHEAAABjAAAAdAAAAGoAAABdAAAAYwAAAFoAAAB1AAAAbQAAAHEAAABrAAAAfwAAAGUAAABeAAAAcwAAAGgAAABwAAAAbAAAAGQAAABfAAAAXAAAAHYAAAByAAAAbQAAAG0AAABsAAAAXQAAAF8AAAB1AAAAdgAAAGoAAABuAAAAYgAAAGgAAABgAAAAdwAAAG8AAABzAAAAbwAAAGEAAABuAAAAYgAAAHQAAABnAAAAdwAAAHAAAABrAAAAZgAAAGUAAAB4AAAAcwAAAHIAAABxAAAAYwAAAHQAAABpAAAAdQAAAGoAAAB5AAAAcgAAAHAAAABkAAAAZgAAAHYAAAB4AAAAbAAAAHMAAABuAAAAawAAAGgAAAB4AAAAdwAAAHAAAAB0AAAAZwAAAHcAAABvAAAAcQAAAGkAAAB5AAAAdQAAAH8AAABtAAAAdgAAAHEAAAB5AAAAagAAAHYAAAB4AAAAbAAAAHIAAAB1AAAAeQAAAG0AAAB3AAAAbwAAAHMAAABuAAAAeQAAAHQAAAB4AAAAeAAAAHMAAAByAAAAcAAAAHkAAAB3AAAAdgAAAHkAAAB0AAAAeAAAAHcAAAB1AAAAcQAAAHYAAAAAAAAAAAAAAAAAAAAFAAAAAAAAAAAAAAABAAAABQAAAAEAAAAAAAAAAAAAAAEAAAAAAAAAAQAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFAAAAAAAAAAAAAAAFAAAAAAAAAAAAAAACAAAABQAAAAEAAAAAAAAA/////wEAAAAAAAAAAwAAAAQAAAACAAAAAAAAAAAAAAABAAAAAAAAAAEAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAMAAAAFAAAABQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUAAAAAAAAAAAAAAAUAAAAAAAAAAAAAAAAAAAAFAAAAAQAAAAAAAAAAAAAAAQAAAAMAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAEAAAADAAAAAAAAAAAAAAABAAAAAAAAAAMAAAADAAAAAwAAAAAAAAAAAAAAAAAAAAAAAAAFAAAAAAAAAAAAAAADAAAABQAAAAEAAAAAAAAAAAAAAAEAAAAAAAAAAQAAAAAAAAABAAAAAAAAAP////8DAAAAAAAAAAUAAAACAAAAAAAAAAAAAAAFAAAAAAAAAAAAAAAEAAAABQAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUAAAAAAAAAAAAAAAMAAAADAAAAAwAAAAMAAAAAAAAAAwAAAAAAAAAAAAAAAAAAAAMAAAAFAAAABQAAAAAAAAAAAAAAAwAAAAMAAAADAAAAAAAAAAAAAAAAAAAAAAAAAAMAAAADAAAAAwAAAAAAAAADAAAAAAAAAAAAAAAAAAAAAAAAAAMAAAAFAAAABQAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAQAAAAAAAAABAAAAAAAAAAMAAAADAAAAAwAAAAAAAAADAAAAAAAAAAAAAAD/////AwAAAAAAAAAFAAAAAgAAAAAAAAAAAAAAAAAAAAAAAAADAAAAAAAAAAAAAAADAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFAAAAAAAAAAAAAAADAAAAAAAAAAAAAAAAAAAAAwAAAAMAAAAAAAAAAAAAAAEAAAAAAAAAAQAAAAAAAAABAAAAAAAAAAAAAAABAAAAAwAAAAAAAAAAAAAAAQAAAAAAAAADAAAAAwAAAAMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUAAAAAAAAAAAAAAAMAAAADAAAAAwAAAAMAAAAAAAAAAwAAAAAAAAAAAAAAAQAAAAMAAAAAAAAAAAAAAAEAAAAAAAAAAwAAAAMAAAADAAAAAwAAAAAAAAADAAAAAAAAAAAAAAADAAAAAAAAAAMAAAAAAAAAAwAAAAAAAAAAAAAAAAAAAAMAAAAAAAAAAAAAAAMAAAAAAAAAAwAAAAAAAAAAAAAAAAAAAAMAAAADAAAAAAAAAP////8DAAAAAAAAAAUAAAACAAAAAAAAAAAAAAADAAAAAAAAAAAAAAADAAAAAwAAAAAAAAAAAAAAAwAAAAAAAAAAAAAAAwAAAAMAAAAAAAAAAAAAAAAAAAAAAAAAAwAAAAUAAAAFAAAAAAAAAAAAAAAAAAAAAAAAAAMAAAAFAAAABQAAAAAAAAAAAAAAAwAAAAMAAAADAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAwAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAwAAAAAAAAAAAAAAAwAAAAMAAAAAAAAAAAAAAAAAAAADAAAAAAAAAAMAAAAAAAAAAAAAAAMAAAADAAAAAwAAAAAAAAADAAAAAAAAAAAAAAADAAAAAwAAAAMAAAAAAAAAAwAAAAAAAAAAAAAA/////wMAAAAAAAAABQAAAAIAAAAAAAAAAAAAAAAAAAAAAAAAAwAAAAAAAAAAAAAAAwAAAAAAAAADAAAAAAAAAAAAAAAAAAAAAwAAAAMAAAAAAAAAAAAAAAMAAAAAAAAAAwAAAAAAAAADAAAAAAAAAAMAAAADAAAAAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwAAAAAAAAADAAAAAAAAAAMAAAAAAAAAAAAAAAMAAAAAAAAAAAAAAAMAAAADAAAAAAAAAAMAAAADAAAAAwAAAAAAAAAAAAAAAwAAAAAAAAAAAAAAAAAAAAMAAAAAAAAAAwAAAAAAAAAAAAAA/////wMAAAAAAAAABQAAAAIAAAAAAAAAAAAAAAMAAAADAAAAAwAAAAMAAAADAAAAAAAAAAAAAAADAAAAAwAAAAMAAAADAAAAAwAAAAAAAAAAAAAAAwAAAAMAAAADAAAAAwAAAAAAAAADAAAAAAAAAAMAAAADAAAAAwAAAAMAAAAAAAAAAwAAAAAAAAD/////AwAAAAAAAAAFAAAAAgAAAAAAAAAAAAAAAAAAAAAAAAADAAAAAAAAAAAAAAADAAAAAAAAAAMAAAADAAAAAwAAAAAAAAADAAAAAAAAAAAAAAADAAAAAAAAAAAAAAAAAAAAAwAAAAMAAAAAAAAAAwAAAAAAAAAAAAAAAwAAAAMAAAAAAAAAAAAAAAMAAAADAAAAAwAAAAAAAAAAAAAAAAAAAAAAAAADAAAAAAAAAAAAAAADAAAAAwAAAAAAAAAAAAAAAAAAAAMAAAAAAAAAAAAAAAMAAAADAAAAAAAAAAAAAAAAAAAAAwAAAAAAAAADAAAAAAAAAAAAAAD/////AwAAAAAAAAAFAAAAAgAAAAAAAAAAAAAAAwAAAAMAAAADAAAAAAAAAAAAAAADAAAAAAAAAAMAAAADAAAAAwAAAAAAAAAAAAAAAwAAAAAAAAAAAAAAAAAAAAMAAAAAAAAAAAAAAAMAAAAAAAAAAwAAAAAAAAAAAAAAAAAAAAMAAAADAAAAAAAAAAAAAAAAAAAAAwAAAAAAAAAFAAAAAAAAAAAAAAADAAAAAwAAAAMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAADAAAAAQAAAAAAAAABAAAAAAAAAAAAAAABAAAAAwAAAAEAAAAAAAAAAQAAAAAAAAAAAAAAAwAAAAAAAAADAAAAAAAAAAMAAAAAAAAAAAAAAAMAAAAAAAAAAwAAAAAAAAADAAAAAAAAAP////8DAAAAAAAAAAUAAAACAAAAAAAAAAAAAAAAAAAAAwAAAAAAAAAAAAAAAwAAAAMAAAAAAAAAAAAAAAAAAAADAAAAAAAAAAMAAAAAAAAAAAAAAAMAAAAAAAAAAAAAAAMAAAADAAAAAAAAAAAAAAADAAAAAwAAAAMAAAADAAAAAwAAAAAAAAAAAAAAAAAAAAAAAAADAAAAAAAAAAUAAAAAAAAAAAAAAAMAAAADAAAAAwAAAAMAAAADAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAwAAAAMAAAADAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwAAAAAAAAAFAAAAAAAAAAAAAAAFAAAAAAAAAAAAAAAFAAAABQAAAAAAAAAAAAAAAAAAAAMAAAAAAAAAAAAAAAMAAAADAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAMAAAAAAAAAAwAAAAAAAAAAAAAA/////wMAAAAAAAAABQAAAAIAAAAAAAAAAAAAAAMAAAADAAAAAwAAAAAAAAAAAAAAAwAAAAAAAAAFAAAAAAAAAAAAAAAFAAAABQAAAAAAAAAAAAAAAAAAAAEAAAADAAAAAQAAAAAAAAABAAAAAAAAAAMAAAADAAAAAwAAAAAAAAAAAAAAAwAAAAAAAAADAAAAAwAAAAMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAADAAAAAQAAAAAAAAABAAAAAAAAAAMAAAADAAAAAwAAAAMAAAADAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAEAAAAAAAAAAwAAAAUAAAABAAAAAAAAAP////8DAAAAAAAAAAUAAAACAAAAAAAAAAAAAAAFAAAAAAAAAAAAAAAFAAAABQAAAAAAAAAAAAAAAAAAAAEAAAAAAAAABAAAAAUAAAABAAAAAAAAAAMAAAADAAAAAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMAAAAAAAAABQAAAAAAAAAAAAAAAAAAAAAAAAADAAAAAAAAAAUAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAIAAAAFAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAEAAAADAAAAAQAAAAAAAAABAAAAAAAAAAUAAAAAAAAAAAAAAAUAAAAFAAAAAAAAAAAAAAD/////AQAAAAAAAAADAAAABAAAAAIAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAUAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAAAAAAFAAAAAAAAAAAAAAAFAAAABQAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAQAAAAUAAAABAAAAAAAAAAAAAAABAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgAAAAEAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIAAAAAAAAAAAAAAAEAAAD//////////wEAAAABAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAQAAAAEAAAAAAAAAAAAAAAAAAAADAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwAAAAEAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAsAAAACAAAAAAAAAAAAAAABAAAAAgAAAAYAAAAEAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAYAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAgAAAAAAAAABAAAAAQAAAAAAAAAAAAAAAAAAAAcAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAACAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAYAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAKAAAAAgAAAAAAAAAAAAAAAQAAAAEAAAAFAAAABgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAALAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAEAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAMAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAABAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAABwAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAsAAAABAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAHAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACgAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwAAAACAAAAAAAAAAAAAAABAAAAAwAAAAcAAAAGAAAAAQAAAAAAAAABAAAAAAAAAAAAAAAAAAAABwAAAAEAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAADAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAwAAAAAAAAABAAAAAQAAAAAAAAAAAAAAAAAAAAQAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAGAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAFAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAADgAAAAIAAAAAAAAAAAAAAAEAAAAAAAAACQAAAAUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACgAAAAEAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAAAAAAAQAAAAEAAAAAAAAAAAAAAAAAAAAMAAAAAQAAAAEAAAAAAAAAAAAAAAAAAAAAAAAABwAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAsAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAKAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADQAAAAIAAAAAAAAAAAAAAAEAAAAEAAAACAAAAAoAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAALAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAACQAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAgAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAGAAAAAgAAAAAAAAAAAAAAAQAAAAsAAAAPAAAACAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAkAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAOAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQAAAAEAAAAAAAAAAQAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAQAAAAEAAAAAAAAAAAAAAAAAAAAIAAAAAQAAAAAAAAABAAAAAAAAAAAAAAAAAAAABQAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHAAAAAgAAAAAAAAAAAAAAAQAAAAwAAAAQAAAADAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAoAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAJAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADQAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAPAAAAAAAAAAEAAAABAAAAAAAAAAAAAAAAAAAADwAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAOAAAAAQAAAAEAAAAAAAAAAAAAAAAAAAAAAAAADQAAAAEAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAUAAAACAAAAAAAAAAAAAAABAAAACgAAABMAAAAIAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAkAAAABAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAOAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAEQAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAwAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEQAAAAAAAAABAAAAAQAAAAAAAAAAAAAAAAAAAA8AAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAQAAAAAQAAAAAAAAABAAAAAAAAAAAAAAAAAAAACQAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAANAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAAAAAIAAAAAAAAAAAAAAAEAAAANAAAAEQAAAA0AAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAARAAAAAQAAAAAAAAABAAAAAAAAAAAAAAAAAAAAEwAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAA4AAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAATAAAAAAAAAAEAAAABAAAAAAAAAAAAAAAAAAAAEQAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAA0AAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAARAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAkAAAACAAAAAAAAAAAAAAABAAAADgAAABIAAAAPAAAAAQAAAAAAAAABAAAAAAAAAAAAAAAAAAAADwAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABIAAAAAAAAAAQAAAAEAAAAAAAAAAAAAAAAAAAASAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAEwAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAABEAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAATAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEgAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAABIAAAABAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAATAAAAAgAAAAAAAAAAAAAAAQAAAP//////////EwAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAATAAAAAQAAAAAAAAABAAAAAAAAAAAAAAAAAAAAEgAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAASAAAAAAAAABgAAAAAAAAAIQAAAAAAAAAeAAAAAAAAACAAAAADAAAAMQAAAAEAAAAwAAAAAwAAADIAAAADAAAACAAAAAAAAAAFAAAABQAAAAoAAAAFAAAAFgAAAAAAAAAQAAAAAAAAABIAAAAAAAAAKQAAAAEAAAAhAAAAAAAAAB4AAAAAAAAABAAAAAAAAAAAAAAABQAAAAIAAAAFAAAADwAAAAEAAAAIAAAAAAAAAAUAAAAFAAAAHwAAAAEAAAAWAAAAAAAAABAAAAAAAAAAAgAAAAAAAAAGAAAAAAAAAA4AAAAAAAAACgAAAAAAAAALAAAAAAAAABEAAAADAAAAGAAAAAEAAAAXAAAAAwAAABkAAAADAAAAAAAAAAAAAAABAAAABQAAAAkAAAAFAAAABQAAAAAAAAACAAAAAAAAAAYAAAAAAAAAEgAAAAEAAAAKAAAAAAAAAAsAAAAAAAAABAAAAAEAAAADAAAABQAAAAcAAAAFAAAACAAAAAEAAAAAAAAAAAAAAAEAAAAFAAAAEAAAAAEAAAAFAAAAAAAAAAIAAAAAAAAABwAAAAAAAAAVAAAAAAAAACYAAAAAAAAACQAAAAAAAAATAAAAAAAAACIAAAADAAAADgAAAAEAAAAUAAAAAwAAACQAAAADAAAAAwAAAAAAAAANAAAABQAAAB0AAAAFAAAAAQAAAAAAAAAHAAAAAAAAABUAAAAAAAAABgAAAAEAAAAJAAAAAAAAABMAAAAAAAAABAAAAAIAAAAMAAAABQAAABoAAAAFAAAAAAAAAAEAAAADAAAAAAAAAA0AAAAFAAAAAgAAAAEAAAABAAAAAAAAAAcAAAAAAAAAGgAAAAAAAAAqAAAAAAAAADoAAAAAAAAAHQAAAAAAAAArAAAAAAAAAD4AAAADAAAAJgAAAAEAAAAvAAAAAwAAAEAAAAADAAAADAAAAAAAAAAcAAAABQAAACwAAAAFAAAADQAAAAAAAAAaAAAAAAAAACoAAAAAAAAAFQAAAAEAAAAdAAAAAAAAACsAAAAAAAAABAAAAAMAAAAPAAAABQAAAB8AAAAFAAAAAwAAAAEAAAAMAAAAAAAAABwAAAAFAAAABwAAAAEAAAANAAAAAAAAABoAAAAAAAAAHwAAAAAAAAApAAAAAAAAADEAAAAAAAAALAAAAAAAAAA1AAAAAAAAAD0AAAADAAAAOgAAAAEAAABBAAAAAwAAAEsAAAADAAAADwAAAAAAAAAWAAAABQAAACEAAAAFAAAAHAAAAAAAAAAfAAAAAAAAACkAAAAAAAAAKgAAAAEAAAAsAAAAAAAAADUAAAAAAAAABAAAAAQAAAAIAAAABQAAABAAAAAFAAAADAAAAAEAAAAPAAAAAAAAABYAAAAFAAAAGgAAAAEAAAAcAAAAAAAAAB8AAAAAAAAAMgAAAAAAAAAwAAAAAAAAADEAAAADAAAAIAAAAAAAAAAeAAAAAwAAACEAAAADAAAAGAAAAAMAAAASAAAAAwAAABAAAAADAAAARgAAAAAAAABDAAAAAAAAAEIAAAADAAAANAAAAAMAAAAyAAAAAAAAADAAAAAAAAAAJQAAAAMAAAAgAAAAAAAAAB4AAAADAAAAUwAAAAAAAABXAAAAAwAAAFUAAAADAAAASgAAAAMAAABGAAAAAAAAAEMAAAAAAAAAOQAAAAEAAAA0AAAAAwAAADIAAAAAAAAAGQAAAAAAAAAXAAAAAAAAABgAAAADAAAAEQAAAAAAAAALAAAAAwAAAAoAAAADAAAADgAAAAMAAAAGAAAAAwAAAAIAAAADAAAALQAAAAAAAAAnAAAAAAAAACUAAAADAAAAIwAAAAMAAAAZAAAAAAAAABcAAAAAAAAAGwAAAAMAAAARAAAAAAAAAAsAAAADAAAAPwAAAAAAAAA7AAAAAwAAADkAAAADAAAAOAAAAAMAAAAtAAAAAAAAACcAAAAAAAAALgAAAAMAAAAjAAAAAwAAABkAAAAAAAAAJAAAAAAAAAAUAAAAAAAAAA4AAAADAAAAIgAAAAAAAAATAAAAAwAAAAkAAAADAAAAJgAAAAMAAAAVAAAAAwAAAAcAAAADAAAANwAAAAAAAAAoAAAAAAAAABsAAAADAAAANgAAAAMAAAAkAAAAAAAAABQAAAAAAAAAMwAAAAMAAAAiAAAAAAAAABMAAAADAAAASAAAAAAAAAA8AAAAAwAAAC4AAAADAAAASQAAAAMAAAA3AAAAAAAAACgAAAAAAAAARwAAAAMAAAA2AAAAAwAAACQAAAAAAAAAQAAAAAAAAAAvAAAAAAAAACYAAAADAAAAPgAAAAAAAAArAAAAAwAAAB0AAAADAAAAOgAAAAMAAAAqAAAAAwAAABoAAAADAAAAVAAAAAAAAABFAAAAAAAAADMAAAADAAAAUgAAAAMAAABAAAAAAAAAAC8AAAAAAAAATAAAAAMAAAA+AAAAAAAAACsAAAADAAAAYQAAAAAAAABZAAAAAwAAAEcAAAADAAAAYgAAAAMAAABUAAAAAAAAAEUAAAAAAAAAYAAAAAMAAABSAAAAAwAAAEAAAAAAAAAASwAAAAAAAABBAAAAAAAAADoAAAADAAAAPQAAAAAAAAA1AAAAAwAAACwAAAADAAAAMQAAAAMAAAApAAAAAwAAAB8AAAADAAAAXgAAAAAAAABWAAAAAAAAAEwAAAADAAAAUQAAAAMAAABLAAAAAAAAAEEAAAAAAAAAQgAAAAMAAAA9AAAAAAAAADUAAAADAAAAawAAAAAAAABoAAAAAwAAAGAAAAADAAAAZQAAAAMAAABeAAAAAAAAAFYAAAAAAAAAVQAAAAMAAABRAAAAAwAAAEsAAAAAAAAAOQAAAAAAAAA7AAAAAAAAAD8AAAADAAAASgAAAAAAAABOAAAAAwAAAE8AAAADAAAAUwAAAAMAAABcAAAAAwAAAF8AAAADAAAAJQAAAAAAAAAnAAAAAwAAAC0AAAADAAAANAAAAAAAAAA5AAAAAAAAADsAAAAAAAAARgAAAAMAAABKAAAAAAAAAE4AAAADAAAAGAAAAAAAAAAXAAAAAwAAABkAAAADAAAAIAAAAAMAAAAlAAAAAAAAACcAAAADAAAAMgAAAAMAAAA0AAAAAAAAADkAAAAAAAAALgAAAAAAAAA8AAAAAAAAAEgAAAADAAAAOAAAAAAAAABEAAAAAwAAAFAAAAADAAAAPwAAAAMAAABNAAAAAwAAAFoAAAADAAAAGwAAAAAAAAAoAAAAAwAAADcAAAADAAAAIwAAAAAAAAAuAAAAAAAAADwAAAAAAAAALQAAAAMAAAA4AAAAAAAAAEQAAAADAAAADgAAAAAAAAAUAAAAAwAAACQAAAADAAAAEQAAAAMAAAAbAAAAAAAAACgAAAADAAAAGQAAAAMAAAAjAAAAAAAAAC4AAAAAAAAARwAAAAAAAABZAAAAAAAAAGEAAAADAAAASQAAAAAAAABbAAAAAwAAAGcAAAADAAAASAAAAAMAAABYAAAAAwAAAGkAAAADAAAAMwAAAAAAAABFAAAAAwAAAFQAAAADAAAANgAAAAAAAABHAAAAAAAAAFkAAAAAAAAANwAAAAMAAABJAAAAAAAAAFsAAAADAAAAJgAAAAAAAAAvAAAAAwAAAEAAAAADAAAAIgAAAAMAAAAzAAAAAAAAAEUAAAADAAAAJAAAAAMAAAA2AAAAAAAAAEcAAAAAAAAAYAAAAAAAAABoAAAAAAAAAGsAAAADAAAAYgAAAAAAAABuAAAAAwAAAHMAAAADAAAAYQAAAAMAAABvAAAAAwAAAHcAAAADAAAATAAAAAAAAABWAAAAAwAAAF4AAAADAAAAUgAAAAAAAABgAAAAAAAAAGgAAAAAAAAAVAAAAAMAAABiAAAAAAAAAG4AAAADAAAAOgAAAAAAAABBAAAAAwAAAEsAAAADAAAAPgAAAAMAAABMAAAAAAAAAFYAAAADAAAAQAAAAAMAAABSAAAAAAAAAGAAAAAAAAAAVQAAAAAAAABXAAAAAAAAAFMAAAADAAAAZQAAAAAAAABmAAAAAwAAAGQAAAADAAAAawAAAAMAAABwAAAAAwAAAHIAAAADAAAAQgAAAAAAAABDAAAAAwAAAEYAAAADAAAAUQAAAAAAAABVAAAAAAAAAFcAAAAAAAAAXgAAAAMAAABlAAAAAAAAAGYAAAADAAAAMQAAAAAAAAAwAAAAAwAAADIAAAADAAAAPQAAAAMAAABCAAAAAAAAAEMAAAADAAAASwAAAAMAAABRAAAAAAAAAFUAAAAAAAAAXwAAAAAAAABcAAAAAAAAAFMAAAAAAAAATwAAAAAAAABOAAAAAAAAAEoAAAADAAAAPwAAAAEAAAA7AAAAAwAAADkAAAADAAAAbQAAAAAAAABsAAAAAAAAAGQAAAAFAAAAXQAAAAEAAABfAAAAAAAAAFwAAAAAAAAATQAAAAEAAABPAAAAAAAAAE4AAAAAAAAAdQAAAAQAAAB2AAAABQAAAHIAAAAFAAAAagAAAAEAAABtAAAAAAAAAGwAAAAAAAAAWgAAAAEAAABdAAAAAQAAAF8AAAAAAAAAWgAAAAAAAABNAAAAAAAAAD8AAAAAAAAAUAAAAAAAAABEAAAAAAAAADgAAAADAAAASAAAAAEAAAA8AAAAAwAAAC4AAAADAAAAagAAAAAAAABdAAAAAAAAAE8AAAAFAAAAYwAAAAEAAABaAAAAAAAAAE0AAAAAAAAAWAAAAAEAAABQAAAAAAAAAEQAAAAAAAAAdQAAAAMAAABtAAAABQAAAF8AAAAFAAAAcQAAAAEAAABqAAAAAAAAAF0AAAAAAAAAaQAAAAEAAABjAAAAAQAAAFoAAAAAAAAAaQAAAAAAAABYAAAAAAAAAEgAAAAAAAAAZwAAAAAAAABbAAAAAAAAAEkAAAADAAAAYQAAAAEAAABZAAAAAwAAAEcAAAADAAAAcQAAAAAAAABjAAAAAAAAAFAAAAAFAAAAdAAAAAEAAABpAAAAAAAAAFgAAAAAAAAAbwAAAAEAAABnAAAAAAAAAFsAAAAAAAAAdQAAAAIAAABqAAAABQAAAFoAAAAFAAAAeQAAAAEAAABxAAAAAAAAAGMAAAAAAAAAdwAAAAEAAAB0AAAAAQAAAGkAAAAAAAAAdwAAAAAAAABvAAAAAAAAAGEAAAAAAAAAcwAAAAAAAABuAAAAAAAAAGIAAAADAAAAawAAAAEAAABoAAAAAwAAAGAAAAADAAAAeQAAAAAAAAB0AAAAAAAAAGcAAAAFAAAAeAAAAAEAAAB3AAAAAAAAAG8AAAAAAAAAcAAAAAEAAABzAAAAAAAAAG4AAAAAAAAAdQAAAAEAAABxAAAABQAAAGkAAAAFAAAAdgAAAAEAAAB5AAAAAAAAAHQAAAAAAAAAcgAAAAEAAAB4AAAAAQAAAHcAAAAAAAAAcgAAAAAAAABwAAAAAAAAAGsAAAAAAAAAZAAAAAAAAABmAAAAAAAAAGUAAAADAAAAUwAAAAEAAABXAAAAAwAAAFUAAAADAAAAdgAAAAAAAAB4AAAAAAAAAHMAAAAFAAAAbAAAAAEAAAByAAAAAAAAAHAAAAAAAAAAXAAAAAEAAABkAAAAAAAAAGYAAAAAAAAAdQAAAAAAAAB5AAAABQAAAHcAAAAFAAAAbQAAAAEAAAB2AAAAAAAAAHgAAAAAAAAAXwAAAAEAAABsAAAAAQAAAHIAAAAAAAAAGC1EVPsh+T8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABgtRFT7Ifk/GC1EVPsh+T8AAAAAAAAAAAAAAAAAAAAAGC1EVPsh+T8AAAAAAAAAABgtRFT7IQlAGC1EVPsh+T8AAAAAAAAAAAAAAAAAAAAAGC1EVPshCUAAAAAAAAAAABgtRFT7Ifm/GC1EVPsh+T8AAAAAAAAAAAAAAAAAAAAAGC1EVPsh+b8AAAAAAAAAAAAAAAAAAAAAGC1EVPsh+b8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABgtRFT7Ifm/GC1EVPsh+b8AAAAAAAAAAAAAAAAAAAAAGC1EVPsh+b8AAAAAAAAAABgtRFT7IQnAGC1EVPsh+b8AAAAAAAAAAAAAAAAAAAAAGC1EVPshCcAAAAAAAAAAABgtRFT7Ifk/GC1EVPsh+b8AAAAAAAAAAAAAAAAAAAAAGC1EVPsh+T8AAAAAAAAAAAAAAAAAAAAAAAAAAAMAAAAGAAAAAgAAAAUAAAABAAAABAAAAAAAAAAAAAAABQAAAAMAAAABAAAABgAAAAQAAAACAAAAAAAAAMpi5RexJsw/BlIKPVwR5T95Wyu0/QjnP5PjoT7YYcu/mBhKZ6zrwj8wRYS7NebuP3qW6geh+Ls/SLrixebL3r+pcyymN9XrPwmkNHp7xec/GWNMZVAA17+82s+x2BLiPwn2ytbJ9ek/LgEH1sMS1j8yp/2LhTfeP+SnWwtQBbu/d38gkp5X7z8ytsuHaADGPzUYObdf1+m/7IauECWhwz+cjSACjzniP76Z+wUhN9K/1+GEKzup67+/GYr/04baPw6idWOvsuc/ZedTWsRa5b/EJQOuRzi0v/OncYhHPes/h49PixY53j+i8wWfC03Nvw2idWOvsue/ZedTWsRa5T/EJQOuRzi0P/KncYhHPeu/iY9PixY53r+i8wWfC03NP9anWwtQBbs/d38gkp5X778ytsuHaADGvzUYObdf1+k/74auECWhw7+cjSACjzniv8CZ+wUhN9I/1uGEKzup6z+/GYr/04bavwmkNHp7xee/F2NMZVAA1z+82s+x2BLivwr2ytbJ9em/KwEH1sMS1r8yp/2LhTfev81i5RexJsy/BlIKPVwR5b95Wyu0/Qjnv5DjoT7YYcs/nBhKZ6zrwr8wRYS7Nebuv3OW6geh+Lu/SLrixebL3j+pcyymN9Xrv8rHIFfWehZAMBwUdlo0DECTUc17EOb2PxpVB1SWChdAzjbhb9pTDUDQhmdvECX5P9FlMKCC9+g/IIAzjELgE0DajDngMv8GQFhWDmDPjNs/y1guLh96EkAxPi8k7DIEQJCc4URlhRhA3eLKKLwkEECqpNAyTBD/P6xpjXcDiwVAFtl//cQm4z+Ibt3XKiYTQM7mCLUb3QdAoM1t8yVv7D8aLZv2Nk8UQEAJPV5nQwxAtSsfTCoE9z9TPjXLXIIWQBVanC5W9AtAYM3d7Adm9j++5mQz1FoWQBUThyaVBghAwH5muQsV7T89Q1qv82MUQJoWGOfNuBdAzrkClkmwDkDQjKq77t37Py+g0dtitsE/ZwAMTwVPEUBojepluNwBQGYbtuW+t9w/HNWIJs6MEkDTNuQUSlgEQKxktPP5TcQ/ixbLB8JjEUCwuWjXMQYCQAS/R09FkRdAowpiZjhhDkB7LmlczD/7P01iQmhhsAVAnrtTwDy84z/Z6jfQ2TgTQChOCXMnWwpAhrW3daoz8z/HYJvVPI4VQLT3ik5FcA5Angi7LOZd+z+NNVzDy5gXQBXdvVTFUA1AYNMgOeYe+T8+qHXGCwkXQKQTOKwa5AJA8gFVoEMW0T+FwzJyttIRQAEAAAD/////BwAAAP////8xAAAA/////1cBAAD/////YQkAAP////+nQQAA/////5HLAQD/////95AMAP/////B9lcAAAAAAAAAAAAAAAAAAgAAAP////8OAAAA/////2IAAAD/////rgIAAP/////CEgAA/////06DAAD/////IpcDAP/////uIRkA/////4LtrwAAAAAAAAAAAAAAAAAAAAAAAgAAAP//////////AQAAAAMAAAD//////////////////////////////////////////////////////////////////////////wEAAAAAAAAAAgAAAP///////////////wMAAAD//////////////////////////////////////////////////////////////////////////wEAAAAAAAAAAgAAAP///////////////wMAAAD//////////////////////////////////////////////////////////////////////////wEAAAAAAAAAAgAAAP///////////////wMAAAD//////////////////////////////////////////////////////////wIAAAD//////////wEAAAAAAAAA/////////////////////wMAAAD/////////////////////////////////////////////////////AwAAAP////////////////////8AAAAA/////////////////////wEAAAD///////////////8CAAAA////////////////////////////////AwAAAP////////////////////8AAAAA////////////////AgAAAAEAAAD/////////////////////////////////////////////////////AwAAAP////////////////////8AAAAA////////////////AgAAAAEAAAD/////////////////////////////////////////////////////AwAAAP////////////////////8AAAAA////////////////AgAAAAEAAAD/////////////////////////////////////////////////////AwAAAP////////////////////8AAAAA////////////////AgAAAAEAAAD/////////////////////////////////////////////////////AQAAAAIAAAD///////////////8AAAAA/////////////////////wMAAAD/////////////////////////////////////////////////////AQAAAAIAAAD///////////////8AAAAA/////////////////////wMAAAD/////////////////////////////////////////////////////AQAAAAIAAAD///////////////8AAAAA/////////////////////wMAAAD/////////////////////////////////////////////////////AQAAAAIAAAD///////////////8AAAAA/////////////////////wMAAAD///////////////////////////////8CAAAA////////////////AQAAAP////////////////////8AAAAA/////////////////////wMAAAD/////////////////////////////////////////////////////AwAAAP////////////////////8AAAAAAQAAAP//////////AgAAAP//////////////////////////////////////////////////////////AwAAAP///////////////wIAAAAAAAAAAQAAAP//////////////////////////////////////////////////////////////////////////AwAAAP///////////////wIAAAAAAAAAAQAAAP//////////////////////////////////////////////////////////////////////////AwAAAP///////////////wIAAAAAAAAAAQAAAP//////////////////////////////////////////////////////////////////////////AwAAAAEAAAD//////////wIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAAAgAAAAAAAAACAAAAAQAAAAEAAAACAAAAAgAAAAAAAAAFAAAABQAAAAAAAAACAAAAAgAAAAMAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAAAAAAAAAAIAAAABAAAAAgAAAAIAAAACAAAAAAAAAAUAAAAGAAAAAAAAAAIAAAACAAAAAwAAAAIAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAIAAAAAAAAAAgAAAAEAAAADAAAAAgAAAAIAAAAAAAAABQAAAAcAAAAAAAAAAgAAAAIAAAADAAAAAwAAAAAAAAAAAAAAAAAAAAAAAAACAAAAAgAAAAAAAAACAAAAAQAAAAQAAAACAAAAAgAAAAAAAAAFAAAACAAAAAAAAAACAAAAAgAAAAMAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAMAAAACAAAAAAAAAAIAAAABAAAAAAAAAAIAAAACAAAAAAAAAAUAAAAJAAAAAAAAAAIAAAACAAAAAwAAAAUAAAAAAAAAAAAAAAAAAAAAAAAACgAAAAIAAAACAAAAAAAAAAMAAAAOAAAAAgAAAAAAAAACAAAAAwAAAAAAAAAAAAAAAgAAAAIAAAADAAAABgAAAAAAAAAAAAAAAAAAAAAAAAALAAAAAgAAAAIAAAAAAAAAAwAAAAoAAAACAAAAAAAAAAIAAAADAAAAAQAAAAAAAAACAAAAAgAAAAMAAAAHAAAAAAAAAAAAAAAAAAAAAAAAAAwAAAACAAAAAgAAAAAAAAADAAAACwAAAAIAAAAAAAAAAgAAAAMAAAACAAAAAAAAAAIAAAACAAAAAwAAAAgAAAAAAAAAAAAAAAAAAAAAAAAADQAAAAIAAAACAAAAAAAAAAMAAAAMAAAAAgAAAAAAAAACAAAAAwAAAAMAAAAAAAAAAgAAAAIAAAADAAAACQAAAAAAAAAAAAAAAAAAAAAAAAAOAAAAAgAAAAIAAAAAAAAAAwAAAA0AAAACAAAAAAAAAAIAAAADAAAABAAAAAAAAAACAAAAAgAAAAMAAAAKAAAAAAAAAAAAAAAAAAAAAAAAAAUAAAACAAAAAgAAAAAAAAADAAAABgAAAAIAAAAAAAAAAgAAAAMAAAAPAAAAAAAAAAIAAAACAAAAAwAAAAsAAAAAAAAAAAAAAAAAAAAAAAAABgAAAAIAAAACAAAAAAAAAAMAAAAHAAAAAgAAAAAAAAACAAAAAwAAABAAAAAAAAAAAgAAAAIAAAADAAAADAAAAAAAAAAAAAAAAAAAAAAAAAAHAAAAAgAAAAIAAAAAAAAAAwAAAAgAAAACAAAAAAAAAAIAAAADAAAAEQAAAAAAAAACAAAAAgAAAAMAAAANAAAAAAAAAAAAAAAAAAAAAAAAAAgAAAACAAAAAgAAAAAAAAADAAAACQAAAAIAAAAAAAAAAgAAAAMAAAASAAAAAAAAAAIAAAACAAAAAwAAAA4AAAAAAAAAAAAAAAAAAAAAAAAACQAAAAIAAAACAAAAAAAAAAMAAAAFAAAAAgAAAAAAAAACAAAAAwAAABMAAAAAAAAAAgAAAAIAAAADAAAADwAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAAgAAAAAAAAACAAAAAQAAABMAAAACAAAAAgAAAAAAAAAFAAAACgAAAAAAAAACAAAAAgAAAAMAAAAQAAAAAAAAAAAAAAAAAAAAAAAAABEAAAACAAAAAAAAAAIAAAABAAAADwAAAAIAAAACAAAAAAAAAAUAAAALAAAAAAAAAAIAAAACAAAAAwAAABEAAAAAAAAAAAAAAAAAAAAAAAAAEgAAAAIAAAAAAAAAAgAAAAEAAAAQAAAAAgAAAAIAAAAAAAAABQAAAAwAAAAAAAAAAgAAAAIAAAADAAAAEgAAAAAAAAAAAAAAAAAAAAAAAAATAAAAAgAAAAAAAAACAAAAAQAAABEAAAACAAAAAgAAAAAAAAAFAAAADQAAAAAAAAACAAAAAgAAAAMAAAATAAAAAAAAAAAAAAAAAAAAAAAAAA8AAAACAAAAAAAAAAIAAAABAAAAEgAAAAIAAAACAAAAAAAAAAUAAAAOAAAAAAAAAAIAAAACAAAAAwAAAAIAAAABAAAAAAAAAAEAAAACAAAAAAAAAAAAAAACAAAAAQAAAAAAAAABAAAAAgAAAAEAAAAAAAAAAgAAAAAAAAAFAAAABAAAAAAAAAABAAAABQAAAAAAAAAAAAAABQAAAAQAAAAAAAAAAQAAAAUAAAAEAAAAAAAAAAUAAAAAAAAAAgAAAAEAAAAAAAAAAQAAAAIAAAAAAAAAAAAAAAIAAAABAAAAAAAAAAEAAAACAAAAAQAAAAAAAAACAAAAAgAAAAAAAAABAAAAAAAAAAAAAAAFAAAABAAAAAAAAAABAAAABQAAAAAAAAAAAAAABQAAAAQAAAAAAAAAAQAAAAUAAAAEAAAAAAAAAAUAAAAFAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAQAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAABAAAAAAAAAAABAAAAAAEAAAAAAAAAAAEAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAQAAAAAAAAAAAAEAAAAAAAAAAAAAOgehWlKfUEEz1zLi+JsiQa2og3wcMfVAWCbHorc0yEDi+Yn/Y6mbQJ11/mfsnG9At6bnG4UQQkBvMCQWKqUUQJVmwwswmOc/3hVgVBL3uj//qqOEOdGOPw/WDN4gnGE/H3ANkCUgND+AA8btKgAHPwTXBqJVSdo+XfRQAqsKrj4fc+zLYbSPQklEmCZHv2FCUP+uDso1NEKYtPhwphUHQptxnyFXYdpB7CddZAMmrkGAt1AxSTqBQUibBVdTsFNBSuX3MV+AJkFocv82SLf5QAqmgj7AY81A23VDSEnLoEDGEJVSeDFzQDYrqvBk70VA8U157pcRGUBWfEF+ZKbsP6phvycGBZRAJbod0OgwfkCp+L8jatBmQCjl3pGrPlFAfMWm114SOkButwtqS7UjQHQwbcjXyw1A8jnLuuyA9j9KwjL0VwHhPyotk0lcs8k/Q5PvEs9rsz+SfsOQEVqdPzUAKDojLoY/WJz/kcjCcD8YFu070FRZPyoLC2BdJEM/YOXQAuiMM0HIBz1bw3sdQdV46aaHRwZByatzjDPX8EDb3Jie8HXZQCJxj6ULP8NAUaG6uRAZrUCWdmou5/mVQLb9huRPm4BAhvoCHygZaUCuX/I3SPdSQC9/bC/1qTxAfKxsYQ6pJUCuslH+N14QQMS/cv7SvPg/Ol8maYKx4j8AAAAA/////wAAAAAAAAAAAAAAAAAAAAAAAAAA/////////////////////////////////////wAAAAD/////AAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAA/////wAAAAAAAAAAAQAAAAEAAAAAAAAAAAAAAP////8AAAAABQAAAAAAAAAAAAAAAAAAAAAAAAD/////BQAAAAUAAAAAAAAAAAAAAAAAAAAAAAAA/////wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP////////////////////////////////////8AAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQAAAAAAAAAFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/////////////////////////////////////AAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAABQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAABQAAAAEAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/////////////////////////////////////wAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAEAAAABAAAAAQAAAAAAAAABAAAAAAAAAAUAAAABAAAAAQAAAAAAAAAAAAAAAQAAAAEAAAAAAAAAAQAAAAEAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQEAAAAAAAEAAQAAAQEAAAAAAAEAAAABAAAAAQABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAAAAAABAAAAAAAAAAAAAAABAAAAAQAAAAEAAAAAAAAAAAAAAAEAAAAAAAAAAQAAAAEAAAABAAAAAAAAAAAAAAAAAAAAAAAAAKriWFiWZfg/Y2nmTbY/8z8MHSPSqmnjv6hnn18HR3c/quJYWJZl+D/jq5TzDdzyPwwdI9KqaeO/u0kC1eFSBECq4lhYlmX4P69pJmt7c/E/NnkJi6jSBsDESFlzKkr6P33ArMz7sfY/o2q2uqM08D+oZ59fB0d3PzEqCi3qrvK/kmm4ANp49D+4wS2wzhzvP9WJvyAnx+E/upcY75RVx7+95t+9y0T1P9L18g1caO0/k6CkRyVzAEBf99+e/GjxP6QMsuuLQ/U/PlP4Qr8q7j8Mb/GO2GMCwLl2K/DQIghAePiwytEp9D9UHrsuI/nqPzjMedJ+yuy/k6xgf58n/L+XoQtn22DzP2lzCnsYk+s/JhUSDI4P8z+8lFcBhgTcPxOqKRxEX/M/89MEdoPQ6j8OKQaXDob7vzWwNvblgAPAzGkxMcl88j9Nm4okPkbpP0vI89vxSgRAdac2Z6W2/T+6UFOMC3zyP/+2XEF3hug/QqhELwGKCMAwdlQerEoEQFcr/B+VnvE/hB1hfFzT5j8wdsE/Da64P0hIvnF/sOC/KH/hrXUg8T9bI5OQHaLlP+mYzla7td6/CtKG6iOm8b8FW3TV8oXwP8ORhtNuJ+c/q8JrTMz/AcC8PaUl+PUFwAXv9rkMT/A/m+sAswr15D+7hk/O3yvkP6c/yVsOHKI/qqAX9idJ8D/8hNz1KNPiP7xSXh3Ggvg/epbkiKr57T/23/LB1GLvP4GTTeNZi+M/W4TqlTheBcDupZgIdYUIQGwlcW3YZO8/tQvDXQ3H4j8Bt+sf9DkAQMdFie+nNvg/Z5Uh1wDX7j9h5X2d4KjhPxMJ1ZVT4Pa/evqB8xB//7+W183U9QLsPwzNxsC7AOA/af/LqCnK/r/lPceQ0FQDwHoY0nYIW+w/bHNSHrTg4D/DFcMAdabuv2sz5Ojhnve/FvLf01HN6z/tEDL2Hz/gP0bBv0KUhPA/pd7sEnMc4D8EGon4Lo7sP5NVbYtSON8/DAMC50odBkB+Z2J8MGYCQIhlM1gubOo/FssiPwWy4D8OIlGqRnkCQAd1vopp6f4/QS1keLLK6T9rfoBuT7LZP3KQbH5ugwjAjqVPXTmbBUBL/JxcqR3qP3oSeovuktg/Y6pRhJmqy7+0kwuU0Yjmv2wvsfFmQ+g/R98lJFqQ2T/IGb5gjLkCwK3mNff3kQbAqDznPFM86T+iiP0FfsvYP7fzKG6Mls0/h7+at2btzL8tsUTgk+LmP/YEIrTDINU/WmwKoVjA5L9aC02r6FHxvzzFCT/Qg+Y/nx0V97en0j8+1toJOm77P1kZ7h8KjfQ/GBbbqxgk5j9RGXM79G/SP+beHsWmweQ/9REi4eX0xD/V9s+kmMHkP+pb9yNs09A/c5ERjVDTAECqEr3OBCH7P14ILfMECOU/piRx4P8P0j+JYU//bfL0Pw62fw28B+w/l5YW2Ga45D9+CyKRbenOP5cH6fHy1/S/o/egk03++r91nTYRL/bjP3fHN6OJVdA/7xXQh1XLBcAB3g6tBdUIQKW2KnGYjeQ/SqIpagclyz8F9P3YgNL6v9H6NBsZ8QDAW2k5L5Qs4z/0axa1l6zLP1GE65Mu4wNAwfX+BYmWAEBBgJP90M3hP6/03qhPLdA/zqo5bJz2778/ESlPCTn1v7JkhGyvzuE/DM7sj5twwz/6xbXLavYGQH29RFRGkgNA7bOXVSJ54T9fEhTHO/TDP+8t+HMOiwDAxa0SbGTtA8Atii7y0mLgP4cecHFB3sM/uPUpyv+K7j8nktD1/WvhP2cWmi772d8/Fj7uU9kEvD8oKOESLzKmvwSdCqrHdNu/XCluGsvI3T929OW5md+uP9dP6rXcZNq/gXM+ggzL6b+eKjsPgJncP6i1e9aVu7E/2CnPNJyD1D/DnyGgSe+xvy8k7g9bp9s/nYmLvHn1sz9cFOwApH8IwGa6Mjy9cgZAJr95SiSW2z8rCkhOFvqdP3SIKmO/UwPAEy0zkN7bBsCds8Hg/13YP1zv413hVGi/FVtqixSn6L9XAPQGul3yv7SGu2BoCNk/n94bv7Maj79p13T6X9z3P45MPCW3WvI/rU/8/LRj1T9cgR6SXd+ZPymL2DstbPI/8s/pAkIz6z/fmoB+8efYPz2XyfWgYaa/6wys72AW/j8LZImhgrf3P729Zla/n9U/ySB8B3PBqL8O2nhevvbxv17+5A+n6fe/YrGIqEGB1T+wCEGbkhaxv989QHVE5wFAzd12PTu3/T9AHUPZY2DUP3SQDST0zq2/JCxAlIoj5T+Mhe1IJkrQP/cRpl8QhtU/amc4seFts79khiUSVaz3vxYfWtjPwf2/CHscxQqD0j/ctUBQ9my3v0POnFiyXv2/pjjn2Ju/AcDk45DwBhPRP/GjwlCrv7m/aT2ciwolBsAQOzHr/wUJQCzpq5UYvtI/gDCf3SlCwb+4i7S+mukEQBDA1f8mowFA2utnRN3KyT9T+9EYAVG6v9/IVZ0enrE/7NbRtdGfzr/8y8GpRz7LP3U0vTSk18e/JzHEcwiBB0AGm8Q7AJkEQNLciyt4Esk/gLou5zoQxr+RrOfM91oBwEzd36KybgTAgLou5zoQxj/S3IsreBLJv1gCch0OHO8/FD+RxSLN4j91NL00pNfHP/zLwalHPsu/nL7/By4Pyr8tSP5h7CPiv1P70RgBUbo/2utnRN3Kyb/KfllfCpUIwLkP5zj+NwdAgDCf3SlCwT8s6auVGL7Sv2aFPlaC4eC/XrS5UVH77b/xo8JQq7+5P+TjkPAGE9G/Q30/RYbn1z8FF/ISafuLv9y1QFD2bLc/CHscxQqD0r/fi+tPROX0P6vRc+19ie0/amc4seFtsz/3EaZfEIbVv77TYpahl/o/DDsu0CaC9D90kA0k9M6tP0AdQ9ljYNS/CCI0rxjZA8BgfCaLthgHwLAIQZuSFrE/YrGIqEGB1b8kvQ982+rsv4J8EWu7jPS/ySB8B3PBqD+9vWZWv5/VvwrAByWcJgBAxFujmE9a+j89l8n1oGGmP9+agH7x59i/N03cuJUt9L8X9v4GdIz6v1yBHpJd35m/rU/8/LRj1b8mz69sydf/vyu5idMqVQLAn94bv7Majz8AhrtgaAjZv+aCE66WZ/q/lA1Mgz/p/79c7+Nd4VRoP52zweD/Xdi/TJZpMTb4AkDLWZShPOb/PysKSE4W+p2/Jr95SiSW27/PkmbE7zjnP6UAiCDmMNI/nYmLvHn1s78vJO4PW6fbv5MWA2vqSrQ/V5WLwPB51b+otXvWlbuxv54qOw+Amdy/1keqzYeRBsApIEMHgZIIQHb05bmZ366/XCluGsvI3b8W44a9X9UFQEeQtDM4rwJAFj7uU9kEvL9nFpou+9nfv3Co+JcyyQhAcdkCX2KzBUCHHnBxQd7Dvy2KLvLSYuC/o6+5YTt/AcCHCNDW+8YEwF8SFMc79MO/7bOXVSJ54b9E/pfA2S3xPzD9xaBb0uQ/DM7sj5tww7+yZIRsr87hv7c4c0SEXNG/Tr79/9M+5r+v9N6oTy3Qv5uAk/3QzeG/XcI1OVQkAUAQSV9Z7Qr9P/RrFrWXrMu/W2k5L5Qs479Zo2IBM/vkv6FuipzkFvG/SqIpagcly7+ltipxmI3kv0pmis91cfc/gWQecsRh8D93xzejiVXQv3WdNhEv9uO/D7mgYy612j+PyVPNaT2jv34LIpFt6c6/l5YW2Ga45L+LUp+2A2z9P39i5xSpRfc/piRx4P8P0r9eCC3zBAjlv5n4OKmIUf2/jj/kUAwgAsDqW/cjbNPQv9X2z6SYweS/aTdljlWd8L94R8vZ8SL3v1EZczv0b9K/GBbbqxgk5r9XdfyikfEDwPILMvas0gfAnx0V97en0r88xQk/0IPmvxGErZ681fa/9kCaiOy2/b/2BCK0wyDVvy2xROCT4ua/+5EBLOXxA0B7p53+BnkAQKKI/QV+y9i/qDznPFM86b/snWGNkkgHwC+ByugkUwdAR98lJFqQ2b9sL7HxZkPovyJNGM67oek/HzNy6BqA1D96EnqL7pLYv0v8nFypHeq/axL/u1FnB0AkSEHvxn8DQGt+gG5Pstm/QS1keLLK6b/Sk/O6mtGzPxU8pLcPNty/FssiPwWy4L+IZTNYLmzqvw4szKfSouq/G+XJHY1a87+TVW2LUjjfvwQaifgujuy/3VARaoMl2L9NFodfK+/qv+0QMvYfP+C/FvLf01HN67+ETOQysd8AwH71iI/eGgXAbHNSHrTg4L96GNJ2CFvsv6BnExReeAFA5CakvxSl+j8MzcbAuwDgv5bXzdT1Auy/uVq8/8x58z+uvPMNqzTnP2HlfZ3gqOG/Z5Uh1wDX7r8PUbMSo2P7P9VfBrXlxPI/tQvDXQ3H4r9sJXFt2GTvvyDssGgO0PG/WxT/uE4N+r+Bk03jWYvjv/bf8sHUYu+/rUXN8hUe3j9m5HB1yZCzv/yE3PUo0+K/qqAX9idJ8L9mByqLMMH5v4kHC7KQowHAm+sAswr15L8F7/a5DE/wv2JLsGADFwTAKQjVGovZCMDDkYbTbifnvwVbdNXyhfC/malhH7yI7D+oevd0GWDZP1sjk5AdouW/KH/hrXUg8b8KWmrpQ0sFQAzEAF/pTgBAhB1hfFzT5r9XK/wflZ7xv18hRuqKXAjA/5rUd9v1BED/tlxBd4bov7pQU4wLfPK/4pnwn0T/sj/c277XPF3jv02biiQ+Rum/zGkxMcl88r8Yk0HhJVzjv62yUUFRjfS/89MEdoPQ6r8TqikcRF/zvxQxghHovfY/cfM1eFWE5j9pcwp7GJPrv5ehC2fbYPO/KUV2nGg0/795OhmUaqEFwFQeuy4j+eq/ePiwytEp9L8DuqWfW+8BQLytJylXHPY/PlP4Qr8q7r+kDLLri0P1vxT4ShWL+Oo/DMsWg0zlv7/S9fINXGjtv73m373LRPW/+xg/Gaxd8b94MdQEfW0AwLjBLbDOHO+/kmm4ANp49L+cShSMMbAEwKyjUgWirAdAo2q2uqM08L99wKzM+7H2v3RdlNBXFgnA8S9+ewyV/z+vaSZre3Pxv6riWFiWZfi/2J7VSZZ60j+LES81zPn3v+OrlPMN3PK/quJYWJZl+L/OZbufkEcEQLCNB/1lPOO/Y2nmTbY/87+q4lhYlmX4v7CNB/1lPOO/zmW7n5BHBEBwKD1Aa57LP/XsSsw7RbU/PMDPJGsfoD/TqningGKIPzFtCLYmb3I/qYfrJr7eWz9pQmleXRFFP0rWlJkA2i8/pCvcttgTGD9Dt8IWbjMCPyCG4GRlhOs+1JI2GhDN1D7ns8cGvXK/Pi8m8UTJxac+hNTfA2z4kT7GI8kjLyt7Pv//////HwAI//////8zEAj/////fzIgCP////9vMjAI/////2MyQAj///8/YjJQCP///zdiMmAI////M2IycAj//78zYjKACP//qzNiMpAI/3+rM2IyoAj/D6szYjKwCP8DqzNiMsAIvwOrM2Iy0AifA6szYjLgCJkDqzNiMvAI//////8/Dwj//////ysfCP////9/KS8I/////z8pPwj/////OSlPCP///z84KV8I////Dzgpbwj///8OOCl/CP//Hw44KY8I//8PDjgpnwj/fw0OOCmvCP8PDQ44Kb8I/w0NDjgpzwj/DA0OOCnfCMcMDQ44Ke8IxAwNDjgp/wgHAAAABwAAAAEAAAACAAAABAAAAAMAAAAAAAAAAAAAAAcAAAADAAAAAQAAAAIAAAAFAAAABAAAAAAAAAAAAAAABAAAAAQAAAAAAAAAAgAAAAEAAAADAAAADgAAAAYAAAALAAAAAgAAAAcAAAABAAAAGAAAAAUAAAAKAAAAAQAAAAYAAAAAAAAAJgAAAAcAAAAMAAAAAwAAAAgAAAACAAAAMQAAAAkAAAAOAAAAAAAAAAUAAAAEAAAAOgAAAAgAAAANAAAABAAAAAkAAAADAAAAPwAAAAsAAAAGAAAADwAAAAoAAAAQAAAASAAAAAwAAAAHAAAAEAAAAAsAAAARAAAAUwAAAAoAAAAFAAAAEwAAAA4AAAAPAAAAYQAAAA0AAAAIAAAAEQAAAAwAAAASAAAAawAAAA4AAAAJAAAAEgAAAA0AAAATAAAAdQAAAA8AAAATAAAAEQAAABIAAAAQAAAABgAAAAIAAAADAAAABQAAAAQAAAAAAAAAAAAAAAAAAAAGAAAAAgAAAAMAAAABAAAABQAAAAQAAAAAAAAAAAAAAAcAAAAFAAAAAwAAAAQAAAABAAAAAAAAAAIAAAAAAAAAAgAAAAMAAAABAAAABQAAAAQAAAAGAAAAAAAAAAAAAAAYLURU+yH5PxgtRFT7Ifm/GC1EVPshCUAYLURU+yEJwGFsZ29zLmMAaDNOZWlnaGJvclJvdGF0aW9ucwBjZWxsc1RvTXVsdGlQb2x5LmMAY2VsbFRvRWRnZUFyY3MAAAEDAgQABAMFAQJjYW5jZWxBcmNQYWlycwBjcmVhdGVTb3J0YWJsZUxvb3AAZGlyZWN0ZWRFZGdlLmMAZGlyZWN0ZWRFZGdlVG9Cb3VuZGFyeQBhZGphY2VudEZhY2VEaXJbdG1wRmlqay5mYWNlXVtmaWprLmZhY2VdID09IEtJAGZhY2VpamsuYwBfZmFjZUlqa1BlbnRUb0NlbGxCb3VuZGFyeQBhZGphY2VudEZhY2VEaXJbY2VudGVySUpLLmZhY2VdW2ZhY2UyXSA9PSBLSQBfZmFjZUlqa1RvQ2VsbEJvdW5kYXJ5AGgzSW5kZXguYwBjb21wYWN0Q2VsbHMAdmVjM1RvQ2VsbABjZWxsVG9DaGlsZFBvcwB2YWxpZGF0ZUNoaWxkUG9zAHJldkRpciAhPSBJTlZBTElEX0RJR0lUAGxvY2FsaWouYwBjZWxsVG9Mb2NhbElqawBiYXNlQ2VsbCAhPSBvcmlnaW5CYXNlQ2VsbAAhKG9yaWdpbk9uUGVudCAmJiBpbmRleE9uUGVudCkAYmFzZUNlbGwgPT0gb3JpZ2luQmFzZUNlbGwALi4vaW5jbHVkZS9jb29yZGlqay5oAF91cEFwN0NoZWNrZWQAX3VwQXA3ckNoZWNrZWQAYmFzZUNlbGwgIT0gSU5WQUxJRF9CQVNFX0NFTEwAbG9jYWxJamtUb0NlbGwAIV9pc0Jhc2VDZWxsUGVudGFnb24oYmFzZUNlbGwpAGJhc2VDZWxsUm90YXRpb25zID49IDAAZ3JpZFBhdGhDZWxsc0ludGVycG9sYXRlAHBvbHlmaWxsLmMAaXRlclN0ZXBQb2x5Z29uQ29tcGFjdAAwAHZlcnRleC5jAHZlcnRleFJvdGF0aW9ucwBjZWxsVG9WZXJ0ZXg=";var Po=28400;function _o(_){return _}function Dt(_){var G=/\b__Z[\w\d_]+/g;return _.replace(G,function(W){var F=W;return W===F?W:F+" ["+W+"]"})}function Mt(){var _=new Error;if(!_.stack){try{throw new Error(0)}catch(G){_=G}if(!_.stack)return"(no stack trace available)"}return _.stack.toString()}function Lo(){var _=Mt();return p.extraStackTrace&&(_+=`
`+p.extraStackTrace()),Dt(_)}function To(_,G,W,F){Re("Assertion failed: "+Se(_)+", at: "+[G?Se(G):"unknown filename",W,F?Se(F):"unknown function"])}function Et(){return Be.length}function Qo(_,G,W){je.set(je.subarray(G,G+W),_)}function Fo(_){return p.___errno_location&&(De[p.___errno_location()>>2]=_),_}function Oo(_){Re("OOM")}function Pt(_){try{var G=new ArrayBuffer(_);return G.byteLength!=_?void 0:(new Int8Array(G).set(Be),zo(G),kt(G),1)}catch{}}function Ro(_){var G=Et(),W=16777216,F=2147483648-W;if(_>F)return!1;for(var A=16777216,DA=Math.max(G,A);DA<_;)DA<=536870912?DA=Ne(2*DA,W):DA=Math.min(Ne((3*DA+2147483648)/4,W),F);var kA=Pt(DA);return!!kA}var Io=typeof atob=="function"?atob:function(_){var G="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=",W="",F,A,DA,kA,v,MA,te,qA=0;_=_.replace(/[^A-Za-z0-9\+\/\=]/g,"");do kA=G.indexOf(_.charAt(qA++)),v=G.indexOf(_.charAt(qA++)),MA=G.indexOf(_.charAt(qA++)),te=G.indexOf(_.charAt(qA++)),F=kA<<2|v>>4,A=(v&15)<<4|MA>>2,DA=(MA&3)<<6|te,W=W+String.fromCharCode(F),MA!==64&&(W=W+String.fromCharCode(A)),te!==64&&(W=W+String.fromCharCode(DA));while(qA<_.length);return W};function Go(_){try{for(var G=Io(_),W=new Uint8Array(G.length),F=0;F<G.length;++F)W[F]=G.charCodeAt(F);return W}catch{throw new Error("Converting base64 string to bytes failed.")}}function J0(_){if(Bt(_))return Go(_.slice(Z0.length))}var Uo={Math,Int8Array,Int32Array,Uint8Array,Float32Array,Float64Array},Ho={a:Re,b:uA,c:mA,d:To,e:Fo,f:Et,g:Qo,h:Ro,i:Oo,j:_o,k:Dt,l:Pt,m:Mt,n:Lo,o:Po,p:bt},z=(function(_,G,W){"almost asm";var F=new _.Int8Array(W),A=new _.Int32Array(W),DA=new _.Uint8Array(W),kA=new _.Float32Array(W),v=new _.Float64Array(W),MA=G.o|0,te=G.p|0,qA=_.Math.floor,zA=_.Math.abs,RA=_.Math.sqrt,pA=_.Math.cos,CA=_.Math.sin,w0=_.Math.tan,Vo=_.Math.acos,i0=_.Math.asin,Ft=_.Math.atan,Ae=_.Math.atan2,qe=_.Math.ceil,ae=_.Math.imul,er=_.Math.min,qo=_.Math.max,be=_.Math.clz32,$o=G.a,sA=G.b,x=G.c,cA=G.d,Ot=G.e,Wo=G.f,Yo=G.g,Zo=G.h,Ko=G.i,g=28416;function Jo(e){return F=new Int8Array(e),DA=new Uint8Array(e),A=new Int32Array(e),kA=new Float32Array(e),v=new Float64Array(e),W=e,!0}function Xo(e){e=e|0;var r=0;return r=g,g=g+e|0,g=g+15&-16,r|0}function Ai(){return g|0}function ei(e){e=e|0,g=e}function ri(e,r){e=e|0,r=r|0,g=e}function ti(e,r){e=e|0,r=r|0;var t=0,o=0,a=0;return(e|0)<0?(r=2,r|0):(e|0)>13780509?(r=C0(15,r)|0,r|0):(t=((e|0)<0)<<31>>31,a=FA(e|0,t|0,3,0)|0,o=x()|0,t=V(e|0,t|0,1,0)|0,t=FA(a|0,o|0,t|0,x()|0)|0,t=V(t|0,x()|0,1,0)|0,e=x()|0,A[r>>2]=t,A[r+4>>2]=e,r=0,r|0)}function Rt(e,r,t,o){return e=e|0,r=r|0,t=t|0,o=o|0,It(e,r,t,o,0)|0}function It(e,r,t,o,a){e=e|0,r=r|0,t=t|0,o=o|0,a=a|0;var i=0,s=0,l=0,n=0,f=0;if(n=g,g=g+16|0,s=n,!(Gt(e,r,t,o,a)|0))return o=0,g=n,o|0;do if((t|0)>=0){if((t|0)>13780509){if(i=C0(15,s)|0,i|0)break;l=s,s=A[l>>2]|0,l=A[l+4>>2]|0}else i=((t|0)<0)<<31>>31,f=FA(t|0,i|0,3,0)|0,l=x()|0,i=V(t|0,i|0,1,0)|0,i=FA(f|0,l|0,i|0,x()|0)|0,i=V(i|0,x()|0,1,0)|0,l=x()|0,A[s>>2]=i,A[s+4>>2]=l,s=i;if(_e(o|0,0,s<<3|0)|0,a|0){_e(a|0,0,s<<2|0)|0,i=ce(e,r,t,o,a,s,l,0)|0;break}i=ee(s,4)|0,i?(f=ce(e,r,t,o,i,s,l,0)|0,$(i),i=f):i=13}else i=2;while(!1);return f=i,g=n,f|0}function Gt(e,r,t,o,a){e=e|0,r=r|0,t=t|0,o=o|0,a=a|0;var i=0,s=0,l=0,n=0,f=0,u=0,d=0,m=0,h=0,c=0,k=0;if(k=g,g=g+16|0,h=k,c=k+8|0,m=h,A[m>>2]=e,A[m+4>>2]=r,(t|0)<0)return c=2,g=k,c|0;if(i=o,A[i>>2]=e,A[i+4>>2]=r,i=(a|0)!=0,i&&(A[a>>2]=0),BA(e,r)|0)return c=9,g=k,c|0;A[c>>2]=0;A:do if((t|0)>=1)if(i)for(u=1,f=0,d=0,m=1,i=e;;){if(!(f|d)){if(i=NA(i,r,4,c,h)|0,i|0)break A;if(r=h,i=A[r>>2]|0,r=A[r+4>>2]|0,BA(i,r)|0){i=9;break A}}if(i=NA(i,r,A[26864+(d<<2)>>2]|0,c,h)|0,i|0)break A;if(r=h,i=A[r>>2]|0,r=A[r+4>>2]|0,e=o+(u<<3)|0,A[e>>2]=i,A[e+4>>2]=r,A[a+(u<<2)>>2]=m,e=f+1|0,s=(e|0)==(m|0),l=d+1|0,n=(l|0)==6,BA(i,r)|0){i=9;break A}if(m=m+(n&s&1)|0,(m|0)>(t|0)){i=0;break}else u=u+1|0,f=s?0:e,d=s?n?0:l:d}else for(u=1,f=0,d=0,m=1,i=e;;){if(!(f|d)){if(i=NA(i,r,4,c,h)|0,i|0)break A;if(r=h,i=A[r>>2]|0,r=A[r+4>>2]|0,BA(i,r)|0){i=9;break A}}if(i=NA(i,r,A[26864+(d<<2)>>2]|0,c,h)|0,i|0)break A;if(r=h,i=A[r>>2]|0,r=A[r+4>>2]|0,e=o+(u<<3)|0,A[e>>2]=i,A[e+4>>2]=r,e=f+1|0,s=(e|0)==(m|0),l=d+1|0,n=(l|0)==6,BA(i,r)|0){i=9;break A}if(m=m+(n&s&1)|0,(m|0)>(t|0)){i=0;break}else u=u+1|0,f=s?0:e,d=s?n?0:l:d}else i=0;while(!1);return c=i,g=k,c|0}function ce(e,r,t,o,a,i,s,l){e=e|0,r=r|0,t=t|0,o=o|0,a=a|0,i=i|0,s=s|0,l=l|0;var n=0,f=0,u=0,d=0,m=0,h=0,c=0,k=0,y=0,D=0;if(k=g,g=g+16|0,h=k+8|0,c=k,n=ye(e|0,r|0,i|0,s|0)|0,u=x()|0,d=o+(n<<3)|0,y=d,D=A[y>>2]|0,y=A[y+4>>2]|0,f=(D|0)==(e|0)&(y|0)==(r|0),!((D|0)==0&(y|0)==0|f))do n=V(n|0,u|0,1,0)|0,n=Pe(n|0,x()|0,i|0,s|0)|0,u=x()|0,d=o+(n<<3)|0,D=d,y=A[D>>2]|0,D=A[D+4>>2]|0,f=(y|0)==(e|0)&(D|0)==(r|0);while(!((y|0)==0&(D|0)==0|f));if(n=a+(n<<2)|0,f&&(A[n>>2]|0)<=(l|0)||(D=d,A[D>>2]=e,A[D+4>>2]=r,A[n>>2]=l,(l|0)>=(t|0)))return D=0,g=k,D|0;switch(f=l+1|0,A[h>>2]=0,n=NA(e,r,2,h,c)|0,n|0){case 9:{m=9;break}case 0:{n=c,n=ce(A[n>>2]|0,A[n+4>>2]|0,t,o,a,i,s,f)|0,n||(m=9);break}default:}A:do if((m|0)==9){switch(A[h>>2]=0,n=NA(e,r,3,h,c)|0,n|0){case 9:break;case 0:{if(n=c,n=ce(A[n>>2]|0,A[n+4>>2]|0,t,o,a,i,s,f)|0,n|0)break A;break}default:break A}switch(A[h>>2]=0,n=NA(e,r,1,h,c)|0,n|0){case 9:break;case 0:{if(n=c,n=ce(A[n>>2]|0,A[n+4>>2]|0,t,o,a,i,s,f)|0,n|0)break A;break}default:break A}switch(A[h>>2]=0,n=NA(e,r,5,h,c)|0,n|0){case 9:break;case 0:{if(n=c,n=ce(A[n>>2]|0,A[n+4>>2]|0,t,o,a,i,s,f)|0,n|0)break A;break}default:break A}switch(A[h>>2]=0,n=NA(e,r,4,h,c)|0,n|0){case 9:break;case 0:{if(n=c,n=ce(A[n>>2]|0,A[n+4>>2]|0,t,o,a,i,s,f)|0,n|0)break A;break}default:break A}switch(A[h>>2]=0,n=NA(e,r,6,h,c)|0,n|0){case 9:break;case 0:{if(n=c,n=ce(A[n>>2]|0,A[n+4>>2]|0,t,o,a,i,s,f)|0,n|0)break A;break}default:break A}return D=0,g=k,D|0}while(!1);return D=n,g=k,D|0}function NA(e,r,t,o,a){e=e|0,r=r|0,t=t|0,o=o|0,a=a|0;var i=0,s=0,l=0,n=0,f=0,u=0,d=0,m=0,h=0,c=0;if(t>>>0>6)return a=1,a|0;s=(A[o>>2]|0)%6|0,A[o>>2]=s;A:do if((s|0)>0)for(i=0;;){switch(t|0){case 1:{t=5;break}case 5:{t=4;break}case 4:{t=6;break}case 6:{t=2;break}case 2:{t=3;break}case 3:{t=1;break}default:}if(i=i+1|0,(i|0)==(s|0))break A}while(!1);if(d=I(e|0,r|0,45)|0,x()|0,u=d&127,u>>>0>121)return a=5,a|0;n=oe(e,r)|0,i=I(e|0,r|0,52)|0,x()|0,i=i&15;A:do if(!i)f=15;else{for(;;){if(s=(15-i|0)*3|0,l=I(e|0,r|0,s|0)|0,x()|0,l=l&7,(l|0)==7){r=5;break}if(c=(fe(i)|0)==0,i=i+-1|0,m=N(7,0,s|0)|0,r=r&~(x()|0),h=N(A[(c?432:16)+(l*28|0)+(t<<2)>>2]|0,0,s|0)|0,s=x()|0,t=A[(c?640:224)+(l*28|0)+(t<<2)>>2]|0,e=h|e&~m,r=s|r,!t){t=0;break A}if(!i){f=15;break A}}return r|0}while(!1);(f|0)==15&&(c=A[848+(u*28|0)+(t<<2)>>2]|0,h=N(c|0,0,45)|0,e=h|e,r=x()|0|r&-1040385,t=A[4272+(u*28|0)+(t<<2)>>2]|0,(c&127|0)==127&&(c=N(A[848+(u*28|0)+20>>2]|0,0,45)|0,r=x()|0|r&-1040385,t=A[4272+(u*28|0)+20>>2]|0,e=Ie(c|e,r)|0,r=x()|0,A[o>>2]=(A[o>>2]|0)+1)),l=I(e|0,r|0,45)|0,x()|0,l=l&127;A:do if(TA(l)|0){e:do if((oe(e,r)|0)==1){if((u|0)!=(l|0))if(Nt(l,A[7696+(u*28|0)>>2]|0)|0){e=pr(e,r)|0,s=1,r=x()|0;break}else cA(27634,26928,533,26936);switch(n|0){case 3:{e=Ie(e,r)|0,r=x()|0,A[o>>2]=(A[o>>2]|0)+1,s=0;break e}case 5:{e=pr(e,r)|0,r=x()|0,A[o>>2]=(A[o>>2]|0)+5,s=0;break e}case 0:return c=9,c|0;default:return c=1,c|0}}else s=0;while(!1);if((t|0)>0){i=0;do e=dr(e,r)|0,r=x()|0,i=i+1|0;while((i|0)!=(t|0))}if((u|0)!=(l|0)){if(!(rr(l)|0)){if((s|0)!=0|(oe(e,r)|0)!=5)break;A[o>>2]=(A[o>>2]|0)+1;break}switch(d&127){case 8:case 118:break A;default:}(oe(e,r)|0)!=3&&(A[o>>2]=(A[o>>2]|0)+1)}}else if((t|0)>0){i=0;do e=Ie(e,r)|0,r=x()|0,i=i+1|0;while((i|0)!=(t|0))}while(!1);return A[o>>2]=((A[o>>2]|0)+t|0)%6|0,c=a,A[c>>2]=e,A[c+4>>2]=r,c=0,c|0}function ai(e,r,t,o){return e=e|0,r=r|0,t=t|0,o=o|0,Ut(e,r,t,o)|0?(_e(o|0,0,t*48|0)|0,o=oi(e,r,t,o)|0,o|0):(o=0,o|0)}function Ut(e,r,t,o){e=e|0,r=r|0,t=t|0,o=o|0;var a=0,i=0,s=0,l=0,n=0,f=0,u=0,d=0,m=0,h=0,c=0;if(c=g,g=g+16|0,m=c,h=c+8|0,d=m,A[d>>2]=e,A[d+4>>2]=r,(t|0)<0)return h=2,g=c,h|0;if(!t)return h=o,A[h>>2]=e,A[h+4>>2]=r,h=0,g=c,h|0;A[h>>2]=0;A:do if(BA(e,r)|0)e=9;else{a=0,d=e;do{if(e=NA(d,r,4,h,m)|0,e|0)break A;if(r=m,d=A[r>>2]|0,r=A[r+4>>2]|0,a=a+1|0,BA(d,r)|0){e=9;break A}}while((a|0)<(t|0));u=o,A[u>>2]=d,A[u+4>>2]=r,u=t+-1|0,f=0,e=1;do{if(a=26864+(f<<2)|0,(f|0)==5)for(s=A[a>>2]|0,i=0,a=e;;){if(e=m,e=NA(A[e>>2]|0,A[e+4>>2]|0,s,h,m)|0,e|0)break A;if((i|0)!=(u|0))if(n=m,l=A[n>>2]|0,n=A[n+4>>2]|0,e=o+(a<<3)|0,A[e>>2]=l,A[e+4>>2]=n,!(BA(l,n)|0))e=a+1|0;else{e=9;break A}else e=a;if(i=i+1|0,(i|0)>=(t|0))break;a=e}else for(s=m,n=A[a>>2]|0,l=0,a=e,i=A[s>>2]|0,s=A[s+4>>2]|0;;){if(e=NA(i,s,n,h,m)|0,e|0)break A;if(s=m,i=A[s>>2]|0,s=A[s+4>>2]|0,e=o+(a<<3)|0,A[e>>2]=i,A[e+4>>2]=s,e=a+1|0,BA(i,s)|0){e=9;break A}if(l=l+1|0,(l|0)>=(t|0))break;a=e}f=f+1|0}while(f>>>0<6);e=m,e=(d|0)==(A[e>>2]|0)&&(r|0)==(A[e+4>>2]|0)?0:9}while(!1);return h=e,g=c,h|0}function oi(e,r,t,o){e=e|0,r=r|0,t=t|0,o=o|0;var a=0,i=0,s=0,l=0,n=0,f=0,u=0,d=0,m=0;if(d=g,g=g+16|0,s=d,!t)return A[o>>2]=e,A[o+4>>2]=r,o=0,g=d,o|0;do if((t|0)>=0){if((t|0)>13780509){if(a=C0(15,s)|0,a|0)break;i=s,a=A[i>>2]|0,i=A[i+4>>2]|0}else a=((t|0)<0)<<31>>31,u=FA(t|0,a|0,3,0)|0,i=x()|0,a=V(t|0,a|0,1,0)|0,a=FA(u|0,i|0,a|0,x()|0)|0,a=V(a|0,x()|0,1,0)|0,i=x()|0,u=s,A[u>>2]=a,A[u+4>>2]=i;if(f=ee(a,8)|0,!f)a=13;else{if(u=ee(a,4)|0,!u){$(f),a=13;break}if(a=ce(e,r,t,f,u,a,i,0)|0,a|0){$(f),$(u);break}if(r=A[s>>2]|0,s=A[s+4>>2]|0,(s|0)>0|(s|0)==0&r>>>0>0){a=0,l=0,n=0;do e=f+(l<<3)|0,i=A[e>>2]|0,e=A[e+4>>2]|0,!((i|0)==0&(e|0)==0)&&(A[u+(l<<2)>>2]|0)==(t|0)&&(m=o+(a<<3)|0,A[m>>2]=i,A[m+4>>2]=e,a=a+1|0),l=V(l|0,n|0,1,0)|0,n=x()|0;while((n|0)<(s|0)|(n|0)==(s|0)&l>>>0<r>>>0)}$(f),$(u),a=0}}else a=2;while(!1);return m=a,g=d,m|0}function k0(e,r,t,o){e=e|0,r=r|0,t=t|0,o=o|0;var a=0,i=0,s=0,l=0,n=0,f=0;for(l=g,g=g+16|0,i=l,s=l+8|0,a=(BA(e,r)|0)==0,a=a?1:2;;){if(A[s>>2]=0,f=(NA(e,r,a,s,i)|0)==0,n=i,f&((A[n>>2]|0)==(t|0)?(A[n+4>>2]|0)==(o|0):0)){e=4;break}if(a=a+1|0,a>>>0>=7){a=7,e=4;break}}return(e|0)==4?(g=l,a|0):0}function ii(e,r,t,o){e=e|0,r=r|0,t=t|0,o=o|0;var a=0,i=0,s=0,l=0,n=0,f=0;if(l=g,g=g+48|0,a=l+16|0,i=l+8|0,s=l,t=m0(t)|0,t|0)return s=t,g=l,s|0;if(f=e,n=A[f+4>>2]|0,t=i,A[t>>2]=A[f>>2],A[t+4>>2]=n,sa(i,a),t=$t(a,r,s)|0,!t){if(r=A[i>>2]|0,i=A[e+8>>2]|0,(i|0)>0){a=A[e+12>>2]|0,t=0;do r=(A[a+(t<<3)>>2]|0)+r|0,t=t+1|0;while((t|0)<(i|0))}t=s,a=A[t>>2]|0,t=A[t+4>>2]|0,i=((r|0)<0)<<31>>31,(t|0)<(i|0)|(t|0)==(i|0)&a>>>0<r>>>0?(t=s,A[t>>2]=r,A[t+4>>2]=i,t=i):r=a,n=V(r|0,t|0,12,0)|0,f=x()|0,t=s,A[t>>2]=n,A[t+4>>2]=f,t=o,A[t>>2]=n,A[t+4>>2]=f,t=0}return f=t,g=l,f|0}function Ht(e,r,t,o,a,i,s){e=e|0,r=r|0,t=t|0,o=o|0,a=a|0,i=i|0,s=s|0;var l=0,n=0,f=0,u=0,d=0,m=0,h=0,c=0,k=0,y=0,D=0,w=0,E=0,S=0,Q=0,R=0,P=0,M=0,q=0,O=0,K=0,H=0,j=0,gA=0,xA=0,KA=0,nA=0,vA=0,re=0;if(xA=g,g=g+64|0,K=xA+48|0,H=xA+32|0,j=xA+24|0,Q=xA+8|0,R=xA,n=A[e>>2]|0,(n|0)<=0)return gA=0,g=xA,gA|0;for(P=e+4|0,M=K+8|0,q=H+8|0,O=Q+8|0,l=0,E=0;;){f=A[P>>2]|0,w=f+(E<<4)|0,A[K>>2]=A[w>>2],A[K+4>>2]=A[w+4>>2],A[K+8>>2]=A[w+8>>2],A[K+12>>2]=A[w+12>>2],(E|0)==(n+-1|0)?(A[H>>2]=A[f>>2],A[H+4>>2]=A[f+4>>2],A[H+8>>2]=A[f+8>>2],A[H+12>>2]=A[f+12>>2]):(w=f+(E+1<<4)|0,A[H>>2]=A[w>>2],A[H+4>>2]=A[w+4>>2],A[H+8>>2]=A[w+8>>2],A[H+12>>2]=A[w+12>>2]),n=ki(K,H,o,j)|0;A:do if(n)f=0,l=n;else if(n=j,f=A[n>>2]|0,n=A[n+4>>2]|0,(n|0)>0|(n|0)==0&f>>>0>0){D=0,w=0;e:for(;;){if(nA=1/(+(f>>>0)+4294967296*+(n|0)),re=+v[K>>3],n=jA(f|0,n|0,D|0,w|0)|0,vA=+(n>>>0)+4294967296*+(x()|0),KA=+(D>>>0)+4294967296*+(w|0),v[Q>>3]=nA*(re*vA)+nA*(+v[H>>3]*KA),v[O>>3]=nA*(+v[M>>3]*vA)+nA*(+v[q>>3]*KA),n=mr(Q,o,R)|0,n|0){l=n;break}y=R,k=A[y>>2]|0,y=A[y+4>>2]|0,m=ye(k|0,y|0,r|0,t|0)|0,u=x()|0,n=s+(m<<3)|0,d=n,f=A[d>>2]|0,d=A[d+4>>2]|0;r:do if((f|0)==0&(d|0)==0)S=n,gA=16;else for(h=0,c=0;;){if((h|0)>(t|0)|(h|0)==(t|0)&c>>>0>r>>>0){l=1;break e}if((f|0)==(k|0)&(d|0)==(y|0))break r;if(n=V(m|0,u|0,1,0)|0,m=Pe(n|0,x()|0,r|0,t|0)|0,u=x()|0,c=V(c|0,h|0,1,0)|0,h=x()|0,n=s+(m<<3)|0,d=n,f=A[d>>2]|0,d=A[d+4>>2]|0,(f|0)==0&(d|0)==0){S=n,gA=16;break}}while(!1);if((gA|0)==16&&(gA=0,!((k|0)==0&(y|0)==0))&&(c=S,A[c>>2]=k,A[c+4>>2]=y,c=i+(A[a>>2]<<3)|0,A[c>>2]=k,A[c+4>>2]=y,c=a,c=V(A[c>>2]|0,A[c+4>>2]|0,1,0)|0,k=x()|0,y=a,A[y>>2]=c,A[y+4>>2]=k),D=V(D|0,w|0,1,0)|0,w=x()|0,n=j,f=A[n>>2]|0,n=A[n+4>>2]|0,!((n|0)>(w|0)|(n|0)==(w|0)&f>>>0>D>>>0)){f=1;break A}}f=0}else f=1;while(!1);if(E=E+1|0,!f){gA=21;break}if(n=A[e>>2]|0,(E|0)>=(n|0)){l=0,gA=21;break}}return(gA|0)==21?(g=xA,l|0):0}function si(e,r,t,o){e=e|0,r=r|0,t=t|0,o=o|0;var a=0,i=0,s=0,l=0,n=0,f=0,u=0,d=0,m=0,h=0,c=0,k=0,y=0,D=0,w=0,E=0,S=0,Q=0,R=0,P=0,M=0,q=0,O=0,K=0,H=0,j=0,gA=0,xA=0,KA=0,nA=0,vA=0;if(vA=g,g=g+112|0,gA=vA+80|0,n=vA+72|0,xA=vA,KA=vA+56|0,a=m0(t)|0,a|0)return nA=a,g=vA,nA|0;if(f=e+8|0,nA=QA((A[f>>2]<<5)+32|0)|0,!nA)return nA=13,g=vA,nA|0;if(kr(e,nA),a=m0(t)|0,!a){if(H=e,j=A[H+4>>2]|0,a=n,A[a>>2]=A[H>>2],A[a+4>>2]=j,sa(n,gA),a=$t(gA,r,xA)|0,a)H=0,j=0;else{if(a=A[n>>2]|0,i=A[f>>2]|0,(i|0)>0){s=A[e+12>>2]|0,t=0;do a=(A[s+(t<<3)>>2]|0)+a|0,t=t+1|0;while((t|0)!=(i|0));t=a}else t=a;a=xA,i=A[a>>2]|0,a=A[a+4>>2]|0,s=((t|0)<0)<<31>>31,(a|0)<(s|0)|(a|0)==(s|0)&i>>>0<t>>>0?(a=xA,A[a>>2]=t,A[a+4>>2]=s,a=s):t=i,H=V(t|0,a|0,12,0)|0,j=x()|0,a=xA,A[a>>2]=H,A[a+4>>2]=j,a=0}if(!a){if(t=ee(H,8)|0,!t)return $(nA),nA=13,g=vA,nA|0;if(l=ee(H,8)|0,!l)return $(nA),$(t),nA=13,g=vA,nA|0;O=gA,A[O>>2]=0,A[O+4>>2]=0,O=e,K=A[O+4>>2]|0,a=n,A[a>>2]=A[O>>2],A[a+4>>2]=K,a=Ht(n,H,j,r,gA,t,l)|0;A:do if(a)$(t),$(l),$(nA);else{e:do if((A[f>>2]|0)>0){for(s=e+12|0,i=0;a=Ht((A[s>>2]|0)+(i<<3)|0,H,j,r,gA,t,l)|0,i=i+1|0,!(a|0);)if((i|0)>=(A[f>>2]|0))break e;$(t),$(l),$(nA);break A}while(!1);(j|0)>0|(j|0)==0&H>>>0>0&&_e(l|0,0,H<<3|0)|0,K=gA,O=A[K+4>>2]|0;e:do if((O|0)>0|(O|0)==0&(A[K>>2]|0)>>>0>0){P=t,M=l,q=t,O=l,K=t,a=t,S=t,Q=l,R=l,t=l;r:for(;;){for(y=0,D=0,w=0,E=0,i=0,s=0;;){l=xA,n=l+56|0;do A[l>>2]=0,l=l+4|0;while((l|0)<(n|0));if(r=P+(y<<3)|0,f=A[r>>2]|0,r=A[r+4>>2]|0,Gt(f,r,1,xA,0)|0){l=xA,n=l+56|0;do A[l>>2]=0,l=l+4|0;while((l|0)<(n|0));l=ee(7,4)|0,l|0&&(ce(f,r,1,xA,l,7,0,0)|0,$(l))}for(k=0;;){c=xA+(k<<3)|0,h=A[c>>2]|0,c=A[c+4>>2]|0;t:do if((h|0)==0&(c|0)==0)l=i,n=s;else{if(u=ye(h|0,c|0,H|0,j|0)|0,f=x()|0,l=o+(u<<3)|0,r=l,n=A[r>>2]|0,r=A[r+4>>2]|0,!((n|0)==0&(r|0)==0)){d=0,m=0;do{if((d|0)>(j|0)|(d|0)==(j|0)&m>>>0>H>>>0)break r;if((n|0)==(h|0)&(r|0)==(c|0)){l=i,n=s;break t}l=V(u|0,f|0,1,0)|0,u=Pe(l|0,x()|0,H|0,j|0)|0,f=x()|0,m=V(m|0,d|0,1,0)|0,d=x()|0,l=o+(u<<3)|0,r=l,n=A[r>>2]|0,r=A[r+4>>2]|0}while(!((n|0)==0&(r|0)==0))}if((h|0)==0&(c|0)==0){l=i,n=s;break}Ye(h,c,KA)|0,br(e,nA,KA)|0&&(m=V(i|0,s|0,1,0)|0,s=x()|0,d=l,A[d>>2]=h,A[d+4>>2]=c,i=M+(i<<3)|0,A[i>>2]=h,A[i+4>>2]=c,i=m),l=i,n=s}while(!1);if(k=k+1|0,k>>>0>=7)break;i=l,s=n}if(y=V(y|0,D|0,1,0)|0,D=x()|0,w=V(w|0,E|0,1,0)|0,E=x()|0,s=gA,i=A[s>>2]|0,s=A[s+4>>2]|0,(E|0)<(s|0)|(E|0)==(s|0)&w>>>0<i>>>0)i=l,s=n;else break}if((s|0)>0|(s|0)==0&i>>>0>0){i=0,s=0;do E=P+(i<<3)|0,A[E>>2]=0,A[E+4>>2]=0,i=V(i|0,s|0,1,0)|0,s=x()|0,E=gA,w=A[E+4>>2]|0;while((s|0)<(w|0)|((s|0)==(w|0)?i>>>0<(A[E>>2]|0)>>>0:0))}if(E=gA,A[E>>2]=l,A[E+4>>2]=n,(n|0)>0|(n|0)==0&l>>>0>0)k=t,y=R,D=K,w=Q,E=M,t=S,R=a,Q=q,S=k,a=y,K=O,O=D,q=w,M=P,P=E;else break e}$(q),$(O),$(nA),a=1;break A}else a=l;while(!1);$(nA),$(t),$(a),a=0}while(!1);return nA=a,g=vA,nA|0}}return $(nA),nA=a,g=vA,nA|0}function li(e,r,t){e=e|0,r=r|0,t=t|0;var o=0,a=0,i=0,s=0,l=0,n=0,f=0;if(l=g,g=g+16|0,s=l,e=yi(e,r,((r|0)<0)<<31>>31,s)|0,e|0)return s=e,g=l,s|0;if(i=as(s,t)|0,t=s+4|0,(A[s>>2]|0)>0){r=0;do{if(a=A[t>>2]|0,o=a+(r<<4)+4|0,$(A[o>>2]|0),A[o>>2]=0,A[a+(r<<4)>>2]=0,o=a+(r<<4)+8|0,a=a+(r<<4)+12|0,(A[o>>2]|0)>0){e=0;do n=A[a>>2]|0,f=n+(e<<3)+4|0,$(A[f>>2]|0),A[f>>2]=0,A[n+(e<<3)>>2]=0,e=e+1|0;while((e|0)<(A[o>>2]|0))}$(A[a>>2]|0),A[a>>2]=0,A[o>>2]=0,r=r+1|0}while((r|0)<(A[s>>2]|0))}return $(A[t>>2]|0),A[t>>2]=0,A[s>>2]=0,f=i,g=l,f|0}function ne(e,r){e=e|0,r=r|0;var t=0,o=0,a=0,i=0,s=0,l=0,n=0,f=0,u=0,d=0;if(s=A[e>>2]|0,(s|0)<=0)return a=0,o=0,s=a<0,o=12.566370614359172-o,o=a+o,a=s?o:a,v[r>>3]=a,0;if(i=A[e+4>>2]|0,e=(s|0)!=1&1,l=+v[i>>3]*.5+.7853981633974483,a=+v[i+(e<<4)>>3]*.5+.7853981633974483,t=+CA(+l)*+CA(+a),o=+v[i+(e<<4)+8>>3]-+v[i+8>>3],t=+Ae(+(+CA(+o)*t),+(+pA(+l)*+pA(+a)+ +pA(+o)*t))*-2,o=t+0,t=o-t,(s|0)==1)return l=o,a=t,s=l<0,a=12.566370614359172-a,a=l+a,l=s?a:l,v[r>>3]=l,0;for(e=1,a=o;u=e,e=e+1|0,d=(e|0)%(s|0)|0,f=+v[i+(u<<4)>>3]*.5+.7853981633974483,n=+v[i+(d<<4)>>3]*.5+.7853981633974483,o=+CA(+f)*+CA(+n),l=+v[i+(d<<4)+8>>3]-+v[i+(u<<4)+8>>3],t=+Ae(+(+CA(+l)*o),+(+pA(+f)*+pA(+n)+ +pA(+l)*o))*-2-t,o=a+t,t=o-a-t,!((e|0)>=(s|0));)a=o;return d=o<0,f=12.566370614359172-t,f=o+f,f=d?f:o,v[r>>3]=f,0}function ni(e,r,t){e=e|0,r=r|0,t=t|0;var o=0,a=0,i=0,s=0;return s=g,g=g+192|0,o=s+176|0,a=s,i=s+168|0,e=Ge(e,r,a)|0,e|0?(i=e,g=s,i|0):(A[i>>2]=A[a>>2],A[i+4>>2]=a+8,A[o>>2]=A[i>>2],A[o+4>>2]=A[i+4>>2],ne(o,t)|0,i=0,g=s,i|0)}function fi(e,r,t){e=e|0,r=r|0,t=t|0;var o=0,a=0,i=0,s=0;return s=g,g=g+192|0,o=s+176|0,a=s,i=s+168|0,e=Ge(e,r,a)|0,e?(i=e,g=s,i|0):(A[i>>2]=A[a>>2],A[i+4>>2]=a+8,A[o>>2]=A[i>>2],A[o+4>>2]=A[i+4>>2],ne(o,t)|0,v[t>>3]=+v[t>>3]*4058973249931477e-8,i=0,g=s,i|0)}function ui(e,r,t){e=e|0,r=r|0,t=t|0;var o=0,a=0,i=0,s=0;return s=g,g=g+192|0,o=s+176|0,a=s,i=s+168|0,e=Ge(e,r,a)|0,e?(i=e,g=s,i|0):(A[i>>2]=A[a>>2],A[i+4>>2]=a+8,A[o>>2]=A[i>>2],A[o+4>>2]=A[i+4>>2],ne(o,t)|0,v[t>>3]=+v[t>>3]*4058973249931477e-8*1e6,i=0,g=s,i|0)}function TA(e){return e=e|0,e>>>0>121?(e=0,e|0):(e=A[7696+(e*28|0)+16>>2]|0,e|0)}function rr(e){return e=e|0,(e|0)==4|(e|0)==117|0}function zt(e){return e=e|0,A[11120+((A[e>>2]|0)*216|0)+((A[e+4>>2]|0)*72|0)+((A[e+8>>2]|0)*24|0)+(A[e+12>>2]<<3)>>2]|0}function di(e){return e=e|0,A[11120+((A[e>>2]|0)*216|0)+((A[e+4>>2]|0)*72|0)+((A[e+8>>2]|0)*24|0)+(A[e+12>>2]<<3)+4>>2]|0}function pi(e,r){e=e|0,r=r|0,e=7696+(e*28|0)|0,A[r>>2]=A[e>>2],A[r+4>>2]=A[e+4>>2],A[r+8>>2]=A[e+8>>2],A[r+12>>2]=A[e+12>>2]}function mi(e,r){e=e|0,r=r|0;var t=0,o=0;if(r>>>0>20)return r=-1,r|0;do if((A[11120+(r*216|0)>>2]|0)!=(e|0))if((A[11120+(r*216|0)+8>>2]|0)!=(e|0))if((A[11120+(r*216|0)+16>>2]|0)!=(e|0))if((A[11120+(r*216|0)+24>>2]|0)!=(e|0))if((A[11120+(r*216|0)+32>>2]|0)!=(e|0))if((A[11120+(r*216|0)+40>>2]|0)!=(e|0))if((A[11120+(r*216|0)+48>>2]|0)!=(e|0))if((A[11120+(r*216|0)+56>>2]|0)!=(e|0))if((A[11120+(r*216|0)+64>>2]|0)!=(e|0))if((A[11120+(r*216|0)+72>>2]|0)!=(e|0))if((A[11120+(r*216|0)+80>>2]|0)!=(e|0))if((A[11120+(r*216|0)+88>>2]|0)!=(e|0))if((A[11120+(r*216|0)+96>>2]|0)!=(e|0))if((A[11120+(r*216|0)+104>>2]|0)!=(e|0))if((A[11120+(r*216|0)+112>>2]|0)!=(e|0))if((A[11120+(r*216|0)+120>>2]|0)!=(e|0))if((A[11120+(r*216|0)+128>>2]|0)!=(e|0))if((A[11120+(r*216|0)+136>>2]|0)==(e|0))e=2,t=1,o=2;else{if((A[11120+(r*216|0)+144>>2]|0)==(e|0)){e=0,t=2,o=0;break}if((A[11120+(r*216|0)+152>>2]|0)==(e|0)){e=0,t=2,o=1;break}if((A[11120+(r*216|0)+160>>2]|0)==(e|0)){e=0,t=2,o=2;break}if((A[11120+(r*216|0)+168>>2]|0)==(e|0)){e=1,t=2,o=0;break}if((A[11120+(r*216|0)+176>>2]|0)==(e|0)){e=1,t=2,o=1;break}if((A[11120+(r*216|0)+184>>2]|0)==(e|0)){e=1,t=2,o=2;break}if((A[11120+(r*216|0)+192>>2]|0)==(e|0)){e=2,t=2,o=0;break}if((A[11120+(r*216|0)+200>>2]|0)==(e|0)){e=2,t=2,o=1;break}if((A[11120+(r*216|0)+208>>2]|0)==(e|0)){e=2,t=2,o=2;break}else e=-1;return e|0}else e=2,t=1,o=1;else e=2,t=1,o=0;else e=1,t=1,o=2;else e=1,t=1,o=1;else e=1,t=1,o=0;else e=0,t=1,o=2;else e=0,t=1,o=1;else e=0,t=1,o=0;else e=2,t=0,o=2;else e=2,t=0,o=1;else e=2,t=0,o=0;else e=1,t=0,o=2;else e=1,t=0,o=1;else e=1,t=0,o=0;else e=0,t=0,o=2;else e=0,t=0,o=1;else e=0,t=0,o=0;while(!1);return r=A[11120+(r*216|0)+(t*72|0)+(e*24|0)+(o<<3)+4>>2]|0,r|0}function Nt(e,r){return e=e|0,r=r|0,(A[7696+(e*28|0)+20>>2]|0)==(r|0)?(r=1,r|0):(r=(A[7696+(e*28|0)+24>>2]|0)==(r|0),r|0)}function tr(e,r){return e=e|0,r=r|0,A[848+(e*28|0)+(r<<2)>>2]|0}function ar(e,r){return e=e|0,r=r|0,(A[848+(e*28|0)>>2]|0)==(r|0)?(r=0,r|0):(A[848+(e*28|0)+4>>2]|0)==(r|0)?(r=1,r|0):(A[848+(e*28|0)+8>>2]|0)==(r|0)?(r=2,r|0):(A[848+(e*28|0)+12>>2]|0)==(r|0)?(r=3,r|0):(A[848+(e*28|0)+16>>2]|0)==(r|0)?(r=4,r|0):(A[848+(e*28|0)+20>>2]|0)==(r|0)?(r=5,r|0):((A[848+(e*28|0)+24>>2]|0)==(r|0)?6:7)|0}function hi(){return 122}function ci(e){e=e|0;var r=0,t=0,o=0;r=0;do N(r|0,0,45)|0,o=x()|0|134225919,t=e+(r<<3)|0,A[t>>2]=-1,A[t+4>>2]=o,r=r+1|0;while((r|0)!=122);return 0}function gi(e){e=e|0;var r=0,t=0,o=0;return o=+v[e+16>>3],t=+v[e+24>>3],r=o-t,+(o<t?r+6.283185307179586:r)}function xi(e){return e=e|0,+v[e+16>>3]<+v[e+24>>3]|0}function vi(e){return e=e|0,+(+v[e>>3]-+v[e+8>>3])}function jt(e,r){e=e|0,r=r|0;var t=0,o=0,a=0;return t=+v[r>>3],!(t>=+v[e+8>>3])||!(t<=+v[e>>3])?(r=0,r|0):(o=+v[e+16>>3],t=+v[e+24>>3],a=+v[r+8>>3],r=a>=t,e=a<=o&1,o<t?r&&(e=1):r||(e=0),r=(e|0)!=0,r|0)}function or(e,r){e=e|0,r=r|0;var t=0,o=0,a=0,i=0,s=0,l=0,n=0,f=0,u=0;return+v[e>>3]<+v[r+8>>3]||+v[e+8>>3]>+v[r>>3]?(o=0,o|0):(i=+v[e+16>>3],t=e+24|0,u=+v[t>>3],s=i<u,o=r+16|0,f=+v[o>>3],a=r+24|0,n=+v[a>>3],l=f<n,r=u-f<n-i,e=s?l|r?1:2:0,r=l?s?1:r?2:1:0,i=+se(i,e),i<+se(+v[a>>3],r)||(u=+se(+v[t>>3],e),u>+se(+v[o>>3],r))?(l=0,l|0):(l=1,l|0))}function wi(e,r,t,o){e=e|0,r=r|0,t=t|0,o=o|0;var a=0,i=0,s=0,l=0,n=0;i=+v[e+16>>3],n=+v[e+24>>3],e=i<n,l=+v[r+16>>3],s=+v[r+24>>3],a=l<s,r=n-l<s-i,A[t>>2]=e?a|r?1:2:0,A[o>>2]=a?e?1:r?2:1:0}function Vt(e,r){e=e|0,r=r|0;var t=0,o=0,a=0,i=0,s=0,l=0,n=0,f=0,u=0;return+v[e>>3]<+v[r>>3]||+v[e+8>>3]>+v[r+8>>3]?(o=0,o|0):(o=e+16|0,n=+v[o>>3],i=+v[e+24>>3],s=n<i,t=r+16|0,u=+v[t>>3],a=r+24|0,f=+v[a>>3],l=u<f,r=i-u<f-n,e=s?l|r?1:2:0,r=l?s?1:r?2:1:0,i=+se(i,e),i<=+se(+v[a>>3],r)?(u=+se(+v[o>>3],e),l=u>=+se(+v[t>>3],r),l|0):(l=0,l|0))}function qt(e,r){e=e|0,r=r|0;var t=0,o=0,a=0,i=0,s=0,l=0;a=g,g=g+176|0,o=a,A[o>>2]=4,l=+v[r>>3],v[o+8>>3]=l,i=+v[r+16>>3],v[o+16>>3]=i,v[o+24>>3]=l,l=+v[r+24>>3],v[o+32>>3]=l,s=+v[r+8>>3],v[o+40>>3]=s,v[o+48>>3]=l,v[o+56>>3]=s,v[o+64>>3]=i,r=o+72|0,t=r+96|0;do A[r>>2]=0,r=r+4|0;while((r|0)<(t|0));me(e|0,o|0,168)|0,g=a}function $t(e,r,t){e=e|0,r=r|0,t=t|0;var o=0,a=0,i=0,s=0,l=0,n=0,f=0,u=0,d=0,m=0,h=0,c=0,k=0,y=0;c=g,g=g+288|0,u=c+264|0,d=c+96|0,f=c,l=f,n=l+96|0;do A[l>>2]=0,l=l+4|0;while((l|0)<(n|0));return r=cr(r,f)|0,r|0?(h=r,g=c,h|0):(n=f,f=A[n>>2]|0,n=A[n+4>>2]|0,Ye(f,n,u)|0,Ge(f,n,d)|0,s=+u0(u,d+8|0),v[u>>3]=+v[e>>3],n=u+8|0,v[n>>3]=+v[e+16>>3],v[d>>3]=+v[e+8>>3],f=d+8|0,v[f>>3]=+v[e+24>>3],a=+u0(u,d),y=+v[n>>3]-+v[f>>3],i=+zA(+y),k=+v[u>>3]-+v[d>>3],o=+zA(+k),!(y==0|k==0)&&(y=+wa(+i,+o),y=+qe(+(a*a/+_0(+(y/+_0(+i,+o)),3)/(s*(s*2.59807621135)*.8))),v[MA>>3]=y,m=~~y>>>0,h=+zA(y)>=1?y>0?~~+er(+qA(y/4294967296),4294967295)>>>0:~~+qe((y-+(~~y>>>0))/4294967296)>>>0:0,(A[MA+4>>2]&2146435072|0)!=2146435072)?(d=(m|0)==0&(h|0)==0,r=t,A[r>>2]=d?1:m,A[r+4>>2]=d?0:h,r=0):r=1,h=r,g=c,h|0)}function ki(e,r,t,o){e=e|0,r=r|0,t=t|0,o=o|0;var a=0,i=0,s=0,l=0,n=0,f=0,u=0;f=g,g=g+288|0,s=f+264|0,l=f+96|0,n=f,a=n,i=a+96|0;do A[a>>2]=0,a=a+4|0;while((a|0)<(i|0));return t=cr(t,n)|0,t|0?(o=t,g=f,o|0):(t=n,a=A[t>>2]|0,t=A[t+4>>2]|0,Ye(a,t,s)|0,Ge(a,t,l)|0,u=+u0(s,l+8|0),u=+qe(+(+u0(e,r)/(u*2))),v[MA>>3]=u,t=~~u>>>0,a=+zA(u)>=1?u>0?~~+er(+qA(u/4294967296),4294967295)>>>0:~~+qe((u-+(~~u>>>0))/4294967296)>>>0:0,(A[MA+4>>2]&2146435072|0)==2146435072?(o=1,g=f,o|0):(n=(t|0)==0&(a|0)==0,A[o>>2]=n?1:t,A[o+4>>2]=n?0:a,o=0,g=f,o|0))}function bi(e,r){e=e|0,r=+r;var t=0,o=0,a=0,i=0,s=0,l=0,n=0,f=0,u=0;i=e+16|0,s=+v[i>>3],t=e+24|0,a=+v[t>>3],o=s-a,o=s<a?o+6.283185307179586:o,f=+v[e>>3],l=e+8|0,n=+v[l>>3],u=f-n,o=(o*r-o)*.5,r=(u*r-u)*.5,f=f+r,v[e>>3]=f>1.5707963267948966?1.5707963267948966:f,r=n-r,v[l>>3]=r<-1.5707963267948966?-1.5707963267948966:r,r=s+o,r=r>3.141592653589793?r+-6.283185307179586:r,v[i>>3]=r<-3.141592653589793?r+6.283185307179586:r,r=a-o,r=r>3.141592653589793?r+-6.283185307179586:r,v[t>>3]=r<-3.141592653589793?r+6.283185307179586:r}function yi(e,r,t,o){e=e|0,r=r|0,t=t|0,o=o|0;var a=0,i=0,s=0,l=0,n=0,f=0,u=0,d=0,m=0,h=0,c=0,k=0,y=0,D=0,w=0,E=0,S=0,Q=0,R=0,P=0,M=0,q=0,O=0,K=0,H=0,j=0;if(j=g,g=g+224|0,q=j,Q=j+48|0,n=(t|0)>0|(t|0)==0&r>>>0>0,n&(t>>>0>0|(t|0)==0&r>>>0>17895697))return H=14,g=j,H|0;if((t|0)<0)return H=2,g=j,H|0;if((r|0)==0&(t|0)==0)return A[o>>2]=0,A[o+4>>2]=0,H=0,g=j,H|0;for(a=e,a=nr(A[a>>2]|0,A[a+4>>2]|0)|0,s=0,l=0;;){if(i=e+(s<<3)|0,H=i,!(y0(A[H>>2]|0,A[H+4>>2]|0)|0)){a=5,O=159;break}if(H=i,H=(nr(A[H>>2]|0,A[H+4>>2]|0)|0)==(a|0),s=V(s|0,l|0,1,0)|0,l=x()|0,!H){a=12,O=159;break}if(!((l|0)<(t|0)|(l|0)==(t|0)&s>>>0<r>>>0)){O=8;break}}if((O|0)==8){do if((t|0)>0|(t|0)==0&r>>>0>1){if(a=r<<3,s=QA(a)|0,!s)return H=13,g=j,H|0;for(me(s|0,e|0,a|0)|0,D0(s,r,8,1),a=1,i=0;K=s+(a<<3)|0,H=s+(a+-1<<3)|0,H=(A[K>>2]|0)==(A[H>>2]|0)?(A[K+4>>2]|0)==(A[H+4>>2]|0):0,a=V(a|0,i|0,1,0)|0,i=x()|0,!H;)if(!((i|0)<(t|0)|(i|0)==(t|0)&a>>>0<r>>>0)){O=14;break}if((O|0)==14){$(s);break}return $(s),H=10,g=j,H|0}while(!1);if(a=FA(r|0,t|0,6,0)|0,i=x()|0,n){s=0,l=0;do H=e+(l<<3)|0,H=((BA(A[H>>2]|0,A[H+4>>2]|0)|0)!=0)<<31>>31,a=V(a|0,i|0,H|0,((H|0)<0)<<31>>31|0)|0,i=x()|0,l=V(l|0,s|0,1,0)|0,s=x()|0;while((s|0)<(t|0)|(s|0)==(t|0)&l>>>0<r>>>0);S=a,E=i}else S=a,E=i;if(D=FA(S|0,E|0,10,0)|0,w=x()|0,K=QA(S<<5)|0,!K)return H=13,g=j,H|0;if(H=ee(D,4)|0,!H)return $(K),H=13,g=j,H|0;A:do if(n){for(M=e,ir(A[M>>2]|0,A[M+4>>2]|0,q)|0,h=K,c=0,k=0,a=0,y=0;;){n=q,n=(A[n>>2]|0)==0&(A[n+4>>2]|0)==0,i=n?26990:26995,s=n?5:6,l=0,n=q+((n&1)<<3)|0,f=V(s|0,l|0,-1,-1)|0,u=x()|0,d=0,m=0;do P=n+(d<<3)|0,R=A[P+4>>2]|0,M=h+(d<<5)|0,A[M>>2]=A[P>>2],A[M+4>>2]=R,F[h+(d<<5)+9>>0]=0,F[h+(d<<5)+8>>0]=0,A[h+(d<<5)+20>>2]=h,M=h+(d<<5)+24|0,A[M>>2]=1,A[M+4>>2]=0,M=F[i+d>>0]|0,R=V(f|0,u|0,d|0,m|0)|0,R=ye(R|0,x()|0,s|0,l|0)|0,x()|0,R=F[i+R>>0]|0,d=V(d|0,m|0,1,0)|0,m=x()|0,P=F[i+((d|0)==(s|0)&(m|0)==(l|0)?0:d)>>0]|0,M=M&255,A[h+(M<<5)+16>>2]=h+((R&255)<<5),A[h+(M<<5)+12>>2]=h+((P&255)<<5);while(m>>>0<l>>>0|(m|0)==(l|0)&d>>>0<s>>>0);if(c=V(c|0,k|0,1,0)|0,k=x()|0,a=V(s|0,l|0,a|0,y|0)|0,y=x()|0,!((k|0)<(t|0)|(k|0)==(t|0)&c>>>0<r>>>0))break A;M=e+(c<<3)|0,ir(A[M>>2]|0,A[M+4>>2]|0,q)|0||(h=K+(a<<5)|0)}cA(27634,26956,108,26975)}while(!1);if((E|0)>0|(E|0)==0&S>>>0>0){l=0,n=0;do{if(i=K+(l<<5)|0,s=A[i>>2]|0,i=A[i+4>>2]|0,a=I(s|0,i|0,30)|0,i=FA(a^s|0,(x()|0)^i|0,484763065,-1084733587)|0,s=x()|0,a=I(i|0,s|0,27)|0,s=FA(a^i|0,(x()|0)^s|0,321982955,-1798288965)|0,i=x()|0,a=I(s|0,i|0,31)|0,i=ye(a^s|0,(x()|0)^i|0,D|0,w|0)|0,s=x()|0,a=H+(i<<2)|0,A[a>>2]|0)do a=V(i|0,s|0,1,0)|0,i=Pe(a|0,x()|0,D|0,w|0)|0,s=x()|0,a=H+(i<<2)|0;while((A[a>>2]|0)!=0);A[a>>2]=K+(l<<5),l=V(l|0,n|0,1,0)|0,n=x()|0}while((n|0)<(E|0)|(n|0)==(E|0)&l>>>0<S>>>0);d=0,m=0;do{if(l=K+(d<<5)|0,n=K+(d<<5)+9|0,!(F[n>>0]|0)){if(M=l,Yt(A[M>>2]|0,A[M+4>>2]|0,q)|0){O=39;break}u=q,f=A[u>>2]|0,u=A[u+4>>2]|0,i=I(f|0,u|0,30)|0,i=FA(i^f|0,(x()|0)^u|0,484763065,-1084733587)|0,s=x()|0,a=I(i|0,s|0,27)|0,s=FA(a^i|0,(x()|0)^s|0,321982955,-1798288965)|0,i=x()|0,a=I(s|0,i|0,31)|0,i=ye(a^s|0,(x()|0)^i|0,D|0,w|0)|0,s=x()|0,a=A[H+(i<<2)>>2]|0;A:do if(a|0){for(;M=a,!((A[M>>2]|0)==(f|0)&&(A[M+4>>2]|0)==(u|0));)if(a=V(i|0,s|0,1,0)|0,i=Pe(a|0,x()|0,D|0,w|0)|0,s=x()|0,a=A[H+(i<<2)>>2]|0,!a)break A;F[n>>0]=1,F[a+9>>0]=1,i=a+16|0,M=K+(d<<5)+12|0,A[(A[M>>2]|0)+16>>2]=A[i>>2],t=a+12|0,P=A[K+(d<<5)+16>>2]|0,A[P+12>>2]=A[t>>2],A[(A[t>>2]|0)+16>>2]=P,A[(A[i>>2]|0)+12>>2]=A[M>>2],i=b0(l)|0,M=b0(a)|0,a=i+24|0,t=A[a+4>>2]|0,P=M+24|0,R=A[P+4>>2]|0,P=(t|0)<(R|0)|((t|0)==(R|0)?(A[a>>2]|0)>>>0<(A[P>>2]|0)>>>0:0),a=P?i:M,i=P?M:i,(i|0)!=(a|0)&&(R=a+24|0,M=i+24|0,P=M,R=V(A[P>>2]|0,A[P+4>>2]|0,A[R>>2]|0,A[R+4>>2]|0)|0,P=x()|0,A[M>>2]=R,A[M+4>>2]=P,A[a+20>>2]=i)}while(!1)}d=V(d|0,m|0,1,0)|0,m=x()|0}while((m|0)<(E|0)|(m|0)==(E|0)&d>>>0<S>>>0);(O|0)==39&&cA(27634,26956,258,27001),a=0,i=0;do F[K+(a<<5)+8>>0]=0,a=V(a|0,i|0,1,0)|0,i=x()|0;while((i|0)<(E|0)|(i|0)==(E|0)&a>>>0<S>>>0);for(f=0,s=0,n=0,u=0;;){if(a=K+(f<<5)|0,(F[K+(f<<5)+8>>0]|0)==0&&(F[K+(f<<5)+9>>0]|0)==0){l=a,i=A[l>>2]|0,l=A[l+4>>2]|0;do F[a+8>>0]=1,a=A[a+12>>2]|0,M=a;while(!((A[M>>2]|0)==(i|0)&&(A[M+4>>2]|0)==(l|0)));s=V(s|0,n|0,1,0)|0,l=x()|0}else l=n;if(f=V(f|0,u|0,1,0)|0,u=x()|0,(u|0)<(E|0)|(u|0)==(E|0)&f>>>0<S>>>0)n=l;else break}a=0,i=0;do F[K+(a<<5)+8>>0]=0,a=V(a|0,i|0,1,0)|0,i=x()|0;while((i|0)<(E|0)|(i|0)==(E|0)&a>>>0<S>>>0);P=s,R=l,a=1}else P=0,R=0,a=0;M=QA(P*24|0)|0;A:do if(M|0){e:do if(a){e=0,D=0,t=0,r=0;r:for(;;){if(a=K+(e<<5)|0,(F[K+(e<<5)+8>>0]|0)==0&&(F[K+(e<<5)+9>>0]|0)==0){y=a,k=A[y>>2]|0,y=A[y+4>>2]|0,i=0,s=0;do i=V(i|0,s|0,2,0)|0,s=x()|0,a=A[a+12>>2]|0,w=a;while(!((A[w>>2]|0)==(k|0)&&(A[w+4>>2]|0)==(y|0)));if(c=QA(i<<4)|0,!c)break;i=k,s=y,h=0,m=0,l=0,n=0;do{if(s0(i,s,Q)|0){O=69;break r}if(w=A[Q>>2]|0,u=w+-1|0,d=((u|0)<0)<<31>>31,(w|0)>1){s=l,f=0,i=n,l=0;do w=c+(s<<4)|0,n=Q+8+(f<<4)|0,A[w>>2]=A[n>>2],A[w+4>>2]=A[n+4>>2],A[w+8>>2]=A[n+8>>2],A[w+12>>2]=A[n+12>>2],s=V(s|0,i|0,1,0)|0,i=x()|0,f=V(f|0,l|0,1,0)|0,l=x()|0;while((l|0)<(d|0)|(l|0)==(d|0)&f>>>0<u>>>0);l=s,n=i}h=V(h|0,m|0,u|0,d|0)|0,m=x()|0,F[a+8>>0]=1,a=A[a+12>>2]|0,s=a,i=A[s>>2]|0,s=A[s+4>>2]|0}while(!((i|0)==(k|0)&(s|0)==(y|0)));if(i=Cs(c,h<<4)|0,!i){O=75;break}y=b0(a)|0,w=A[y+4>>2]|0,a=M+(t*24|0)|0,A[a>>2]=A[y>>2],A[a+4>>2]=w,a=M+(t*24|0)+16|0,A[a>>2]=h,A[M+(t*24|0)+20>>2]=i,A[q>>2]=A[a>>2],A[q+4>>2]=A[a+4>>2],ne(q,M+(t*24|0)+8|0)|0,i=V(t|0,D|0,1,0)|0,a=x()|0}else i=t,a=D;if(e=V(e|0,r|0,1,0)|0,r=x()|0,(r|0)<(E|0)|(r|0)==(E|0)&e>>>0<S>>>0)D=a,t=i;else break e}if((O|0)==69?cA(27634,26956,351,27016):(O|0)==75&&$(c),(D|0)>0|(D|0)==0&t>>>0>0)for(l=0,n=0,a=t,s=D;i=A[M+(l*24|0)+20>>2]|0,i?($(i),i=D,a=t):i=s,l=V(l|0,n|0,1,0)|0,n=x()|0,(n|0)<(i|0)|(n|0)==(i|0)&l>>>0<a>>>0;)s=i;$(M);break A}while(!1);D0(M,P,24,2);e:do if((P|0)==0&(R|0)==0){if(w=QA(192)|0,w|0){if(A[w+16>>2]=0,A[w+20>>2]=0,m=w+8|0,A[m>>2]=3,a=QA(48)|0,h=w+12|0,A[h>>2]=a,a|0){A[a>>2]=A[3860],A[a+4>>2]=A[3861],A[a+8>>2]=A[3862],A[a+12>>2]=A[3863],d=a+16|0,A[d>>2]=A[3864],A[d+4>>2]=A[3865],A[d+8>>2]=A[3866],A[d+12>>2]=A[3867],d=a+32|0,A[d>>2]=A[3868],A[d+4>>2]=A[3869],A[d+8>>2]=A[3870],A[d+12>>2]=A[3871],A[q>>2]=A[m>>2],A[q+4>>2]=A[m+4>>2],ne(q,w)|0,A[w+40>>2]=0,A[w+44>>2]=0,d=w+32|0,A[d>>2]=3,a=QA(48)|0,c=w+36|0,A[c>>2]=a;do if(!a)l=0,n=1;else{if(A[a>>2]=A[3872],A[a+4>>2]=A[3873],A[a+8>>2]=A[3874],A[a+12>>2]=A[3875],u=a+16|0,A[u>>2]=A[3876],A[u+4>>2]=A[3877],A[u+8>>2]=A[3878],A[u+12>>2]=A[3879],u=a+32|0,A[u>>2]=A[3880],A[u+4>>2]=A[3881],A[u+8>>2]=A[3882],A[u+12>>2]=A[3883],A[q>>2]=A[d>>2],A[q+4>>2]=A[d+4>>2],ne(q,w+24|0)|0,A[w+64>>2]=0,A[w+68>>2]=0,u=w+56|0,A[u>>2]=3,a=QA(48)|0,k=w+60|0,A[k>>2]=a,!a){l=0,n=2;break}if(A[a>>2]=A[3884],A[a+4>>2]=A[3885],A[a+8>>2]=A[3886],A[a+12>>2]=A[3887],f=a+16|0,A[f>>2]=A[3888],A[f+4>>2]=A[3889],A[f+8>>2]=A[3890],A[f+12>>2]=A[3891],f=a+32|0,A[f>>2]=A[3892],A[f+4>>2]=A[3893],A[f+8>>2]=A[3894],A[f+12>>2]=A[3895],A[q>>2]=A[u>>2],A[q+4>>2]=A[u+4>>2],ne(q,w+48|0)|0,A[w+88>>2]=0,A[w+92>>2]=0,f=w+80|0,A[f>>2]=3,a=QA(48)|0,y=w+84|0,A[y>>2]=a,!a){l=0,n=3;break}if(A[a>>2]=A[3896],A[a+4>>2]=A[3897],A[a+8>>2]=A[3898],A[a+12>>2]=A[3899],n=a+16|0,A[n>>2]=A[3900],A[n+4>>2]=A[3901],A[n+8>>2]=A[3902],A[n+12>>2]=A[3903],n=a+32|0,A[n>>2]=A[3904],A[n+4>>2]=A[3905],A[n+8>>2]=A[3906],A[n+12>>2]=A[3907],A[q>>2]=A[f>>2],A[q+4>>2]=A[f+4>>2],ne(q,w+72|0)|0,A[w+112>>2]=0,A[w+116>>2]=0,n=w+104|0,A[n>>2]=3,a=QA(48)|0,e=w+108|0,A[e>>2]=a,!a){l=0,n=4;break}if(A[a>>2]=A[3908],A[a+4>>2]=A[3909],A[a+8>>2]=A[3910],A[a+12>>2]=A[3911],l=a+16|0,A[l>>2]=A[3912],A[l+4>>2]=A[3913],A[l+8>>2]=A[3914],A[l+12>>2]=A[3915],l=a+32|0,A[l>>2]=A[3916],A[l+4>>2]=A[3917],A[l+8>>2]=A[3918],A[l+12>>2]=A[3919],A[q>>2]=A[n>>2],A[q+4>>2]=A[n+4>>2],ne(q,w+96|0)|0,A[w+136>>2]=0,A[w+140>>2]=0,l=w+128|0,A[l>>2]=3,a=QA(48)|0,r=w+132|0,A[r>>2]=a,!a){l=0,n=5;break}if(A[a>>2]=A[3920],A[a+4>>2]=A[3921],A[a+8>>2]=A[3922],A[a+12>>2]=A[3923],s=a+16|0,A[s>>2]=A[3924],A[s+4>>2]=A[3925],A[s+8>>2]=A[3926],A[s+12>>2]=A[3927],s=a+32|0,A[s>>2]=A[3928],A[s+4>>2]=A[3929],A[s+8>>2]=A[3930],A[s+12>>2]=A[3931],A[q>>2]=A[l>>2],A[q+4>>2]=A[l+4>>2],ne(q,w+120|0)|0,A[w+160>>2]=0,A[w+164>>2]=0,s=w+152|0,A[s>>2]=3,a=QA(48)|0,t=w+156|0,A[t>>2]=a,!a){l=0,n=6;break}if(A[a>>2]=A[3932],A[a+4>>2]=A[3933],A[a+8>>2]=A[3934],A[a+12>>2]=A[3935],i=a+16|0,A[i>>2]=A[3936],A[i+4>>2]=A[3937],A[i+8>>2]=A[3938],A[i+12>>2]=A[3939],i=a+32|0,A[i>>2]=A[3940],A[i+4>>2]=A[3941],A[i+8>>2]=A[3942],A[i+12>>2]=A[3943],A[q>>2]=A[s>>2],A[q+4>>2]=A[s+4>>2],ne(q,w+144|0)|0,A[w+184>>2]=0,A[w+188>>2]=0,i=w+176|0,A[i>>2]=3,a=QA(48)|0,D=w+180|0,A[D>>2]=a,!a){l=0,n=7;break}if(A[a>>2]=A[3944],A[a+4>>2]=A[3945],A[a+8>>2]=A[3946],A[a+12>>2]=A[3947],Q=a+16|0,A[Q>>2]=A[3948],A[Q+4>>2]=A[3949],A[Q+8>>2]=A[3950],A[Q+12>>2]=A[3951],a=a+32|0,A[a>>2]=A[3952],A[a+4>>2]=A[3953],A[a+8>>2]=A[3954],A[a+12>>2]=A[3955],A[q>>2]=A[i>>2],A[q+4>>2]=A[i+4>>2],ne(q,w+168|0)|0,D0(w,8,24,3),a=QA(128)|0,A[o+4>>2]=a,a|0){A[o>>2]=8,A[a>>2]=A[m>>2],A[a+4>>2]=A[m+4>>2],A[a+8>>2]=A[m+8>>2],A[a+12>>2]=A[m+12>>2],O=a+16|0,A[O>>2]=A[d>>2],A[O+4>>2]=A[d+4>>2],A[O+8>>2]=A[d+8>>2],A[O+12>>2]=A[d+12>>2],O=a+32|0,A[O>>2]=A[u>>2],A[O+4>>2]=A[u+4>>2],A[O+8>>2]=A[u+8>>2],A[O+12>>2]=A[u+12>>2],O=a+48|0,A[O>>2]=A[f>>2],A[O+4>>2]=A[f+4>>2],A[O+8>>2]=A[f+8>>2],A[O+12>>2]=A[f+12>>2],O=a+64|0,A[O>>2]=A[n>>2],A[O+4>>2]=A[n+4>>2],A[O+8>>2]=A[n+8>>2],A[O+12>>2]=A[n+12>>2],O=a+80|0,A[O>>2]=A[l>>2],A[O+4>>2]=A[l+4>>2],A[O+8>>2]=A[l+8>>2],A[O+12>>2]=A[l+12>>2],O=a+96|0,A[O>>2]=A[s>>2],A[O+4>>2]=A[s+4>>2],A[O+8>>2]=A[s+8>>2],A[O+12>>2]=A[s+12>>2],O=a+112|0,A[O>>2]=A[i>>2],A[O+4>>2]=A[i+4>>2],A[O+8>>2]=A[i+8>>2],A[O+12>>2]=A[i+12>>2],$(w),O=158;break e}a=A[h>>2]|0,a|0&&$(a),a=A[c>>2]|0,a|0&&$(a),a=A[k>>2]|0,a|0&&$(a),a=A[y>>2]|0,a|0&&$(a),a=A[e>>2]|0,a|0&&$(a),a=A[r>>2]|0,a|0&&$(a),a=A[t>>2]|0,a|0&&$(a),a=A[D>>2]|0,a|0&&$(a),$(w);break e}while(!1);a=0,s=0;do i=A[w+(a*24|0)+12>>2]|0,i|0&&$(i),a=V(a|0,s|0,1,0)|0,s=x()|0;while(s>>>0<l>>>0|(s|0)==(l|0)&a>>>0<n>>>0)}$(w),O=152}}else{if((R|0)>0|(R|0)==0&P>>>0>0){s=0,l=0,n=0,i=0,a=0,f=0;do Q=M+(s*24|0)|0,q=l,l=A[Q>>2]|0,O=n,n=A[Q+4>>2]|0,i=V(i|0,a|0,((l|0)!=(q|0)|(n|0)!=(O|0))&1|0,0)|0,a=x()|0,s=V(s|0,f|0,1,0)|0,f=x()|0;while((f|0)<(R|0)|(f|0)==(R|0)&s>>>0<P>>>0);y=i,k=a}else y=0,k=0;if(e=QA(y*24|0)|0,e){r:do if((R|0)>=0){for(m=0,h=0,i=0,s=0,c=0,l=0;;){if(!((m|0)==(P|0)&(h|0)==(R|0))&&(q=M+(i*24|0)|0,O=M+(m*24|0)|0,(A[q>>2]|0)==(A[O>>2]|0)?(A[q+4>>2]|0)==(A[O+4>>2]|0):0))a=c;else{if(u=M+(i*24|0)|0,O=jA(m|0,h|0,i|0,s|0)|0,q=x()|0,d=V(O|0,q|0,-1,-1)|0,s=x()|0,(q|0)>0|(q|0)==0&O>>>0>1){if(a=QA(d<<3)|0,!a)break;n=0,f=0;do O=n,n=V(n|0,f|0,1,0)|0,f=x()|0,Q=u+(n*24|0)+16|0,q=A[Q+4>>2]|0,O=a+(O<<3)|0,A[O>>2]=A[Q>>2],A[O+4>>2]=q;while((f|0)<(s|0)|(f|0)==(s|0)&n>>>0<d>>>0)}else a=0;q=M+(i*24|0)+16|0,O=A[q+4>>2]|0,s=e+(l*24|0)+8|0,A[s>>2]=A[q>>2],A[s+4>>2]=O,A[e+(l*24|0)+16>>2]=d,A[e+(l*24|0)+20>>2]=a,v[e+(l*24|0)>>3]=+v[M+(i*24|0)+8>>3],l=V(l|0,c|0,1,0)|0,i=m,s=h,a=x()|0}if(O=m,m=V(m|0,h|0,1,0)|0,q=h,h=x()|0,(q|0)<(R|0)|(q|0)==(R|0)&O>>>0<P>>>0)c=a;else break r}if((c|0)>0|(c|0)==0&l>>>0>0){a=0,s=0;do i=A[e+(a*24|0)+20>>2]|0,i|0&&$(i),a=V(a|0,s|0,1,0)|0,s=x()|0;while((s|0)<(c|0)|(s|0)==(c|0)&a>>>0<l>>>0)}$(e),O=152;break e}while(!1);if(D0(e,y,24,3),a=QA(y<<4)|0,s=o+4|0,A[s>>2]=a,a){A[o>>2]=y;do if((k|0)>0|(k|0)==0&y>>>0>0){if(o=e+8|0,A[a>>2]=A[o>>2],A[a+4>>2]=A[o+4>>2],A[a+8>>2]=A[o+8>>2],A[a+12>>2]=A[o+12>>2],(y|0)==1&(k|0)==0||(o=a+16|0,O=e+32|0,A[o>>2]=A[O>>2],A[o+4>>2]=A[O+4>>2],A[o+8>>2]=A[O+8>>2],A[o+12>>2]=A[O+12>>2],!((k|0)>0|(k|0)==0&y>>>0>2)))break;a=2,i=0;do o=(A[s>>2]|0)+(a<<4)|0,O=e+(a*24|0)+8|0,A[o>>2]=A[O>>2],A[o+4>>2]=A[O+4>>2],A[o+8>>2]=A[O+8>>2],A[o+12>>2]=A[O+12>>2],a=V(a|0,i|0,1,0)|0,i=x()|0;while((i|0)<(k|0)|(i|0)==(k|0)&a>>>0<y>>>0)}while(!1);$(e),O=158;break}else{if((k|0)>0|(k|0)==0&y>>>0>0){a=0,s=0;do i=A[e+(a*24|0)+20>>2]|0,i|0&&$(i),a=V(a|0,s|0,1,0)|0,s=x()|0;while((s|0)<(k|0)|(s|0)==(k|0)&a>>>0<y>>>0)}$(e),O=152;break}}else O=152}while(!1);if((O|0)==158)return $(K),$(H),$(M),H=0,g=j,H|0;if((O|0)==152&&(R|0)>0|(R|0)==0&P>>>0>0)for(l=0,n=0,a=P,s=R;i=A[M+(l*24|0)+20>>2]|0,i?($(i),i=R,a=P):i=s,l=V(l|0,n|0,1,0)|0,n=x()|0,(n|0)<(i|0)|(n|0)==(i|0)&l>>>0<a>>>0;)s=i;return $(M),$(K),$(H),H=13,g=j,H|0}while(!1);return $(K),$(H),H=13,g=j,H|0}else if((O|0)==159)return g=j,a|0;return 0}function Ci(e,r){e=e|0,r=r|0;var t=0,o=0;return o=e,e=A[o>>2]|0,o=A[o+4>>2]|0,t=r,r=A[t>>2]|0,t=A[t+4>>2]|0,(o>>>0<t>>>0|(o|0)==(t|0)&e>>>0<r>>>0?-1:(o>>>0>t>>>0|(o|0)==(t|0)&e>>>0>r>>>0)&1)|0}function b0(e){e=e|0;var r=0,t=0;return r=e+20|0,t=A[r>>2]|0,(t|0)==(e|0)?e|0:(t=b0(t)|0,A[r>>2]=t,t|0)}function Si(e,r){e=e|0,r=r|0;var t=0,o=0,a=0,i=0,s=0,l=0;return l=e,s=A[l>>2]|0,l=A[l+4>>2]|0,i=r,a=A[i>>2]|0,i=A[i+4>>2]|0,l>>>0<i>>>0|(l|0)==(i|0)&s>>>0<a>>>0?(r=-1,r|0):l>>>0>i>>>0|(l|0)==(i|0)&s>>>0>a>>>0?(r=1,r|0):(o=+v[e+8>>3],t=+v[r+8>>3],o<t?(r=-1,r|0):(r=o>t&1,r|0))}function Bi(e,r){e=e|0,r=r|0;var t=0,o=0;return o=+v[e>>3],t=+v[r>>3],(o>t?-1:o<t&1)|0}function Di(e,r,t,o,a){e=e|0,r=r|0,t=t|0,o=o|0,a=a|0;var i=0,s=0,l=0,n=0,f=0,u=0,d=0;if(d=g,g=g+64|0,u=d,l=d+56|0,!(!0&(r&2013265920|0)==134217728&(!0&(o&2013265920|0)==134217728)))return a=5,g=d,a|0;if((e|0)==(t|0)&(r|0)==(o|0))return A[a>>2]=0,a=0,g=d,a|0;if(s=I(e|0,r|0,52)|0,x()|0,s=s&15,f=I(t|0,o|0,52)|0,x()|0,(s|0)!=(f&15|0))return a=12,g=d,a|0;if(i=s+-1|0,s>>>0>1){ur(e,r,i,u)|0,ur(t,o,i,l)|0,f=u,n=A[f>>2]|0,f=A[f+4>>2]|0;A:do if((n|0)==(A[l>>2]|0)&&(f|0)==(A[l+4>>2]|0)){s=(s^15)*3|0,i=I(e|0,r|0,s|0)|0,x()|0,i=i&7,s=I(t|0,o|0,s|0)|0,x()|0,s=s&7;do if((i|0)==0|(s|0)==0)A[a>>2]=1,i=0;else if((i|0)==7)i=5;else{if((i|0)==1|(s|0)==1&&BA(n,f)|0){i=5;break}if((A[15824+(i<<2)>>2]|0)!=(s|0)&&(A[15856+(i<<2)>>2]|0)!=(s|0))break A;A[a>>2]=1,i=0}while(!1);return a=i,g=d,a|0}while(!1)}i=u,s=i+56|0;do A[i>>2]=0,i=i+4|0;while((i|0)<(s|0));return Rt(e,r,1,u)|0,r=u,!((A[r>>2]|0)==(t|0)&&(A[r+4>>2]|0)==(o|0))&&(r=u+8|0,!((A[r>>2]|0)==(t|0)&&(A[r+4>>2]|0)==(o|0)))&&(r=u+16|0,!((A[r>>2]|0)==(t|0)&&(A[r+4>>2]|0)==(o|0)))&&(r=u+24|0,!((A[r>>2]|0)==(t|0)&&(A[r+4>>2]|0)==(o|0)))&&(r=u+32|0,!((A[r>>2]|0)==(t|0)&&(A[r+4>>2]|0)==(o|0)))&&(r=u+40|0,!((A[r>>2]|0)==(t|0)&&(A[r+4>>2]|0)==(o|0)))?(i=u+48|0,i=((A[i>>2]|0)==(t|0)?(A[i+4>>2]|0)==(o|0):0)&1):i=1,A[a>>2]=i,a=0,g=d,a|0}function Mi(e,r,t,o,a){return e=e|0,r=r|0,t=t|0,o=o|0,a=a|0,t=k0(e,r,t,o)|0,(t|0)==7?(a=11,a|0):(o=N(t|0,0,56)|0,r=r&-2130706433|(x()|0)|268435456,A[a>>2]=e|o,A[a+4>>2]=r,a=0,a|0)}function Ei(e,r,t){return e=e|0,r=r|0,t=t|0,!0&(r&2013265920|0)==268435456?(A[t>>2]=e,A[t+4>>2]=r&-2130706433|134217728,t=0,t|0):(t=6,t|0)}function Pi(e,r,t){e=e|0,r=r|0,t=t|0;var o=0,a=0,i=0;return a=g,g=g+16|0,o=a,A[o>>2]=0,!0&(r&2013265920|0)==268435456?(i=I(e|0,r|0,56)|0,x()|0,o=NA(e,r&-2130706433|134217728,i&7,o,t)|0,g=a,o|0):(o=6,g=a,o|0)}function Wt(e,r){e=e|0,r=r|0;var t=0;switch(t=I(e|0,r|0,56)|0,x()|0,t&7){case 0:case 7:return t=0,t|0;default:}return t=r&-2130706433|134217728,!(!0&(r&2013265920|0)==268435456)||!0&(r&117440512|0)==16777216&(BA(e,t)|0)!=0?(t=0,t|0):(t=y0(e,t)|0,t|0)}function _i(e,r,t){e=e|0,r=r|0,t=t|0;var o=0,a=0,i=0,s=0;return a=g,g=g+16|0,o=a,!0&(r&2013265920|0)==268435456?(i=r&-2130706433|134217728,s=t,A[s>>2]=e,A[s+4>>2]=i,A[o>>2]=0,r=I(e|0,r|0,56)|0,x()|0,o=NA(e,i,r&7,o,t+8|0)|0,g=a,o|0):(o=6,g=a,o|0)}function ir(e,r,t){e=e|0,r=r|0,t=t|0;var o=0,a=0;return a=(BA(e,r)|0)==0,r=r&-2130706433,o=t,A[o>>2]=a?e:0,A[o+4>>2]=a?r|285212672:0,o=t+8|0,A[o>>2]=e,A[o+4>>2]=r|301989888,o=t+16|0,A[o>>2]=e,A[o+4>>2]=r|318767104,o=t+24|0,A[o>>2]=e,A[o+4>>2]=r|335544320,o=t+32|0,A[o>>2]=e,A[o+4>>2]=r|352321536,t=t+40|0,A[t>>2]=e,A[t+4>>2]=r|369098752,0}function s0(e,r,t){e=e|0,r=r|0,t=t|0;var o=0,a=0,i=0,s=0;return s=g,g=g+16|0,a=s,i=r&-2130706433|134217728,!0&(r&2013265920|0)==268435456?(o=I(e|0,r|0,56)|0,x()|0,o=ks(e,i,o&7)|0,(o|0)==-1?(A[t>>2]=0,i=6,g=s,i|0):(We(e,i,a)|0&&cA(27634,27035,282,27050),r=I(e|0,r|0,52)|0,x()|0,r=r&15,BA(e,i)|0?sr(a,r,o,2,t):lr(a,r,o,2,t),i=0,g=s,i|0)):(i=6,g=s,i|0)}function Yt(e,r,t){e=e|0,r=r|0,t=t|0;var o=0,a=0,i=0,s=0;return s=g,g=g+16|0,o=s+8|0,a=s,i=r&-2130706433|134217728,!0&(r&2013265920|0)==268435456?(A[o>>2]=0,r=I(e|0,r|0,56)|0,x()|0,r=NA(e,i,r&7,o,a)|0,r|0?(t=r,g=s,t|0):(o=A[a>>2]|0,a=A[a+4>>2]|0,r=k0(o,a,e,i)|0,(r|0)==7?(t=11,g=s,t|0):(e=N(r|0,0,56)|0,i=a&-2130706433|(x()|0)|268435456,A[t>>2]=o|e,A[t+4>>2]=i,t=0,g=s,t|0))):(t=6,g=s,t|0)}function Li(e,r,t){e=e|0,r=r|0,t=t|0;var o=0,a=0,i=0,s=0,l=0,n=0,f=0,u=0,d=0,m=0,h=0,c=0,k=0,y=0,D=0,w=0,E=0,S=0,Q=0;A[t>>2]=0,f=+v[e>>3],u=+v[e+8>>3],n=+v[e+16>>3],a=0,i=5,o=5,e=0;do k=+v[15888+(a*24|0)>>3]-f,c=+v[15888+(a*24|0)+8>>3]-u,s=+v[15888+(a*24|0)+16>>3]-n,s=k*k+c*c+s*s,s<o&&(A[t>>2]=a,i=s,e=a,o=s),a=a+1|0;while((a|0)!=20);if(i=+Vo(+(1-i*.5)),i<1e-16)n=0,s=0;else{if(S=+v[16368+(e*24|0)>>3],w=+v[15888+(e*24|0)>>3],E=+v[15888+(e*24|0)+8>>3],D=+v[15888+(e*24|0)+16>>3],Q=-(D+(w*0+E*0)),s=w*Q+0,k=E*Q+0,Q=D*Q+1,y=+RA(+(Q*Q+(s*s+k*k))),y=y>0?1/y:0,s=s*y,k=k*y,y=Q*y,Q=-(f*w+u*E+n*D),c=f+w*Q,o=u+E*Q,f=n+D*Q,u=+RA(+(f*f+(c*c+o*o))),u=u>0?1/u:0,c=c*u,o=o*u,u=f*u,o=+f0(S-+f0(+Ae(+(u*(E*s-w*k)+(c*(D*k-E*y)+o*(w*y-D*s))),+(y*u+(s*c+k*o))))),fe(r)|0?s=+f0(o+-.3334731722518321):s=o,o=+w0(+i)*2.618033988749896,(r|0)>0){e=0;do o=o*2.6457513110645907,e=e+1|0;while((e|0)!=(r|0))}n=+pA(+s)*o,s=+CA(+s)*o}r=t+4|0,h=t+12|0,A[h>>2]=0,i=+zA(+s)*1.1547005383792515,o=+zA(+n)+i*.5,e=~~o,a=~~i,o=o-+(e|0),i=i-+(a|0);do if(o<.5)if(o<.3333333333333333)if(A[r>>2]=e,i<(o+1)*.5){A[t+8>>2]=a;break}else{a=a+1|0,A[t+8>>2]=a;break}else if(Q=1-o,a=(!(i<Q)&1)+a|0,A[t+8>>2]=a,Q<=i&i<o*2){e=e+1|0,A[r>>2]=e;break}else{A[r>>2]=e;break}else{if(!(o<.6666666666666666))if(e=e+1|0,A[r>>2]=e,i<o*.5){A[t+8>>2]=a;break}else{a=a+1|0,A[t+8>>2]=a;break}if(i<1-o){if(A[t+8>>2]=a,o*2+-1<i){A[r>>2]=e;break}}else a=a+1|0,A[t+8>>2]=a;e=e+1|0,A[r>>2]=e}while(!1);do if(n<0)if(a&1){m=(a+1|0)/2|0,m=jA(e|0,((e|0)<0)<<31>>31|0,m|0,((m|0)<0)<<31>>31|0)|0,e=~~(+(e|0)-((+(m>>>0)+4294967296*+(x()|0))*2+1)),A[r>>2]=e,m=r;break}else{m=(a|0)/2|0,m=jA(e|0,((e|0)<0)<<31>>31|0,m|0,((m|0)<0)<<31>>31|0)|0,e=~~(+(e|0)-(+(m>>>0)+4294967296*+(x()|0))*2),A[r>>2]=e,m=r;break}else m=r;while(!1);d=t+8|0,r=0-a|0,s<0?(t=e-((a<<1|1|0)/2|0)|0,A[m>>2]=t,A[d>>2]=r,a=r):t=e,e=a-t|0,r=0-t|0,(t|0)<0?(A[d>>2]=e,A[h>>2]=r,A[m>>2]=0,l=0):(e=a,l=t,r=0),t=l-e|0,a=r-e|0,(e|0)<0?(A[m>>2]=t,A[h>>2]=a,A[d>>2]=0,l=t,e=0):a=r,t=l-a|0,r=e-a|0,(a|0)<0?(A[m>>2]=t,A[d>>2]=r,A[h>>2]=0,a=0):(r=e,t=l),e=(r|0)<(t|0)?r:t,e=(a|0)<(e|0)?a:e,!((e|0)<=0)&&(A[m>>2]=t-e,A[d>>2]=r-e,A[h>>2]=a-e)}function Ti(e,r,t){e=e|0,r=r|0,t=t|0;var o=0,a=0,i=0,s=0;o=g,g=g+16|0,a=o,s=A[e+12>>2]|0,i=+((A[e+8>>2]|0)-s|0),v[a>>3]=+((A[e+4>>2]|0)-s|0)-i*.5,v[a+8>>3]=i*.8660254037844386,l0(a,A[e>>2]|0,r,0,t),g=o}function l0(e,r,t,o,a){e=e|0,r=r|0,t=t|0,o=o|0,a=a|0;var i=0,s=0,l=0,n=0,f=0,u=0,d=0,m=0,h=0,c=0,k=0,y=0;if(i=+ws(e),i<1e-16){r=15888+(r*24|0)|0,A[a>>2]=A[r>>2],A[a+4>>2]=A[r+4>>2],A[a+8>>2]=A[r+8>>2],A[a+12>>2]=A[r+12>>2],A[a+16>>2]=A[r+16>>2],A[a+20>>2]=A[r+20>>2];return}if(s=+Ae(+ +v[e+8>>3],+ +v[e>>3]),(t|0)>0){e=0;do i=i*.37796447300922725,e=e+1|0;while((e|0)!=(t|0))}l=i*.3333333333333333,o?(t=(fe(t)|0)==0,i=+Ft(+((t?l:l*.37796447300922725)*.381966011250105))):(i=+Ft(+(i*.381966011250105)),fe(t)|0&&(s=+f0(s+.3334731722518321))),d=+f0(+v[16368+(r*24|0)>>3]-s),l=+v[15888+(r*24|0)>>3],u=+v[15888+(r*24|0)+8>>3],k=+v[15888+(r*24|0)+16>>3],h=-(k+(l*0+u*0)),f=l*h+0,s=u*h+0,h=k*h+1,m=+RA(+(h*h+(f*f+s*s))),m=m>0?1/m:0,f=f*m,s=s*m,m=h*m,h=+pA(+d),d=+CA(+d),y=+pA(+i),c=+CA(+i),n=y*l+c*(h*f+d*(k*s-u*m)),i=y*u+c*(h*s+d*(l*m-k*f)),s=y*k+c*(h*m+d*(u*f-l*s)),l=+RA(+(s*s+(n*n+i*i))),l=l>0?1/l:0,v[a>>3]=n*l,v[a+8>>3]=i*l,v[a+16>>3]=s*l}function sr(e,r,t,o,a){e=e|0,r=r|0,t=t|0,o=o|0,a=a|0;var i=0,s=0,l=0,n=0,f=0,u=0,d=0,m=0,h=0,c=0,k=0,y=0,D=0,w=0,E=0,S=0,Q=0,R=0,P=0,M=0,q=0,O=0,K=0,H=0,j=0,gA=0,xA=0,KA=0,nA=0,vA=0,re=0,UA=0,OA=0,HA=0,IA=0,ie=0,$A=0,WA=0,de=0,JA=0,bA=0,Ue=0;if(ie=g,g=g+256|0,i=ie+240|0,gA=ie+224|0,OA=ie,HA=ie+208|0,IA=ie+192|0,xA=ie+168|0,KA=ie+152|0,nA=ie+136|0,vA=ie+120|0,re=ie+104|0,UA=ie+80|0,A[i>>2]=r,A[gA>>2]=A[e>>2],A[gA+4>>2]=A[e+4>>2],A[gA+8>>2]=A[e+8>>2],A[gA+12>>2]=A[e+12>>2],Zt(gA,i,OA),A[a>>2]=0,gA=o+t+((o|0)==5&1)|0,(gA|0)<=(t|0)){g=ie;return}S=A[i>>2]|0,E=HA+4|0,D=HA+8|0,w=HA+12|0,Q=IA+8|0,R=t+5|0,P=16848+(S<<2)|0,M=xA+8|0,q=16928+(S<<2)|0,O=KA+8|0,K=nA+8|0,H=vA+8|0,j=IA+8|0,h=xA+8|0,k=xA+16|0,c=UA+8|0,y=UA+16|0,m=t,o=0,s=0,l=0,n=0;A:for(;;){d=OA+(((m|0)%5|0)<<4)|0,A[HA>>2]=A[d>>2],A[HA+4>>2]=A[d+4>>2],A[HA+8>>2]=A[d+8>>2],A[HA+12>>2]=A[d+12>>2];do;while(($e(HA,S,0,1)|0)==2);if((m|0)>(t|0)&(fe(r)|0)!=0){if(d=A[HA>>2]|0,e=A[E>>2]|0,f=A[D>>2]|0,i=A[w>>2]|0,$A=+(l-n|0),v[IA>>3]=+(s-n|0)-$A*.5,v[Q>>3]=$A*.8660254037844386,n=A[17008+(d*80|0)+(o<<2)>>2]|0,u=A[18608+(d*80|0)+(n*20|0)>>2]|0,l=A[18608+(d*80|0)+(n*20|0)+16>>2]|0,(l|0)>0){s=0,o=f;do JA=i+e|0,bA=(JA|0)<0,f=o+e-(bA?JA:0)|0,de=(f|0)<0,WA=i+o-(bA?JA:0)-(de?f:0)|0,i=(WA|0)<0,e=(bA?0:JA)-(de?f:0)-(i?WA:0)|0,o=(de?0:f)-(i?WA:0)|0,WA=i?0:WA,i=(o|0)<(e|0)?o:e,i=(WA|0)<(i|0)?WA:i,f=(i|0)>0,e=e-(f?i:0)|0,o=o-(f?i:0)|0,i=WA-(f?i:0)|0,s=s+1|0;while((s|0)<(l|0))}else o=f;switch(bA=(A[P>>2]|0)*3|0,WA=(ae(bA,A[18608+(d*80|0)+(n*20|0)+4>>2]|0)|0)+e|0,f=(ae(bA,A[18608+(d*80|0)+(n*20|0)+8>>2]|0)|0)+o|0,bA=(ae(bA,A[18608+(d*80|0)+(n*20|0)+12>>2]|0)|0)+i|0,n=(WA|0)<0,f=f-(n?WA:0)|0,de=(f|0)<0,bA=bA+(n?0-WA|0:0)+(de?0-f|0:0)|0,JA=(bA|0)<0,WA=(n?0:WA)-(de?f:0)-(JA?bA:0)|0,f=(de?0:f)-(JA?bA:0)|0,bA=JA?0:bA,JA=(f|0)<(WA|0)?f:WA,JA=(bA|0)<(JA|0)?bA:JA,de=(JA|0)>0,bA=bA-(de?JA:0)|0,$A=+(f-(de?JA:0)-bA|0),v[xA>>3]=+(WA-(de?JA:0)-bA|0)-$A*.5,v[M>>3]=$A*.8660254037844386,$A=+(A[q>>2]|0),v[KA>>3]=$A*3,v[O>>3]=0,Ue=$A*-1.5,v[nA>>3]=Ue,v[K>>3]=$A*2.598076211353316,v[vA>>3]=Ue,v[H>>3]=$A*-2.598076211353316,A[17008+(u*80|0)+(d<<2)>>2]|0){case 1:{e=nA,o=KA;break}case 3:{e=vA,o=nA;break}case 2:{e=KA,o=vA;break}default:{e=12;break A}}fa(IA,xA,o,e,re),l0(re,u,S,1,UA),bA=A[a>>2]|0,$A=+i0(+ +v[y>>3]),Ue=+Ae(+ +v[c>>3],+ +v[UA>>3]),v[a+8+(bA<<4)>>3]=$A,v[a+8+(bA<<4)+8>>3]=Ue,A[a>>2]=(A[a>>2]|0)+1}if((m|0)<(R|0)&&(bA=A[w>>2]|0,$A=+((A[D>>2]|0)-bA|0),v[IA>>3]=+((A[E>>2]|0)-bA|0)-$A*.5,v[j>>3]=$A*.8660254037844386,l0(IA,A[HA>>2]|0,S,1,xA),bA=A[a>>2]|0,$A=+i0(+ +v[k>>3]),Ue=+Ae(+ +v[h>>3],+ +v[xA>>3]),v[a+8+(bA<<4)>>3]=$A,v[a+8+(bA<<4)+8>>3]=Ue,A[a>>2]=(A[a>>2]|0)+1),m=m+1|0,(m|0)>=(gA|0)){e=3;break}else o=A[HA>>2]|0,s=A[E>>2]|0,l=A[D>>2]|0,n=A[w>>2]|0}if((e|0)==3){g=ie;return}else(e|0)==12&&cA(27073,27120,599,27130)}function Zt(e,r,t){e=e|0,r=r|0,t=t|0;var o=0,a=0,i=0,s=0,l=0,n=0,f=0,u=0,d=0,m=0,h=0,c=0;c=g,g=g+128|0,o=c+64|0,a=c,i=o,s=20208,l=i+60|0;do A[i>>2]=A[s>>2],i=i+4|0,s=s+4|0;while((i|0)<(l|0));i=a,s=20272,l=i+60|0;do A[i>>2]=A[s>>2],i=i+4|0,s=s+4|0;while((i|0)<(l|0));if(u=(fe(A[r>>2]|0)|0)==0,u=u?o:a,h=e+4|0,i=A[h>>2]|0,d=e+8|0,o=A[d>>2]|0,m=e+12|0,a=A[m>>2]|0,s=o+(i<<1)|0,A[h>>2]=s,o=a+(o<<1)|0,A[d>>2]=o,i=(a<<1)+i|0,A[m>>2]=i,a=o-s|0,l=i-s|0,(s|0)<0&&(A[d>>2]=a,A[m>>2]=l,A[h>>2]=0,o=a,s=0,i=l),l=s-o|0,a=i-o|0,(o|0)<0?(A[h>>2]=l,A[m>>2]=a,A[d>>2]=0,o=0):(a=i,l=s),s=l-a|0,i=o-a|0,(a|0)<0?(A[h>>2]=s,A[d>>2]=i,A[m>>2]=0,a=0):(i=o,s=l),o=(i|0)<(s|0)?i:s,o=(a|0)<(o|0)?a:o,(o|0)>0&&(a=a-o|0,i=i-o|0,s=s-o|0,A[h>>2]=s,A[d>>2]=i,A[m>>2]=a),n=(i<<1)+s|0,l=a+(s<<1)|0,A[h>>2]=l,A[d>>2]=n,i=(a<<1)+i|0,A[m>>2]=i,o=n-l|0,a=i-l|0,(l|0)<0?(A[d>>2]=o,A[m>>2]=a,A[h>>2]=0,l=0,i=a):o=n,s=l-o|0,a=i-o|0,(o|0)<0?(A[h>>2]=s,A[m>>2]=a,A[d>>2]=0,l=s,o=0):a=i,s=l-a|0,i=o-a|0,(a|0)<0?(A[h>>2]=s,A[d>>2]=i,A[m>>2]=0,a=0):(i=o,s=l),o=(i|0)<(s|0)?i:s,o=(a|0)<(o|0)?a:o,(o|0)>0&&(A[h>>2]=s-o,A[d>>2]=i-o,A[m>>2]=a-o),fe(A[r>>2]|0)|0&&(i=A[h>>2]|0,s=A[d>>2]|0,a=A[m>>2]|0,o=(s*3|0)+i|0,i=a+(i*3|0)|0,A[h>>2]=i,A[d>>2]=o,s=(a*3|0)+s|0,A[m>>2]=s,a=o-i|0,l=s-i|0,(i|0)<0?(A[d>>2]=a,A[m>>2]=l,A[h>>2]=0,o=a,n=0):(n=i,l=s),i=n-o|0,a=l-o|0,(o|0)<0?(A[h>>2]=i,A[m>>2]=a,A[d>>2]=0,n=i,s=0):(s=o,a=l),i=n-a|0,o=s-a|0,(a|0)<0?(A[h>>2]=i,A[d>>2]=o,A[m>>2]=0,s=o,a=0):i=n,o=(s|0)<(i|0)?s:i,o=(a|0)<(o|0)?a:o,(o|0)>0&&(A[h>>2]=i-o,A[d>>2]=s-o,A[m>>2]=a-o),A[r>>2]=(A[r>>2]|0)+1),A[t>>2]=A[e>>2],a=A[d>>2]|0,o=A[m>>2]|0,r=A[u+4>>2]|0,f=A[u+8>>2]|0,s=(A[u>>2]|0)+(A[h>>2]|0)|0,n=t+4|0,A[n>>2]=s,a=r+a|0,r=t+8|0,A[r>>2]=a,o=f+o|0,f=t+12|0,A[f>>2]=o,i=a-s|0,(s|0)<0&&(o=o-s|0,A[r>>2]=i,A[f>>2]=o,A[n>>2]=0,a=i,s=0),(a|0)<0&&(s=s-a|0,A[n>>2]=s,o=o-a|0,A[f>>2]=o,A[r>>2]=0,a=0),l=s-o|0,i=a-o|0,(o|0)<0?(A[n>>2]=l,A[r>>2]=i,A[f>>2]=0,s=l,o=0):i=a,a=(i|0)<(s|0)?i:s,a=(o|0)<(a|0)?o:a,(a|0)>0&&(A[n>>2]=s-a,A[r>>2]=i-a,A[f>>2]=o-a),A[t+16>>2]=A[e>>2],a=A[d>>2]|0,o=A[m>>2]|0,r=A[u+16>>2]|0,f=A[u+20>>2]|0,s=(A[u+12>>2]|0)+(A[h>>2]|0)|0,n=t+20|0,A[n>>2]=s,a=r+a|0,r=t+24|0,A[r>>2]=a,o=f+o|0,f=t+28|0,A[f>>2]=o,i=a-s|0,(s|0)<0&&(o=o-s|0,A[r>>2]=i,A[f>>2]=o,A[n>>2]=0,a=i,s=0),(a|0)<0&&(s=s-a|0,A[n>>2]=s,o=o-a|0,A[f>>2]=o,A[r>>2]=0,a=0),l=s-o|0,i=a-o|0,(o|0)<0?(A[n>>2]=l,A[r>>2]=i,A[f>>2]=0,s=l,o=0):i=a,a=(i|0)<(s|0)?i:s,a=(o|0)<(a|0)?o:a,(a|0)>0&&(A[n>>2]=s-a,A[r>>2]=i-a,A[f>>2]=o-a),A[t+32>>2]=A[e>>2],a=A[d>>2]|0,o=A[m>>2]|0,r=A[u+28>>2]|0,f=A[u+32>>2]|0,s=(A[u+24>>2]|0)+(A[h>>2]|0)|0,n=t+36|0,A[n>>2]=s,a=r+a|0,r=t+40|0,A[r>>2]=a,o=f+o|0,f=t+44|0,A[f>>2]=o,i=a-s|0,(s|0)<0&&(o=o-s|0,A[r>>2]=i,A[f>>2]=o,A[n>>2]=0,a=i,s=0),(a|0)<0&&(s=s-a|0,A[n>>2]=s,o=o-a|0,A[f>>2]=o,A[r>>2]=0,a=0),l=s-o|0,i=a-o|0,(o|0)<0?(A[n>>2]=l,A[r>>2]=i,A[f>>2]=0,s=l,o=0):i=a,a=(i|0)<(s|0)?i:s,a=(o|0)<(a|0)?o:a,(a|0)>0&&(A[n>>2]=s-a,A[r>>2]=i-a,A[f>>2]=o-a),A[t+48>>2]=A[e>>2],a=A[d>>2]|0,o=A[m>>2]|0,r=A[u+40>>2]|0,f=A[u+44>>2]|0,s=(A[u+36>>2]|0)+(A[h>>2]|0)|0,n=t+52|0,A[n>>2]=s,a=r+a|0,r=t+56|0,A[r>>2]=a,o=f+o|0,f=t+60|0,A[f>>2]=o,i=a-s|0,(s|0)<0&&(o=o-s|0,A[r>>2]=i,A[f>>2]=o,A[n>>2]=0,a=i,s=0),(a|0)<0&&(s=s-a|0,A[n>>2]=s,o=o-a|0,A[f>>2]=o,A[r>>2]=0,a=0),l=s-o|0,i=a-o|0,(o|0)<0?(A[n>>2]=l,A[r>>2]=i,A[f>>2]=0,s=l,o=0):i=a,a=(i|0)<(s|0)?i:s,a=(o|0)<(a|0)?o:a,(a|0)>0&&(A[n>>2]=s-a,A[r>>2]=i-a,A[f>>2]=o-a),A[t+64>>2]=A[e>>2],i=A[d>>2]|0,o=A[m>>2]|0,f=A[u+52>>2]|0,n=A[u+56>>2]|0,s=(A[u+48>>2]|0)+(A[h>>2]|0)|0,r=t+68|0,A[r>>2]=s,i=f+i|0,f=t+72|0,A[f>>2]=i,o=n+o|0,n=t+76|0,A[n>>2]=o,a=i-s|0,(s|0)<0?(o=o-s|0,A[f>>2]=a,A[n>>2]=o,A[r>>2]=0,i=0):(a=i,i=s),(a|0)<0&&(i=i-a|0,A[r>>2]=i,o=o-a|0,A[n>>2]=o,A[f>>2]=0,a=0),l=i-o|0,s=a-o|0,(o|0)<0?(A[r>>2]=l,A[f>>2]=s,A[n>>2]=0,i=l,o=0):s=a,a=(s|0)<(i|0)?s:i,a=(o|0)<(a|0)?o:a,(a|0)<=0){g=c;return}A[r>>2]=i-a,A[f>>2]=s-a,A[n>>2]=o-a,g=c}function $e(e,r,t,o){e=e|0,r=r|0,t=t|0,o=o|0;var a=0,i=0,s=0,l=0,n=0,f=0,u=0,d=0,m=0,h=0,c=0,k=0,y=0,D=0;if(m=A[16928+(r<<2)>>2]|0,d=(o|0)!=0,m=d?m*3|0:m,u=e+4|0,l=A[u>>2]|0,f=e+8|0,i=A[f>>2]|0,d){if(s=e+12|0,o=A[s>>2]|0,a=i+l+o|0,(a|0)==(m|0))return m=1,m|0;n=s}else n=e+12|0,a=A[n>>2]|0,o=a,a=i+l+a|0;if((a|0)<=(m|0))return m=0,m|0;do if((o|0)>0){if(a=A[e>>2]|0,(i|0)>0){a=18608+(a*80|0)+60|0,s=l;break}a=18608+(a*80|0)+40|0,t?(s=l-m|0,t=i+s|0,h=(t|0)<0,i=o+i-(h?t:0)|0,l=(i|0)<0,o=o+s-(h?t:0)-(l?i:0)|0,s=(o|0)<0,t=(h?0:t)-(l?i:0)-(s?o:0)|0,i=(l?0:i)-(s?o:0)|0,o=s?0:o,s=(i|0)<(t|0)?i:t,s=(o|0)<(s|0)?o:s,l=(s|0)>0,i=i-(l?s:0)|0,o=o-(l?s:0)|0,s=t-(l?s:0)+m|0,A[u>>2]=s,A[f>>2]=i,A[n>>2]=o):s=l}else a=18608+((A[e>>2]|0)*80|0)+20|0,s=l;while(!1);if(A[e>>2]=A[a>>2],l=A[a+16>>2]|0,(l|0)>0){t=0;do h=o+s|0,c=(h|0)<0,D=c?h:0,k=i+s-D|0,y=(k|0)<0,e=y?k:0,s=o+i-D-e|0,i=(s|0)<0,o=i?0:s,s=i?s:0,i=(y?0:k)-s|0,s=(c?0:h)-e-s|0,e=(i|0)<(s|0)?i:s,e=(o|0)<(e|0)?o:e,(e|0)>0&&(s=s-e|0,i=i-e|0,o=o-e|0),t=t+1|0;while((t|0)<(l|0));A[u>>2]=s,A[f>>2]=i,A[n>>2]=o}return k=A[16848+(r<<2)>>2]|0,k=d?k*3|0:k,y=ae(k,A[a+8>>2]|0)|0,D=ae(k,A[a+12>>2]|0)|0,s=(ae(k,A[a+4>>2]|0)|0)+s|0,A[u>>2]=s,i=y+i|0,A[f>>2]=i,o=D+o|0,A[n>>2]=o,a=i-s|0,(s|0)<0?(o=o-s|0,A[f>>2]=a,A[n>>2]=o,A[u>>2]=0,i=0):(a=i,i=s),(a|0)<0?(e=i-a|0,A[u>>2]=e,o=o-a|0,A[n>>2]=o,A[f>>2]=0,s=0):(e=i,s=a),i=e-o|0,a=s-o|0,(o|0)<0?(A[u>>2]=i,A[f>>2]=a,A[n>>2]=0,o=0):(a=s,i=e),s=(a|0)<(i|0)?a:i,s=(o|0)<(s|0)?o:s,(s|0)>0&&(i=i-s|0,a=a-s|0,o=o-s|0,A[u>>2]=i,A[f>>2]=a,A[n>>2]=o),d?(D=(a+i+o|0)==(m|0)?1:2,D|0):(D=2,D|0)}function Qi(e,r){e=e|0,r=r|0;var t=0;do t=$e(e,r,0,1)|0;while((t|0)==2);return t|0}function lr(e,r,t,o,a){e=e|0,r=r|0,t=t|0,o=o|0,a=a|0;var i=0,s=0,l=0,n=0,f=0,u=0,d=0,m=0,h=0,c=0,k=0,y=0,D=0,w=0,E=0,S=0,Q=0,R=0,P=0,M=0,q=0,O=0,K=0,H=0,j=0,gA=0,xA=0,KA=0,nA=0,vA=0,re=0,UA=0,OA=0,HA=0,IA=0;if(UA=g,g=g+272|0,i=UA+256|0,s=UA+240|0,nA=UA,vA=UA+224|0,re=UA+208|0,O=UA+184|0,K=UA+168|0,H=UA+152|0,j=UA+136|0,gA=UA+120|0,xA=UA+96|0,A[i>>2]=r,A[s>>2]=A[e>>2],A[s+4>>2]=A[e+4>>2],A[s+8>>2]=A[e+8>>2],A[s+12>>2]=A[e+12>>2],Kt(s,i,nA),A[a>>2]=0,q=o+t+((o|0)==6&1)|0,(q|0)<=(t|0)){g=UA;return}D=A[i>>2]|0,w=t+6|0,E=re+8|0,S=O+8|0,Q=16928+(D<<2)|0,R=K+8|0,P=H+8|0,M=j+8|0,k=A[s>>2]|0,m=vA+4|0,h=vA+8|0,c=vA+12|0,y=re+8|0,n=O+8|0,u=O+16|0,f=xA+8|0,d=xA+16|0,s=0,l=t,o=-1;A:for(;;){if(i=(l|0)%6|0,e=nA+(i<<4)|0,A[vA>>2]=A[e>>2],A[vA+4>>2]=A[e+4>>2],A[vA+8>>2]=A[e+8>>2],A[vA+12>>2]=A[e+12>>2],e=s,s=$e(vA,D,0,1)|0,(l|0)>(t|0)&(fe(r)|0)!=0&&(KA=A[vA>>2]|0,(e|0)!=1&(KA|0)!=(o|0))){switch(IA=(i+5|0)%6|0,e=A[nA+(IA<<4)+12>>2]|0,OA=+((A[nA+(IA<<4)+8>>2]|0)-e|0),v[re>>3]=+((A[nA+(IA<<4)+4>>2]|0)-e|0)-OA*.5,v[E>>3]=OA*.8660254037844386,e=A[nA+(i<<4)+12>>2]|0,OA=+((A[nA+(i<<4)+8>>2]|0)-e|0),v[O>>3]=+((A[nA+(i<<4)+4>>2]|0)-e|0)-OA*.5,v[S>>3]=OA*.8660254037844386,OA=+(A[Q>>2]|0),v[K>>3]=OA*3,v[R>>3]=0,HA=OA*-1.5,v[H>>3]=HA,v[P>>3]=OA*2.598076211353316,v[j>>3]=HA,v[M>>3]=OA*-2.598076211353316,A[17008+(k*80|0)+(((o|0)==(k|0)?KA:o)<<2)>>2]|0){case 1:{e=H,o=K;break}case 3:{e=j,o=H;break}case 2:{e=K,o=j;break}default:{e=8;break A}}fa(re,O,o,e,gA),!(ua(re,gA)|0)&&!(ua(O,gA)|0)&&(l0(gA,k,D,1,xA),IA=A[a>>2]|0,OA=+i0(+ +v[d>>3]),HA=+Ae(+ +v[f>>3],+ +v[xA>>3]),v[a+8+(IA<<4)>>3]=OA,v[a+8+(IA<<4)+8>>3]=HA,A[a>>2]=(A[a>>2]|0)+1)}if((l|0)<(w|0)&&(IA=A[c>>2]|0,OA=+((A[h>>2]|0)-IA|0),v[re>>3]=+((A[m>>2]|0)-IA|0)-OA*.5,v[y>>3]=OA*.8660254037844386,l0(re,A[vA>>2]|0,D,1,O),IA=A[a>>2]|0,OA=+i0(+ +v[u>>3]),HA=+Ae(+ +v[n>>3],+ +v[O>>3]),v[a+8+(IA<<4)>>3]=OA,v[a+8+(IA<<4)+8>>3]=HA,A[a>>2]=(A[a>>2]|0)+1),l=l+1|0,(l|0)>=(q|0)){e=3;break}else o=A[vA>>2]|0}if((e|0)==3){g=UA;return}else(e|0)==8&&cA(27157,27120,766,27202)}function Kt(e,r,t){e=e|0,r=r|0,t=t|0;var o=0,a=0,i=0,s=0,l=0,n=0,f=0,u=0,d=0,m=0,h=0,c=0,k=0;k=g,g=g+160|0,o=k+80|0,a=k,i=o,s=20336,l=i+72|0;do A[i>>2]=A[s>>2],i=i+4|0,s=s+4|0;while((i|0)<(l|0));i=a,s=20416,l=i+72|0;do A[i>>2]=A[s>>2],i=i+4|0,s=s+4|0;while((i|0)<(l|0));d=(fe(A[r>>2]|0)|0)==0,d=d?o:a,c=e+4|0,i=A[c>>2]|0,m=e+8|0,o=A[m>>2]|0,h=e+12|0,a=A[h>>2]|0,s=o+(i<<1)|0,A[c>>2]=s,o=a+(o<<1)|0,A[m>>2]=o,i=(a<<1)+i|0,A[h>>2]=i,a=o-s|0,l=i-s|0,(s|0)<0&&(A[m>>2]=a,A[h>>2]=l,A[c>>2]=0,o=a,s=0,i=l),l=s-o|0,a=i-o|0,(o|0)<0?(A[c>>2]=l,A[h>>2]=a,A[m>>2]=0,o=0):(a=i,l=s),s=l-a|0,i=o-a|0,(a|0)<0?(A[c>>2]=s,A[m>>2]=i,A[h>>2]=0,a=0):(i=o,s=l),o=(i|0)<(s|0)?i:s,o=(a|0)<(o|0)?a:o,(o|0)>0&&(a=a-o|0,i=i-o|0,s=s-o|0,A[c>>2]=s,A[m>>2]=i,A[h>>2]=a),n=(i<<1)+s|0,l=a+(s<<1)|0,A[c>>2]=l,A[m>>2]=n,i=(a<<1)+i|0,A[h>>2]=i,o=n-l|0,a=i-l|0,(l|0)<0?(A[m>>2]=o,A[h>>2]=a,A[c>>2]=0,l=0,i=a):o=n,s=l-o|0,a=i-o|0,(o|0)<0?(A[c>>2]=s,A[h>>2]=a,A[m>>2]=0,l=s,o=0):a=i,s=l-a|0,i=o-a|0,(a|0)<0?(A[c>>2]=s,A[m>>2]=i,A[h>>2]=0,a=0):(i=o,s=l),o=(i|0)<(s|0)?i:s,o=(a|0)<(o|0)?a:o,(o|0)>0&&(A[c>>2]=s-o,A[m>>2]=i-o,A[h>>2]=a-o),fe(A[r>>2]|0)|0&&(i=A[c>>2]|0,s=A[m>>2]|0,a=A[h>>2]|0,o=(s*3|0)+i|0,i=a+(i*3|0)|0,A[c>>2]=i,A[m>>2]=o,s=(a*3|0)+s|0,A[h>>2]=s,a=o-i|0,l=s-i|0,(i|0)<0?(A[m>>2]=a,A[h>>2]=l,A[c>>2]=0,o=a,n=0):(n=i,l=s),i=n-o|0,a=l-o|0,(o|0)<0?(A[c>>2]=i,A[h>>2]=a,A[m>>2]=0,n=i,s=0):(s=o,a=l),i=n-a|0,o=s-a|0,(a|0)<0?(A[c>>2]=i,A[m>>2]=o,A[h>>2]=0,s=o,a=0):i=n,o=(s|0)<(i|0)?s:i,o=(a|0)<(o|0)?a:o,(o|0)>0&&(A[c>>2]=i-o,A[m>>2]=s-o,A[h>>2]=a-o),A[r>>2]=(A[r>>2]|0)+1),n=0;do A[t+(n<<4)>>2]=A[e>>2],a=A[m>>2]|0,o=A[h>>2]|0,f=A[d+(n*12|0)+4>>2]|0,u=A[d+(n*12|0)+8>>2]|0,s=(A[d+(n*12|0)>>2]|0)+(A[c>>2]|0)|0,r=t+(n<<4)+4|0,A[r>>2]=s,a=f+a|0,f=t+(n<<4)+8|0,A[f>>2]=a,o=u+o|0,u=t+(n<<4)+12|0,A[u>>2]=o,i=a-s|0,(s|0)<0&&(o=o-s|0,A[f>>2]=i,A[u>>2]=o,A[r>>2]=0,a=i,s=0),(a|0)<0&&(s=s-a|0,A[r>>2]=s,o=o-a|0,A[u>>2]=o,A[f>>2]=0,a=0),l=s-o|0,i=a-o|0,(o|0)<0?(A[r>>2]=l,A[f>>2]=i,A[u>>2]=0,s=l,o=0):i=a,a=(i|0)<(s|0)?i:s,a=(o|0)<(a|0)?o:a,(a|0)>0&&(A[r>>2]=s-a,A[f>>2]=i-a,A[u>>2]=o-a),n=n+1|0;while((n|0)!=6);g=k}function nr(e,r){return e=e|0,r=r|0,r=I(e|0,r|0,52)|0,x()|0,r&15|0}function Jt(e,r){return e=e|0,r=r|0,r=I(e|0,r|0,45)|0,x()|0,r&127|0}function Fi(e,r,t,o){return e=e|0,r=r|0,t=t|0,o=o|0,(t+-1|0)>>>0>14?(o=4,o|0):(t=I(e|0,r|0,(15-t|0)*3|0)|0,x()|0,A[o>>2]=t&7,o=0,o|0)}function Oi(e,r,t,o){e=e|0,r=r|0,t=t|0,o=o|0;var a=0,i=0,s=0,l=0,n=0,f=0;if(e>>>0>15)return o=4,o|0;if(r>>>0>121)return o=17,o|0;s=N(e|0,0,52)|0,a=x()|0,l=N(r|0,0,45)|0,a=a|(x()|0)|134225919;A:do if((e|0)>=1){for(l=1,s=(F[20496+r>>0]|0)!=0,i=-1;;){if(r=A[t+(l+-1<<2)>>2]|0,r>>>0>6){a=18,r=10;break}if(!((r|0)==0|s^1))if((r|0)==1){a=19,r=10;break}else s=0;if(f=(15-l|0)*3|0,n=N(7,0,f|0)|0,a=a&~(x()|0),r=N(r|0,((r|0)<0)<<31>>31|0,f|0)|0,i=r|i&~n,a=x()|0|a,(l|0)<(e|0))l=l+1|0;else break A}if((r|0)==10)return a|0}else i=-1;while(!1);return f=o,A[f>>2]=i,A[f+4>>2]=a,f=0,f|0}function y0(e,r){e=e|0,r=r|0;var t=0,o=0,a=0,i=0,s=0;return!(!0&(r&-16777216|0)==134217728)||(o=I(e|0,r|0,52)|0,x()|0,o=o&15,t=I(e|0,r|0,45)|0,x()|0,t=t&127,t>>>0>121)?(e=0,e|0):(s=(o^15)*3|0,a=I(e|0,r|0,s|0)|0,s=N(a|0,x()|0,s|0)|0,a=x()|0,i=jA(-1227133514,-1171,s|0,a|0)|0,!((s&613566756&i|0)==0&(a&4681&(x()|0)|0)==0)||(s=(o*3|0)+19|0,i=N(~e|0,~r|0,s|0)|0,s=I(i|0,x()|0,s|0)|0,!((o|0)==15|(s|0)==0&(x()|0)==0))?(s=0,s|0):!(F[20496+t>>0]|0)||(r=r&8191,(e|0)==0&(r|0)==0)?(s=1,s|0):(s=Sr(e|0,r|0,0)|0,x()|0,((63-s|0)%3|0|0)!=0|0))}function Ri(e,r){e=e|0,r=r|0;var t=0,o=0,a=0,i=0,s=0;return!0&(r&-16777216|0)==134217728&&(o=I(e|0,r|0,52)|0,x()|0,o=o&15,t=I(e|0,r|0,45)|0,x()|0,t=t&127,t>>>0<=121)&&(s=(o^15)*3|0,a=I(e|0,r|0,s|0)|0,s=N(a|0,x()|0,s|0)|0,a=x()|0,i=jA(-1227133514,-1171,s|0,a|0)|0,(s&613566756&i|0)==0&(a&4681&(x()|0)|0)==0)&&(s=(o*3|0)+19|0,i=N(~e|0,~r|0,s|0)|0,s=I(i|0,x()|0,s|0)|0,(o|0)==15|(s|0)==0&(x()|0)==0)&&(!(F[20496+t>>0]|0)||(t=r&8191,(e|0)==0&(t|0)==0)||(s=Sr(e|0,t|0,0)|0,x()|0,(63-s|0)%3|0|0))||Wt(e,r)|0?(s=1,s|0):(s=(da(e,r)|0)!=0&1,s|0)}function fr(e,r,t,o){e=e|0,r=r|0,t=t|0,o=o|0;var a=0,i=0,s=0,l=0;if(a=N(r|0,0,52)|0,i=x()|0,t=N(t|0,0,45)|0,t=i|(x()|0)|134225919,(r|0)<1){i=-1,o=t,r=e,A[r>>2]=i,e=e+4|0,A[e>>2]=o;return}for(i=1,a=-1;s=(15-i|0)*3|0,l=N(7,0,s|0)|0,t=t&~(x()|0),s=N(o|0,0,s|0)|0,a=a&~l|s,t=t|(x()|0),(i|0)!=(r|0);)i=i+1|0;l=e,s=l,A[s>>2]=a,l=l+4|0,A[l>>2]=t}function ur(e,r,t,o){e=e|0,r=r|0,t=t|0,o=o|0;var a=0,i=0;if(i=I(e|0,r|0,52)|0,x()|0,i=i&15,t>>>0>15)return o=4,o|0;if((i|0)<(t|0))return o=12,o|0;if((i|0)==(t|0))return A[o>>2]=e,A[o+4>>2]=r,o=0,o|0;if(a=N(t|0,0,52)|0,a=a|e,e=x()|0|r&-15728641,(i|0)>(t|0))do r=N(7,0,(14-t|0)*3|0)|0,t=t+1|0,a=r|a,e=x()|0|e;while((t|0)<(i|0));return A[o>>2]=a,A[o+4>>2]=e,o=0,o|0}function n0(e,r,t,o){e=e|0,r=r|0,t=t|0,o=o|0;var a=0,i=0,s=0;if(i=I(e|0,r|0,52)|0,x()|0,i=i&15,!((t|0)<16&(i|0)<=(t|0)))return o=4,o|0;a=t-i|0,t=I(e|0,r|0,45)|0,x()|0;A:do if(!(TA(t&127)|0))t=Me(7,0,a,((a|0)<0)<<31>>31)|0,a=x()|0;else{e:do if(i|0){for(t=1;s=N(7,0,(15-t|0)*3|0)|0,!!((s&e|0)==0&((x()|0)&r|0)==0);)if(t>>>0<i>>>0)t=t+1|0;else break e;t=Me(7,0,a,((a|0)<0)<<31>>31)|0,a=x()|0;break A}while(!1);t=Me(7,0,a,((a|0)<0)<<31>>31)|0,t=FA(t|0,x()|0,5,0)|0,t=V(t|0,x()|0,-5,-1)|0,t=Ee(t|0,x()|0,6,0)|0,t=V(t|0,x()|0,1,0)|0,a=x()|0}while(!1);return s=o,A[s>>2]=t,A[s+4>>2]=a,s=0,s|0}function BA(e,r){e=e|0,r=r|0;var t=0,o=0,a=0;if(a=I(e|0,r|0,45)|0,x()|0,!(TA(a&127)|0))return a=0,a|0;a=I(e|0,r|0,52)|0,x()|0,a=a&15;A:do if(!a)t=0;else for(o=1;;){if(t=I(e|0,r|0,(15-o|0)*3|0)|0,x()|0,t=t&7,t|0)break A;if(o>>>0<a>>>0)o=o+1|0;else{t=0;break}}while(!1);return a=(t|0)==0&1,a|0}function Ii(e,r,t,o){e=e|0,r=r|0,t=t|0,o=o|0;var a=0,i=0,s=0,l=0;if(s=g,g=g+16|0,i=s,gr(i,e,r,t),r=i,e=A[r>>2]|0,r=A[r+4>>2]|0,(e|0)==0&(r|0)==0)return g=s,0;a=0,t=0;do l=o+(a<<3)|0,A[l>>2]=e,A[l+4>>2]=r,a=V(a|0,t|0,1,0)|0,t=x()|0,xr(i),l=i,e=A[l>>2]|0,r=A[l+4>>2]|0;while(!((e|0)==0&(r|0)==0));return g=s,0}function Xt(e,r,t,o){return e=e|0,r=r|0,t=t|0,o=o|0,(o|0)<(t|0)?(t=r,o=e,sA(t|0),o|0):(t=N(-1,-1,((o-t|0)*3|0)+3|0)|0,o=N(~t|0,~(x()|0)|0,(15-o|0)*3|0)|0,t=~(x()|0)&r,o=~o&e,sA(t|0),o|0)}function Aa(e,r,t,o){e=e|0,r=r|0,t=t|0,o=o|0;var a=0;return a=I(e|0,r|0,52)|0,x()|0,a=a&15,(t|0)<16&(a|0)<=(t|0)?((a|0)<(t|0)&&(a=N(-1,-1,((t+-1-a|0)*3|0)+3|0)|0,a=N(~a|0,~(x()|0)|0,(15-t|0)*3|0)|0,r=~(x()|0)&r,e=~a&e),a=N(t|0,0,52)|0,t=r&-15728641|(x()|0),A[o>>2]=e|a,A[o+4>>2]=t,o=0,o|0):(o=4,o|0)}function Gi(e,r,t,o){e=e|0,r=r|0,t=t|0,o=o|0;var a=0,i=0,s=0,l=0,n=0,f=0,u=0,d=0,m=0,h=0,c=0,k=0,y=0,D=0,w=0,E=0,S=0,Q=0,R=0,P=0,M=0,q=0,O=0,K=0,H=0,j=0;if((t|0)==0&(o|0)==0)return j=0,j|0;if(a=e,i=A[a>>2]|0,a=A[a+4>>2]|0,!0&(a&15728640|0)==0){if(!((o|0)>0|(o|0)==0&t>>>0>0)||(j=r,A[j>>2]=i,A[j+4>>2]=a,(t|0)==1&(o|0)==0))return j=0,j|0;a=1,i=0;do K=e+(a<<3)|0,H=A[K+4>>2]|0,j=r+(a<<3)|0,A[j>>2]=A[K>>2],A[j+4>>2]=H,a=V(a|0,i|0,1,0)|0,i=x()|0;while((i|0)<(o|0)|(i|0)==(o|0)&a>>>0<t>>>0);return a=0,a|0}if(O=t<<3,H=QA(O)|0,!H)return j=13,j|0;if(me(H|0,e|0,O|0)|0,K=ee(t,8)|0,!K)return $(H),j=13,j|0;A:for(;;){a=H,f=A[a>>2]|0,a=A[a+4>>2]|0,M=I(f|0,a|0,52)|0,x()|0,M=M&15,q=M+-1|0,P=(M|0)!=0,R=(o|0)>0|(o|0)==0&t>>>0>0;e:do if(P&R){if(w=N(q|0,0,52)|0,E=x()|0,q>>>0>15){if(!((f|0)==0&(a|0)==0)){j=16;break A}for(i=0,e=0;;){if(i=V(i|0,e|0,1,0)|0,e=x()|0,!((e|0)<(o|0)|(e|0)==(o|0)&i>>>0<t>>>0))break e;if(s=H+(i<<3)|0,Q=A[s>>2]|0,s=A[s+4>>2]|0,!((Q|0)==0&(s|0)==0)){a=s,j=16;break A}}}for(l=f,e=a,i=0,s=0;;){if(!((l|0)==0&(e|0)==0)){if(!(!0&(e&117440512|0)==0)){j=21;break A}if(u=I(l|0,e|0,52)|0,x()|0,u=u&15,(u|0)<(q|0)){a=12,j=27;break A}if((u|0)!=(q|0)&&(l=l|w,e=e&-15728641|E,u>>>0>=M>>>0)){n=q;do Q=N(7,0,(14-n|0)*3|0)|0,n=n+1|0,l=Q|l,e=x()|0|e;while(n>>>0<u>>>0)}if(m=ye(l|0,e|0,t|0,o|0)|0,h=x()|0,n=K+(m<<3)|0,u=n,d=A[u>>2]|0,u=A[u+4>>2]|0,!((d|0)==0&(u|0)==0)){y=0,D=0;do{if((y|0)>(o|0)|(y|0)==(o|0)&D>>>0>t>>>0){j=31;break A}if((d|0)==(l|0)&(u&-117440513|0)==(e|0)){c=I(d|0,u|0,56)|0,x()|0,c=c&7,k=c+1|0,Q=I(d|0,u|0,45)|0,x()|0;r:do if(!(TA(Q&127)|0))u=7;else{if(d=I(d|0,u|0,52)|0,x()|0,d=d&15,!d){u=6;break}for(u=1;;){if(Q=N(7,0,(15-u|0)*3|0)|0,!((Q&l|0)==0&((x()|0)&e|0)==0)){u=7;break r}if(u>>>0<d>>>0)u=u+1|0;else{u=6;break}}}while(!1);if((c+2|0)>>>0>u>>>0){j=41;break A}Q=N(k|0,0,56)|0,e=x()|0|e&-117440513,S=n,A[S>>2]=0,A[S+4>>2]=0,l=Q|l}else m=V(m|0,h|0,1,0)|0,m=Pe(m|0,x()|0,t|0,o|0)|0,h=x()|0;D=V(D|0,y|0,1,0)|0,y=x()|0,n=K+(m<<3)|0,u=n,d=A[u>>2]|0,u=A[u+4>>2]|0}while(!((d|0)==0&(u|0)==0))}Q=n,A[Q>>2]=l,A[Q+4>>2]=e}if(i=V(i|0,s|0,1,0)|0,s=x()|0,!((s|0)<(o|0)|(s|0)==(o|0)&i>>>0<t>>>0))break e;e=H+(i<<3)|0,l=A[e>>2]|0,e=A[e+4>>2]|0}}while(!1);if(Q=V(t|0,o|0,5,0)|0,S=x()|0,S>>>0<0|(S|0)==0&Q>>>0<11){j=85;break}if(Q=Ee(t|0,o|0,6,0)|0,x()|0,Q=ee(Q,8)|0,!Q){j=48;break}do if(R){for(k=0,e=0,c=0,y=0;;){if(u=K+(k<<3)|0,s=u,i=A[s>>2]|0,s=A[s+4>>2]|0,(i|0)==0&(s|0)==0)S=c;else{d=I(i|0,s|0,56)|0,x()|0,d=d&7,l=d+1|0,m=s&-117440513,S=I(i|0,s|0,45)|0,x()|0;e:do if(TA(S&127)|0){if(h=I(i|0,s|0,52)|0,x()|0,h=h&15,h|0)for(n=1;;){if(S=N(7,0,(15-n|0)*3|0)|0,!((i&S|0)==0&(m&(x()|0)|0)==0))break e;if(n>>>0<h>>>0)n=n+1|0;else break}s=N(l|0,0,56)|0,i=s|i,s=x()|0|m,l=u,A[l>>2]=i,A[l+4>>2]=s,l=d+2|0}while(!1);(l|0)==7?(S=Q+(e<<3)|0,A[S>>2]=i,A[S+4>>2]=s&-117440513,e=V(e|0,c|0,1,0)|0,S=x()|0):S=c}if(k=V(k|0,y|0,1,0)|0,y=x()|0,(y|0)<(o|0)|(y|0)==(o|0)&k>>>0<t>>>0)c=S;else break}if(R){if(D=q>>>0>15,w=N(q|0,0,52)|0,E=x()|0,!P){for(i=0,n=0,l=0,s=0;(f|0)==0&(a|0)==0||(q=r+(i<<3)|0,A[q>>2]=f,A[q+4>>2]=a,i=V(i|0,n|0,1,0)|0,n=x()|0),l=V(l|0,s|0,1,0)|0,s=x()|0,!!((s|0)<(o|0)|(s|0)==(o|0)&l>>>0<t>>>0);)a=H+(l<<3)|0,f=A[a>>2]|0,a=A[a+4>>2]|0;a=S;break}for(i=0,n=0,s=0,l=0;;){do if(!((f|0)==0&(a|0)==0)){if(h=I(f|0,a|0,52)|0,x()|0,h=h&15,D|(h|0)<(q|0)){j=80;break A}if((h|0)!=(q|0)){if(u=f|w,d=a&-15728641|E,h>>>0>=M>>>0){m=q;do P=N(7,0,(14-m|0)*3|0)|0,m=m+1|0,u=P|u,d=x()|0|d;while(m>>>0<h>>>0)}}else u=f,d=a;c=ye(u|0,d|0,t|0,o|0)|0,m=0,h=0,y=x()|0;do{if((m|0)>(o|0)|(m|0)==(o|0)&h>>>0>t>>>0){j=81;break A}if(P=K+(c<<3)|0,k=A[P+4>>2]|0,(k&-117440513|0)==(d|0)&&(A[P>>2]|0)==(u|0)){j=65;break}P=V(c|0,y|0,1,0)|0,c=Pe(P|0,x()|0,t|0,o|0)|0,y=x()|0,h=V(h|0,m|0,1,0)|0,m=x()|0,P=K+(c<<3)|0}while(!((A[P>>2]|0)==(u|0)&&(A[P+4>>2]|0)==(d|0)));if((j|0)==65&&(j=0,!0&(k&117440512|0)==100663296))break;P=r+(i<<3)|0,A[P>>2]=f,A[P+4>>2]=a,i=V(i|0,n|0,1,0)|0,n=x()|0}while(!1);if(s=V(s|0,l|0,1,0)|0,l=x()|0,!((l|0)<(o|0)|(l|0)==(o|0)&s>>>0<t>>>0))break;a=H+(s<<3)|0,f=A[a>>2]|0,a=A[a+4>>2]|0}a=S}else i=0,a=S}else i=0,e=0,a=0;while(!1);if(_e(K|0,0,O|0)|0,me(H|0,Q|0,e<<3|0)|0,$(Q),(e|0)==0&(a|0)==0){j=89;break}else r=r+(i<<3)|0,o=a,t=e}if((j|0)==16)!0&(a&117440512|0)==0?(a=4,j=27):j=21;else if((j|0)==31)cA(27634,27225,620,27235);else{if((j|0)==41)return $(H),$(K),j=10,j|0;if((j|0)==48)return $(H),$(K),j=13,j|0;(j|0)==80?cA(27634,27225,711,27235):(j|0)==81?cA(27634,27225,723,27235):(j|0)==85&&(me(r|0,H|0,t<<3|0)|0,j=89)}return(j|0)==21?($(H),$(K),j=5,j|0):(j|0)==27?($(H),$(K),j=a,j|0):(j|0)==89?($(H),$(K),j=0,j|0):0}function Ui(e,r,t,o,a,i,s){e=e|0,r=r|0,t=t|0,o=o|0,a=a|0,i=i|0,s=s|0;var l=0,n=0,f=0,u=0,d=0,m=0,h=0,c=0,k=0;if(k=g,g=g+16|0,c=k,!((t|0)>0|(t|0)==0&r>>>0>0))return c=0,g=k,c|0;if((s|0)>=16)return c=12,g=k,c|0;m=0,h=0,d=0,l=0;A:for(;;){if(f=e+(m<<3)|0,n=A[f>>2]|0,f=A[f+4>>2]|0,u=I(n|0,f|0,52)|0,x()|0,(u&15|0)>(s|0)){l=12,n=11;break}if(gr(c,n,f,s),u=c,f=A[u>>2]|0,u=A[u+4>>2]|0,(f|0)==0&(u|0)==0)n=d;else{n=d;do{if(!((l|0)<(i|0)|(l|0)==(i|0)&n>>>0<a>>>0)){n=10;break A}d=o+(n<<3)|0,A[d>>2]=f,A[d+4>>2]=u,n=V(n|0,l|0,1,0)|0,l=x()|0,xr(c),d=c,f=A[d>>2]|0,u=A[d+4>>2]|0}while(!((f|0)==0&(u|0)==0))}if(m=V(m|0,h|0,1,0)|0,h=x()|0,(h|0)<(t|0)|(h|0)==(t|0)&m>>>0<r>>>0)d=n;else{l=0,n=11;break}}return(n|0)==10?(c=14,g=k,c|0):(n|0)==11?(g=k,l|0):0}function Hi(e,r,t,o,a){e=e|0,r=r|0,t=t|0,o=o|0,a=a|0;var i=0,s=0,l=0,n=0,f=0,u=0,d=0,m=0;m=g,g=g+16|0,d=m;A:do if((t|0)>0|(t|0)==0&r>>>0>0){for(f=0,s=0,i=0,u=0;;){if(n=e+(f<<3)|0,l=A[n>>2]|0,n=A[n+4>>2]|0,!((l|0)==0&(n|0)==0)&&(n=(n0(l,n,o,d)|0)==0,l=d,s=V(A[l>>2]|0,A[l+4>>2]|0,s|0,i|0)|0,i=x()|0,!n)){i=12;break}if(f=V(f|0,u|0,1,0)|0,u=x()|0,!((u|0)<(t|0)|(u|0)==(t|0)&f>>>0<r>>>0))break A}return g=m,i|0}else s=0,i=0;while(!1);return A[a>>2]=s,A[a+4>>2]=i,a=0,g=m,a|0}function zi(e,r){return e=e|0,r=r|0,r=I(e|0,r|0,52)|0,x()|0,r&1|0}function oe(e,r){e=e|0,r=r|0;var t=0,o=0,a=0;if(a=I(e|0,r|0,52)|0,x()|0,a=a&15,!a)return a=0,a|0;for(o=1;;){if(t=I(e|0,r|0,(15-o|0)*3|0)|0,x()|0,t=t&7,t|0){o=5;break}if(o>>>0<a>>>0)o=o+1|0;else{t=0,o=5;break}}return(o|0)==5?t|0:0}function dr(e,r){e=e|0,r=r|0;var t=0,o=0,a=0,i=0,s=0,l=0,n=0,f=0,u=0;if(u=I(e|0,r|0,52)|0,x()|0,u=u&15,!u)return f=r,u=e,sA(f|0),u|0;for(f=1,t=0;;){switch(o=(15-f|0)*3|0,l=N(7,0,o|0)|0,n=x()|0,i=e&~l,s=r&~n,e=I(e|0,r|0,o|0)|0,x()|0,e&7){case 1:{e=5;break}case 5:{e=4;break}case 4:{e=6;break}case 6:{e=2;break}case 2:{e=3;break}case 3:{e=1;break}default:e=e&7}o=N(e|0,0,o|0)|0,a=x()|0,e=o|i,r=a|s;A:do if(!t)if((o&l|0)==0&(a&n|0)==0)t=0;else if(s=I(e|0,r|0,52)|0,x()|0,s=s&15,!s)t=1;else{t=1;e:for(;;){switch(n=I(e|0,r|0,(15-t|0)*3|0)|0,x()|0,n&7){case 1:break e;case 0:break;default:{t=1;break A}}if(t>>>0<s>>>0)t=t+1|0;else{t=1;break A}}for(i=1;;){switch(a=(15-i|0)*3|0,t=I(e|0,r|0,a|0)|0,x()|0,o=N(7,0,a|0)|0,o=e&~o,r=r&~(x()|0),t&7){case 1:{e=5;break}case 5:{e=4;break}case 4:{e=6;break}case 6:{e=2;break}case 2:{e=3;break}case 3:{e=1;break}default:e=t&7}if(e=N(e|0,0,a|0)|0,e=e|o,r=x()|0|r,i>>>0<s>>>0)i=i+1|0;else{t=1;break A}}}while(!1);if(f>>>0<u>>>0)f=f+1|0;else break}return sA(r|0),e|0}function Ie(e,r){e=e|0,r=r|0;var t=0,o=0,a=0,i=0,s=0;if(s=I(e|0,r|0,52)|0,x()|0,s=s&15,!s)return i=r,s=e,sA(i|0),s|0;for(i=1;;){switch(a=(15-i|0)*3|0,t=I(e|0,r|0,a|0)|0,x()|0,o=N(7,0,a|0)|0,o=e&~o,r=r&~(x()|0),t&7){case 1:{e=5;break}case 5:{e=4;break}case 4:{e=6;break}case 6:{e=2;break}case 2:{e=3;break}case 3:{e=1;break}default:e=t&7}if(e=N(e|0,0,a|0)|0,e=e|o,r=x()|0|r,i>>>0<s>>>0)i=i+1|0;else break}return sA(r|0),e|0}function Ni(e,r){e=e|0,r=r|0;var t=0,o=0,a=0,i=0,s=0,l=0,n=0,f=0,u=0;if(u=I(e|0,r|0,52)|0,x()|0,u=u&15,!u)return f=r,u=e,sA(f|0),u|0;for(f=1,t=0;;){switch(o=(15-f|0)*3|0,l=N(7,0,o|0)|0,n=x()|0,i=e&~l,s=r&~n,e=I(e|0,r|0,o|0)|0,x()|0,e&7){case 1:{e=3;break}case 3:{e=2;break}case 2:{e=6;break}case 6:{e=4;break}case 4:{e=5;break}case 5:{e=1;break}default:e=e&7}o=N(e|0,0,o|0)|0,a=x()|0,e=o|i,r=a|s;A:do if(!t)if((o&l|0)==0&(a&n|0)==0)t=0;else if(s=I(e|0,r|0,52)|0,x()|0,s=s&15,!s)t=1;else{t=1;e:for(;;){switch(n=I(e|0,r|0,(15-t|0)*3|0)|0,x()|0,n&7){case 1:break e;case 0:break;default:{t=1;break A}}if(t>>>0<s>>>0)t=t+1|0;else{t=1;break A}}for(i=1;;){switch(t=(15-i|0)*3|0,o=N(7,0,t|0)|0,o=e&~o,a=r&~(x()|0),e=I(e|0,r|0,t|0)|0,x()|0,e&7){case 1:{e=3;break}case 3:{e=2;break}case 2:{e=6;break}case 6:{e=4;break}case 4:{e=5;break}case 5:{e=1;break}default:e=e&7}if(e=N(e|0,0,t|0)|0,e=e|o,r=x()|0|a,i>>>0<s>>>0)i=i+1|0;else{t=1;break A}}}while(!1);if(f>>>0<u>>>0)f=f+1|0;else break}return sA(r|0),e|0}function pr(e,r){e=e|0,r=r|0;var t=0,o=0,a=0,i=0,s=0;if(s=I(e|0,r|0,52)|0,x()|0,s=s&15,!s)return i=r,s=e,sA(i|0),s|0;for(i=1;;){switch(o=(15-i|0)*3|0,t=N(7,0,o|0)|0,t=e&~t,a=r&~(x()|0),e=I(e|0,r|0,o|0)|0,x()|0,e&7){case 1:{e=3;break}case 3:{e=2;break}case 2:{e=6;break}case 6:{e=4;break}case 4:{e=5;break}case 5:{e=1;break}default:e=e&7}if(e=N(e|0,0,o|0)|0,e=e|t,r=x()|0|a,i>>>0<s>>>0)i=i+1|0;else break}return sA(r|0),e|0}function ji(e,r){e=e|0,r=r|0;var t=0,o=0,a=0,i=0,s=0,l=0,n=0,f=0,u=0,d=0,m=0,h=0,c=0,k=0,y=0,D=0,w=0,E=0,S=0,Q=0,R=0,P=0;if(S=g,g=g+16|0,E=S,N(r|0,0,52)|0,t=x()|0|134225919,!r)return(A[e+4>>2]|0)>2||(A[e+8>>2]|0)>2||(A[e+12>>2]|0)>2?(w=0,E=0,sA(w|0),g=S,E|0):(N(zt(e)|0,0,45)|0,w=x()|0|t,E=-1,sA(w|0),g=S,E|0);A[E>>2]=A[e>>2],A[E+4>>2]=A[e+4>>2],A[E+8>>2]=A[e+8>>2],A[E+12>>2]=A[e+12>>2],w=E+4|0;A:do if((r|0)>0)for(k=E+8|0,y=E+12|0,c=r,d=A[k>>2]|0,m=A[y>>2]|0,r=-1,u=A[E+4>>2]|0;;){h=c,c=c+-1|0,e=u-m|0,o=d-m|0,h&1?(i=ge(+((e*3|0)-o|0)*.14285714285714285)|0,A[w>>2]=i,e=ge(+((o<<1)+e|0)*.14285714285714285)|0,A[k>>2]=e,A[y>>2]=0,o=e-i|0,a=0-i|0,(i|0)<0?(A[k>>2]=o,A[y>>2]=a,A[w>>2]=0,e=o,s=0):(s=i,a=0),i=s-e|0,o=a-e|0,(e|0)<0?(A[w>>2]=i,A[y>>2]=o,A[k>>2]=0,s=i,i=0):(o=a,i=e),e=s-o|0,a=i-o|0,(o|0)<0?(A[w>>2]=e,A[k>>2]=a,A[y>>2]=0,i=0):(a=i,e=s,i=o),o=(a|0)<(e|0)?a:e,o=(i|0)<(o|0)?i:o,(o|0)>0&&(i=i-o|0,a=a-o|0,e=e-o|0,A[w>>2]=e,A[k>>2]=a,A[y>>2]=i),R=a+(e*3|0)|0,Q=(R|0)<0,f=i+(a*3|0)-(Q?R:0)|0,n=(f|0)<0,o=(i*3|0)+e-(Q?R:0)-(n?f:0)|0,l=(o|0)<0,P=l?0:o,s=(n?0:f)-(l?o:0)|0,o=(Q?0:R)-(n?f:0)-(l?o:0)|0,l=(s|0)<(o|0)?s:o,l=(P|0)<(l|0)?P:l,f=(l|0)>0,n=f?l:0,s=s-(f?l:0)|0,l=P-(f?l:0)|0,f=i):(l=ge(+((e<<1)+o|0)*.14285714285714285)|0,A[w>>2]=l,a=ge(+((o*3|0)-e|0)*.14285714285714285)|0,A[k>>2]=a,A[y>>2]=0,o=a-l|0,e=0-l|0,(l|0)<0?(A[k>>2]=o,A[y>>2]=e,A[w>>2]=0,a=o,l=0):e=0,s=l-a|0,o=e-a|0,(a|0)<0?(A[w>>2]=s,A[y>>2]=o,A[k>>2]=0,i=o,a=0):(i=e,s=l),e=s-i|0,o=a-i|0,(i|0)<0?(A[w>>2]=e,A[k>>2]=o,A[y>>2]=0,a=o,i=0):e=s,o=(a|0)<(e|0)?a:e,o=(i|0)<(o|0)?i:o,(o|0)>0&&(i=i-o|0,a=a-o|0,e=e-o|0,A[w>>2]=e,A[k>>2]=a,A[y>>2]=i),R=i+(e*3|0)|0,P=(R|0)<0,f=(a*3|0)+e-(P?R:0)|0,n=(f|0)<0,o=(i*3|0)+a-(P?R:0)-(n?f:0)|0,l=(o|0)<0,Q=l?0:o,s=(n?0:f)-(l?o:0)|0,o=(P?0:R)-(n?f:0)-(l?o:0)|0,l=(s|0)<(o|0)?s:o,l=(Q|0)<(l|0)?Q:l,f=(l|0)>0,n=f?l:0,s=s-(f?l:0)|0,l=Q-(f?l:0)|0,f=i),o=u+(n-o)|0,i=(o|0)<0,n=d-s-(i?o:0)|0,s=(n|0)<0,m=m-l+(i?0-o|0:0)+(s?0-n|0:0)|0,u=(m|0)<0,l=u?0:m,P=(s?0:n)-(u?m:0)|0,m=(i?0:o)-(s?n:0)-(u?m:0)|0,u=(P|0)<(m|0)?P:m,u=(l|0)<(u|0)?l:u,n=(u|0)>0,m=m-(n?u:0)|0,s=(15-h|0)*3|0,o=N(7,0,s|0)|0,o=r&~o,i=t&~(x()|0),d=(m|0)<0,R=d?m:0,P=P-(n?u:0)-R|0,Q=(P|0)<0,R=(Q?0-P|0:0)+(l-(n?u:0)-R)|0,t=(R|0)<0,r=t?0:R,R=t?R:0,t=(Q?0:P)-R|0,R=(d?0:m)-(Q?P:0)-R|0,P=(t|0)<(R|0)?t:R,P=(r|0)<(P|0)?r:P,P=(P|0)>0?P:0,r=r-P|0,t=t-P|0;e:do switch(R-P|0){case 0:switch(t|0){case 0:{r=(r|0)==0?0:(r|0)==1?1:7;break e}case 1:{r=(r|0)==0?2:(r|0)==1?3:7;break e}default:{D=36;break e}}case 1:switch(t|0){case 0:{r=(r|0)==0?4:(r|0)==1?5:7;break e}case 1:if(r){D=36;break e}else{r=6;break e}default:{D=36;break e}}default:D=36}while(!1);if((D|0)==36&&(D=0,r=7),r=N(r|0,0,s|0)|0,r=r|o,t=x()|0|i,(h|0)<=1)break A;d=a,m=f,u=e}else r=-1,e=A[w>>2]|0;while(!1);A:do if((e|0)<=2&&(A[E+8>>2]|0)<=2&&(A[E+12>>2]|0)<=2){if(o=zt(E)|0,e=N(o|0,0,45)|0,r=e|r,e=x()|0|t&-1040385,n=di(E)|0,!(TA(o)|0)){if((n|0)<=0)break;for(l=0;;){s=I(r|0,e|0,52)|0,x()|0,s=s&15;e:do if(s)for(i=1;;){switch(a=(15-i|0)*3|0,t=I(r|0,e|0,a|0)|0,x()|0,o=N(7,0,a|0)|0,r=r&~o,o=e&~(x()|0),t&7){case 1:{e=5;break}case 5:{e=4;break}case 4:{e=6;break}case 6:{e=2;break}case 2:{e=3;break}case 3:{e=1;break}default:e=t&7}if(e=N(e|0,0,a|0)|0,r=e|r,e=x()|0|o,i>>>0<s>>>0)i=i+1|0;else break e}while(!1);if(l=l+1|0,(l|0)==(n|0))break A}}s=I(r|0,e|0,52)|0,x()|0,s=s&15;e:do if(s){t=1;r:for(;;){switch(P=I(r|0,e|0,(15-t|0)*3|0)|0,x()|0,P&7){case 1:break r;case 0:break;default:break e}if(t>>>0<s>>>0)t=t+1|0;else break e}if(Nt(o,A[E>>2]|0)|0)for(i=1;;){switch(t=(15-i|0)*3|0,o=N(7,0,t|0)|0,o=r&~o,a=e&~(x()|0),e=I(r|0,e|0,t|0)|0,x()|0,e&7){case 1:{e=3;break}case 3:{e=2;break}case 2:{e=6;break}case 6:{e=4;break}case 4:{e=5;break}case 5:{e=1;break}default:e=e&7}if(r=N(e|0,0,t|0)|0,r=r|o,e=x()|0|a,i>>>0<s>>>0)i=i+1|0;else break e}else for(i=1;;){switch(a=(15-i|0)*3|0,t=I(r|0,e|0,a|0)|0,x()|0,o=N(7,0,a|0)|0,r=r&~o,o=e&~(x()|0),t&7){case 1:{e=5;break}case 5:{e=4;break}case 4:{e=6;break}case 6:{e=2;break}case 2:{e=3;break}case 3:{e=1;break}default:e=t&7}if(e=N(e|0,0,a|0)|0,r=e|r,e=x()|0|o,i>>>0<s>>>0)i=i+1|0;else break e}}while(!1);if((n|0)>0){t=0;do r=dr(r,e)|0,e=x()|0,t=t+1|0;while((t|0)!=(n|0))}}else r=0,e=0;while(!1);return R=e,P=r,sA(R|0),g=S,P|0}function fe(e){return e=e|0,(e|0)%2|0|0}function mr(e,r,t){e=e|0,r=r|0,t=t|0;var o=0,a=0,i=0,s=0,l=0,n=0,f=0,u=0,d=0;if(u=g,g=g+64|0,l=u+24|0,n=u+48|0,f=u,r>>>0>15)return f=4,g=u,f|0;if(i=+v[e>>3],v[MA>>3]=i,(A[MA+4>>2]&2146435072|0)==2146435072||(o=+v[e+8>>3],v[MA>>3]=o,(A[MA+4>>2]&2146435072|0)==2146435072))return f=3,g=u,f|0;a=+pA(+i),d=a*+pA(+o),a=a*+CA(+o),o=+CA(+i),v[f>>3]=d,v[f+8>>3]=a,v[f+16>>3]=o,v[MA>>3]=d;do if((A[MA+4>>2]&2146435072|0)!=2146435072&&(v[MA>>3]=o,e=A[MA+4>>2]|0,v[MA>>3]=a,!((A[MA+4>>2]&2146435072|0)==2146435072|!0&(e&2146435072|0)==2146435072)))if(A[l>>2]=A[f>>2],A[l+4>>2]=A[f+4>>2],A[l+8>>2]=A[f+8>>2],A[l+12>>2]=A[f+12>>2],A[l+16>>2]=A[f+16>>2],A[l+20>>2]=A[f+20>>2],Li(l,r,n),n=ji(n,r)|0,f=x()|0,A[t>>2]=n,A[t+4>>2]=f,(n|0)==0&(f|0)==0)cA(27634,27225,1073,27248);else{s=0;break}else s=2;while(!1);return f=s,g=u,f|0}function hr(e,r,t){e=e|0,r=r|0,t=t|0;var o=0,a=0,i=0,s=0,l=0,n=0,f=0,u=0,d=0,m=0,h=0,c=0;if(h=t+4|0,c=I(e|0,r|0,52)|0,x()|0,c=c&15,m=I(e|0,r|0,45)|0,x()|0,o=(c|0)==0,TA(m&127)|0){if(o)return c=1,c|0;o=1}else{if(o)return c=0,c|0;(A[h>>2]|0)==0&&(A[t+8>>2]|0)==0?o=(A[t+12>>2]|0)!=0&1:o=1}for(m=t+8|0,d=t+12|0,u=1,t=A[h>>2]|0,s=A[m>>2]|0,i=A[d>>2]|0;a=t*3|0,l=s*3|0,f=i*3|0,u&1?(n=s+a|0,A[h>>2]=n,i=i+l|0,A[m>>2]=i,a=f+t|0,A[d>>2]=a,t=i-n|0,s=a-n|0,(n|0)<0?(A[m>>2]=t,A[d>>2]=s,A[h>>2]=0,l=0,a=s):(t=i,l=n),s=l-t|0,i=a-t|0,(t|0)<0?(A[h>>2]=s,A[d>>2]=i,A[m>>2]=0,l=s,a=0):(i=a,a=t),t=l-i|0,s=a-i|0,(i|0)<0?(A[h>>2]=t,A[m>>2]=s,A[d>>2]=0,i=0):(s=a,t=l),a=(s|0)<(t|0)?s:t,a=(i|0)<(a|0)?i:a,(a|0)>0&&(i=i-a|0,s=s-a|0,t=t-a|0,A[h>>2]=t,A[m>>2]=s,A[d>>2]=i)):(n=l+t|0,l=i+a|0,A[h>>2]=l,A[m>>2]=n,a=f+s|0,A[d>>2]=a,t=n-l|0,i=a-l|0,(l|0)<0?(A[m>>2]=t,A[d>>2]=i,A[h>>2]=0,l=0,a=i):t=n,s=l-t|0,i=a-t|0,(t|0)<0?(A[h>>2]=s,A[d>>2]=i,A[m>>2]=0,l=s,a=0):(i=a,a=t),t=l-i|0,s=a-i|0,(i|0)<0?(A[h>>2]=t,A[m>>2]=s,A[d>>2]=0,i=0):(s=a,t=l),a=(s|0)<(t|0)?s:t,a=(i|0)<(a|0)?i:a,(a|0)>0&&(i=i-a|0,s=s-a|0,t=t-a|0,A[h>>2]=t,A[m>>2]=s,A[d>>2]=i)),a=I(e|0,r|0,(15-u|0)*3|0)|0,x()|0,a=a&7,(a+-1|0)>>>0<6&&(n=A[22032+(a*12|0)+4>>2]|0,f=A[22032+(a*12|0)+8>>2]|0,l=(A[22032+(a*12|0)>>2]|0)+t|0,A[h>>2]=l,s=n+s|0,A[m>>2]=s,t=f+i|0,A[d>>2]=t,i=s-l|0,a=t-l|0,(l|0)<0&&(A[m>>2]=i,A[d>>2]=a,A[h>>2]=0,l=0,t=a,s=i),a=l-s|0,i=t-s|0,(s|0)<0?(A[h>>2]=a,A[d>>2]=i,A[m>>2]=0,l=a,s=0):i=t,t=l-i|0,a=s-i|0,(i|0)<0?(A[h>>2]=t,A[m>>2]=a,A[d>>2]=0,s=a,i=0):t=l,a=(s|0)<(t|0)?s:t,a=(i|0)<(a|0)?i:a,(a|0)>0&&(i=i-a|0,s=s-a|0,t=t-a|0,A[h>>2]=t,A[m>>2]=s,A[d>>2]=i)),u>>>0<c>>>0;)u=u+1|0;return o|0}function We(e,r,t){e=e|0,r=r|0,t=t|0;var o=0,a=0,i=0,s=0,l=0,n=0,f=0,u=0,d=0,m=0,h=0,c=0;if(c=g,g=g+16|0,d=c,m=I(e|0,r|0,45)|0,x()|0,m=m&127,m>>>0>121)return A[t>>2]=0,A[t+4>>2]=0,A[t+8>>2]=0,A[t+12>>2]=0,h=5,g=c,h|0;A:do if((TA(m)|0)!=0&&(l=I(e|0,r|0,52)|0,x()|0,l=l&15,(l|0)!=0)){o=1;e:for(;;){switch(h=I(e|0,r|0,(15-o|0)*3|0)|0,x()|0,h&7){case 5:break e;case 0:break;default:{f=r;break A}}if(o>>>0<l>>>0)o=o+1|0;else{f=r;break A}}for(s=1,o=r;;){switch(r=(15-s|0)*3|0,a=N(7,0,r|0)|0,a=e&~a,i=o&~(x()|0),o=I(e|0,o|0,r|0)|0,x()|0,o&7){case 1:{o=3;break}case 3:{o=2;break}case 2:{o=6;break}case 6:{o=4;break}case 4:{o=5;break}case 5:{o=1;break}default:o=o&7}if(e=N(o|0,0,r|0)|0,e=e|a,o=x()|0|i,s>>>0<l>>>0)s=s+1|0;else{f=o;break A}}}else f=r;while(!1);if(h=7696+(m*28|0)|0,A[t>>2]=A[h>>2],A[t+4>>2]=A[h+4>>2],A[t+8>>2]=A[h+8>>2],A[t+12>>2]=A[h+12>>2],!(hr(e,f,t)|0))return h=0,g=c,h|0;if(h=t+4|0,A[d>>2]=A[h>>2],A[d+4>>2]=A[h+4>>2],A[d+8>>2]=A[h+8>>2],n=I(e|0,f|0,52)|0,x()|0,u=n&15,n&1?(i=A[h>>2]|0,l=t+8|0,a=A[l>>2]|0,n=t+12|0,r=A[n>>2]|0,o=(a*3|0)+i|0,i=r+(i*3|0)|0,A[h>>2]=i,A[l>>2]=o,a=(r*3|0)+a|0,A[n>>2]=a,r=o-i|0,s=a-i|0,(i|0)<0&&(A[l>>2]=r,A[n>>2]=s,A[h>>2]=0,o=r,i=0,a=s),s=i-o|0,r=a-o|0,(o|0)<0?(A[h>>2]=s,A[n>>2]=r,A[l>>2]=0,o=0):(r=a,s=i),i=s-r|0,a=o-r|0,(r|0)<0?(A[h>>2]=i,A[l>>2]=a,A[n>>2]=0,r=0):(a=o,i=s),o=(a|0)<(i|0)?a:i,o=(r|0)<(o|0)?r:o,(o|0)>0&&(A[h>>2]=i-o,A[l>>2]=a-o,A[n>>2]=r-o),a=u+1|0):a=u,!(TA(m)|0))o=0;else{A:do if(!u)o=0;else for(r=1;;){if(o=I(e|0,f|0,(15-r|0)*3|0)|0,x()|0,o=o&7,o|0)break A;if(r>>>0<u>>>0)r=r+1|0;else{o=0;break}}while(!1);o=(o|0)==4&1}if(!($e(t,a,o,0)|0))(a|0)!=(u|0)&&(A[h>>2]=A[d>>2],A[h+4>>2]=A[d+4>>2],A[h+8>>2]=A[d+8>>2]);else{if(TA(m)|0)do;while(($e(t,a,0,0)|0)!=0);(a|0)!=(u|0)&&(l=t+12|0,e=A[l>>2]|0,o=(A[h>>2]|0)-e|0,s=t+8|0,e=(A[s>>2]|0)-e|0,r=ge(+((o<<1)+e|0)*.14285714285714285)|0,A[h>>2]=r,o=ge(+((e*3|0)-o|0)*.14285714285714285)|0,A[s>>2]=o,A[l>>2]=0,e=o-r|0,a=0-r|0,(r|0)<0?(A[s>>2]=e,A[l>>2]=a,A[h>>2]=0,o=e,r=0):a=0,i=r-o|0,e=a-o|0,(o|0)<0?(A[h>>2]=i,A[l>>2]=e,A[s>>2]=0,r=i,o=0):e=a,i=r-e|0,a=o-e|0,(e|0)<0?(A[h>>2]=i,A[s>>2]=a,A[l>>2]=0,r=i,e=0):a=o,o=(a|0)<(r|0)?a:r,o=(e|0)<(o|0)?e:o,(o|0)>0&&(A[h>>2]=r-o,A[s>>2]=a-o,A[l>>2]=e-o))}return h=0,g=c,h|0}function Ye(e,r,t){e=e|0,r=r|0,t=t|0;var o=0,a=0,i=0,s=0,l=0,n=0;return s=g,g=g+48|0,o=s+24|0,a=s,i=We(e,r,o)|0,i?(g=s,i|0):(i=I(e|0,r|0,52)|0,x()|0,Ti(o,i&15,a),n=+i0(+ +v[a+16>>3]),l=+Ae(+ +v[a+8>>3],+ +v[a>>3]),v[t>>3]=n,v[t+8>>3]=l,i=0,g=s,i|0)}function Ge(e,r,t){e=e|0,r=r|0,t=t|0;var o=0,a=0,i=0,s=0,l=0;if(s=g,g=g+16|0,i=s,o=We(e,r,i)|0,o|0)return i=o,g=s,i|0;o=I(e|0,r|0,45)|0,x()|0,o=(TA(o&127)|0)==0,a=I(e|0,r|0,52)|0,x()|0,a=a&15;A:do if(!o){if(a|0)for(o=1;;){if(l=N(7,0,(15-o|0)*3|0)|0,!((l&e|0)==0&((x()|0)&r|0)==0))break A;if(o>>>0<a>>>0)o=o+1|0;else break}return sr(i,a,0,5,t),l=0,g=s,l|0}while(!1);return lr(i,a,0,6,t),l=0,g=s,l|0}function Vi(e,r,t){e=e|0,r=r|0,t=t|0;var o=0,a=0,i=0;if(a=I(e|0,r|0,45)|0,x()|0,!(TA(a&127)|0))return a=2,A[t>>2]=a,0;if(a=I(e|0,r|0,52)|0,x()|0,a=a&15,!a)return a=5,A[t>>2]=a,0;for(o=1;;){if(i=N(7,0,(15-o|0)*3|0)|0,!((i&e|0)==0&((x()|0)&r|0)==0)){o=2,e=6;break}if(o>>>0<a>>>0)o=o+1|0;else{o=5,e=6;break}}return(e|0)==6&&(A[t>>2]=o),0}function ea(e,r,t){e=e|0,r=r|0,t=t|0;var o=0,a=0,i=0,s=0,l=0,n=0,f=0,u=0,d=0;d=g,g=g+128|0,f=d+112|0,i=d+96|0,u=d,a=I(e|0,r|0,52)|0,x()|0,l=a&15,A[f>>2]=l,s=I(e|0,r|0,45)|0,x()|0,s=s&127;A:do if(TA(s)|0){if(l|0)for(o=1;;){if(n=N(7,0,(15-o|0)*3|0)|0,!((n&e|0)==0&((x()|0)&r|0)==0)){a=0;break A}if(o>>>0<l>>>0)o=o+1|0;else break}if(a&1)a=1;else return n=N(l+1|0,0,52)|0,u=x()|0|r&-15728641,f=N(7,0,(14-l|0)*3|0)|0,u=ea((n|e)&~f,u&~(x()|0),t)|0,g=d,u|0}else a=0;while(!1);if(o=We(e,r,i)|0,!o){a?(Zt(i,f,u),n=5):(Kt(i,f,u),n=6);A:do if(TA(s)|0)if(!l)e=5;else for(o=1;;){if(s=N(7,0,(15-o|0)*3|0)|0,!((s&e|0)==0&((x()|0)&r|0)==0)){e=2;break A}if(o>>>0<l>>>0)o=o+1|0;else{e=5;break}}else e=2;while(!1);_e(t|0,-1,e<<2|0)|0;A:do if(a)for(i=0;;){if(s=u+(i<<4)|0,Qi(s,A[f>>2]|0)|0,s=A[s>>2]|0,l=A[t>>2]|0,(l|0)==-1|(l|0)==(s|0))o=t;else{a=0;do{if(a=a+1|0,a>>>0>=e>>>0){o=1;break A}o=t+(a<<2)|0,l=A[o>>2]|0}while(!((l|0)==-1|(l|0)==(s|0)))}if(A[o>>2]=s,i=i+1|0,i>>>0>=n>>>0){o=0;break}}else for(i=0;;){if(s=u+(i<<4)|0,$e(s,A[f>>2]|0,0,1)|0,s=A[s>>2]|0,l=A[t>>2]|0,(l|0)==-1|(l|0)==(s|0))o=t;else{a=0;do{if(a=a+1|0,a>>>0>=e>>>0){o=1;break A}o=t+(a<<2)|0,l=A[o>>2]|0}while(!((l|0)==-1|(l|0)==(s|0)))}if(A[o>>2]=s,i=i+1|0,i>>>0>=n>>>0){o=0;break}}while(!1)}return u=o,g=d,u|0}function qi(){return 12}function cr(e,r){e=e|0,r=r|0;var t=0,o=0,a=0,i=0,s=0,l=0,n=0;if(e>>>0>15)return l=4,l|0;if(N(e|0,0,52)|0,l=x()|0|134225919,!e){t=0,o=0;do TA(o)|0&&(N(o|0,0,45)|0,s=l|(x()|0),e=r+(t<<3)|0,A[e>>2]=-1,A[e+4>>2]=s,t=t+1|0),o=o+1|0;while((o|0)!=122);return t=0,t|0}t=0,s=0;do{if(TA(s)|0){for(N(s|0,0,45)|0,o=1,a=-1,i=l|(x()|0);n=N(7,0,(15-o|0)*3|0)|0,a=a&~n,i=i&~(x()|0),(o|0)!=(e|0);)o=o+1|0;n=r+(t<<3)|0,A[n>>2]=a,A[n+4>>2]=i,t=t+1|0}s=s+1|0}while((s|0)!=122);return t=0,t|0}function $i(e,r,t,o){e=e|0,r=r|0,t=t|0,o=o|0;var a=0,i=0,s=0,l=0,n=0,f=0,u=0,d=0,m=0,h=0,c=0,k=0,y=0,D=0,w=0;if(w=g,g=g+16|0,y=w,D=I(e|0,r|0,52)|0,x()|0,D=D&15,t>>>0>15)return D=4,g=w,D|0;if((D|0)<(t|0))return D=12,g=w,D|0;if((D|0)!=(t|0))if(i=N(t|0,0,52)|0,i=i|e,l=x()|0|r&-15728641,(D|0)>(t|0)){n=t;do k=N(7,0,(14-n|0)*3|0)|0,n=n+1|0,i=k|i,l=x()|0|l;while((n|0)<(D|0));k=i}else k=i;else k=e,l=r;c=I(k|0,l|0,45)|0,x()|0;A:do if(TA(c&127)|0){if(n=I(k|0,l|0,52)|0,x()|0,n=n&15,n|0)for(i=1;;){if(c=N(7,0,(15-i|0)*3|0)|0,!((c&k|0)==0&((x()|0)&l|0)==0)){f=33;break A}if(i>>>0<n>>>0)i=i+1|0;else break}if(c=o,A[c>>2]=0,A[c+4>>2]=0,(D|0)>(t|0)){for(c=r&-15728641,h=D;;){if(m=h,h=h+-1|0,h>>>0>15|(D|0)<(h|0)){f=19;break}if((D|0)!=(h|0))if(i=N(h|0,0,52)|0,i=i|e,n=x()|0|c,(D|0)<(m|0))d=i;else{f=h;do d=N(7,0,(14-f|0)*3|0)|0,f=f+1|0,i=d|i,n=x()|0|n;while((f|0)<(D|0));d=i}else d=e,n=r;if(u=I(d|0,n|0,45)|0,x()|0,!(TA(u&127)|0))i=0;else{u=I(d|0,n|0,52)|0,x()|0,u=u&15;e:do if(!u)i=0;else for(f=1;;){if(i=I(d|0,n|0,(15-f|0)*3|0)|0,x()|0,i=i&7,i|0)break e;if(f>>>0<u>>>0)f=f+1|0;else{i=0;break}}while(!1);i=(i|0)==0&1}if(n=I(e|0,r|0,(15-m|0)*3|0)|0,x()|0,n=n&7,(n|0)==7){a=5,f=42;break}if(i=(i|0)!=0,(n|0)==1&i){a=5,f=42;break}if(d=n+(((n|0)!=0&i)<<31>>31)|0,d|0&&(f=D-m|0,f=Me(7,0,f,((f|0)<0)<<31>>31)|0,u=x()|0,i?(i=FA(f|0,u|0,5,0)|0,i=V(i|0,x()|0,-5,-1)|0,i=Ee(i|0,x()|0,6,0)|0,i=V(i|0,x()|0,1,0)|0,n=x()|0):(i=f,n=u),m=d+-1|0,m=FA(f|0,u|0,m|0,((m|0)<0)<<31>>31|0)|0,m=V(i|0,n|0,m|0,x()|0)|0,d=x()|0,u=o,u=V(m|0,d|0,A[u>>2]|0,A[u+4>>2]|0)|0,d=x()|0,m=o,A[m>>2]=u,A[m+4>>2]=d),(h|0)<=(t|0)){f=37;break}}if((f|0)==19)cA(27634,27225,1407,27259);else if((f|0)==37){s=o,a=A[s+4>>2]|0,s=A[s>>2]|0;break}else if((f|0)==42)return g=w,a|0}else a=0,s=0}else f=33;while(!1);A:do if((f|0)==33)if(c=o,A[c>>2]=0,A[c+4>>2]=0,(D|0)>(t|0)){for(i=D;;){if(a=I(e|0,r|0,(15-i|0)*3|0)|0,x()|0,a=a&7,(a|0)==7){a=5;break}if(s=D-i|0,s=Me(7,0,s,((s|0)<0)<<31>>31)|0,a=FA(s|0,x()|0,a|0,0)|0,s=x()|0,c=o,s=V(A[c>>2]|0,A[c+4>>2]|0,a|0,s|0)|0,a=x()|0,c=o,A[c>>2]=s,A[c+4>>2]=a,i=i+-1|0,(i|0)<=(t|0))break A}return g=w,a|0}else a=0,s=0;while(!1);return n0(k,l,D,y)|0&&cA(27634,27225,1367,27274),D=y,y=A[D+4>>2]|0,((a|0)>-1|(a|0)==-1&s>>>0>4294967295)&((y|0)>(a|0)|((y|0)==(a|0)?(A[D>>2]|0)>>>0>s>>>0:0))?(D=0,g=w,D|0):(cA(27634,27225,1447,27259),0)}function Wi(e,r,t,o,a,i){e=e|0,r=r|0,t=t|0,o=o|0,a=a|0,i=i|0;var s=0,l=0,n=0,f=0,u=0,d=0,m=0,h=0,c=0,k=0;if(d=g,g=g+16|0,s=d,a>>>0>15)return i=4,g=d,i|0;if(l=I(t|0,o|0,52)|0,x()|0,l=l&15,(l|0)>(a|0))return i=12,g=d,i|0;if(n0(t,o,a,s)|0&&cA(27634,27225,1367,27274),u=s,f=A[u+4>>2]|0,!(((r|0)>-1|(r|0)==-1&e>>>0>4294967295)&((f|0)>(r|0)|((f|0)==(r|0)?(A[u>>2]|0)>>>0>e>>>0:0))))return i=2,g=d,i|0;u=a-l|0,a=N(a|0,0,52)|0,n=x()|0|o&-15728641,f=i,A[f>>2]=a|t,A[f+4>>2]=n,f=I(t|0,o|0,45)|0,x()|0;A:do if(TA(f&127)|0){if(l|0)for(s=1;;){if(f=N(7,0,(15-s|0)*3|0)|0,!((f&t|0)==0&((x()|0)&o|0)==0))break A;if(s>>>0<l>>>0)s=s+1|0;else break}if((u|0)<1)return i=0,g=d,i|0;for(f=l^15,o=-1,n=1,s=1;;){l=u-n|0,l=Me(7,0,l,((l|0)<0)<<31>>31)|0,t=x()|0;do if(s)if(s=FA(l|0,t|0,5,0)|0,s=V(s|0,x()|0,-5,-1)|0,s=Ee(s|0,x()|0,6,0)|0,a=x()|0,(r|0)>(a|0)|(r|0)==(a|0)&e>>>0>s>>>0){r=V(e|0,r|0,-1,-1)|0,r=jA(r|0,x()|0,s|0,a|0)|0,s=x()|0,m=i,c=A[m>>2]|0,m=A[m+4>>2]|0,k=(f+o|0)*3|0,h=N(7,0,k|0)|0,m=m&~(x()|0),o=Ee(r|0,s|0,l|0,t|0)|0,e=x()|0,a=V(o|0,e|0,2,0)|0,k=N(a|0,x()|0,k|0)|0,m=x()|0|m,a=i,A[a>>2]=k|c&~h,A[a+4>>2]=m,e=FA(o|0,e|0,l|0,t|0)|0,e=jA(r|0,s|0,e|0,x()|0)|0,s=0,r=x()|0;break}else{k=i,h=A[k>>2]|0,k=A[k+4>>2]|0,c=N(7,0,(f+o|0)*3|0)|0,k=k&~(x()|0),s=i,A[s>>2]=h&~c,A[s+4>>2]=k,s=1;break}else h=i,a=A[h>>2]|0,h=A[h+4>>2]|0,o=(f+o|0)*3|0,m=N(7,0,o|0)|0,h=h&~(x()|0),k=Ee(e|0,r|0,l|0,t|0)|0,s=x()|0,o=N(k|0,s|0,o|0)|0,h=x()|0|h,c=i,A[c>>2]=o|a&~m,A[c+4>>2]=h,s=FA(k|0,s|0,l|0,t|0)|0,e=jA(e|0,r|0,s|0,x()|0)|0,s=0,r=x()|0;while(!1);if((u|0)>(n|0))o=~n,n=n+1|0;else{r=0;break}}return g=d,r|0}while(!1);if((u|0)<1)return k=0,g=d,k|0;for(a=l^15,s=1;;)if(c=u-s|0,c=Me(7,0,c,((c|0)<0)<<31>>31)|0,k=x()|0,n=i,t=A[n>>2]|0,n=A[n+4>>2]|0,l=(a-s|0)*3|0,o=N(7,0,l|0)|0,n=n&~(x()|0),m=Ee(e|0,r|0,c|0,k|0)|0,h=x()|0,l=N(m|0,h|0,l|0)|0,n=x()|0|n,f=i,A[f>>2]=l|t&~o,A[f+4>>2]=n,k=FA(m|0,h|0,c|0,k|0)|0,e=jA(e|0,r|0,k|0,x()|0)|0,r=x()|0,(u|0)<=(s|0)){r=0;break}else s=s+1|0;return g=d,r|0}function gr(e,r,t,o){e=e|0,r=r|0,t=t|0,o=o|0;var a=0,i=0,s=0;a=I(r|0,t|0,52)|0,x()|0,a=a&15,(r|0)==0&(t|0)==0|((o|0)>15|(a|0)>(o|0))?(i=-1,r=-1,t=0,a=0):(r=Xt(r,t,a+1|0,o)|0,s=(x()|0)&-15728641,t=N(o|0,0,52)|0,t=r|t,s=s|(x()|0),r=(BA(t,s)|0)==0,i=a,r=r?-1:o,a=s),s=e,A[s>>2]=t,A[s+4>>2]=a,A[e+8>>2]=i,A[e+12>>2]=r}function ra(e,r,t,o){e=e|0,r=r|0,t=t|0,o=o|0;var a=0,i=0;if(a=I(e|0,r|0,52)|0,x()|0,a=a&15,i=o+8|0,A[i>>2]=a,(e|0)==0&(r|0)==0|((t|0)>15|(a|0)>(t|0))){t=o,A[t>>2]=0,A[t+4>>2]=0,A[i>>2]=-1,A[o+12>>2]=-1;return}if(e=Xt(e,r,a+1|0,t)|0,i=(x()|0)&-15728641,a=N(t|0,0,52)|0,a=e|a,i=i|(x()|0),e=o,A[e>>2]=a,A[e+4>>2]=i,e=o+12|0,BA(a,i)|0){A[e>>2]=t;return}else{A[e>>2]=-1;return}}function xr(e){e=e|0;var r=0,t=0,o=0,a=0,i=0,s=0,l=0,n=0,f=0;if(t=e,r=A[t>>2]|0,t=A[t+4>>2]|0,!((r|0)==0&(t|0)==0)&&(o=I(r|0,t|0,52)|0,x()|0,o=o&15,l=N(1,0,(o^15)*3|0)|0,r=V(l|0,x()|0,r|0,t|0)|0,t=x()|0,l=e,A[l>>2]=r,A[l+4>>2]=t,l=e+8|0,s=A[l>>2]|0,!((o|0)<(s|0)))){for(n=e+12|0,i=o;;){if((i|0)==(s|0)){o=5;break}if(f=(i|0)==(A[n>>2]|0),a=(15-i|0)*3|0,o=I(r|0,t|0,a|0)|0,x()|0,o=o&7,f&((o|0)==1&!0)){o=7;break}if(!((o|0)==7&!0)){o=10;break}if(f=N(1,0,a|0)|0,r=V(r|0,t|0,f|0,x()|0)|0,t=x()|0,f=e,A[f>>2]=r,A[f+4>>2]=t,(i|0)>(s|0))i=i+-1|0;else{o=10;break}}if((o|0)==5){f=e,A[f>>2]=0,A[f+4>>2]=0,A[l>>2]=-1,A[n>>2]=-1;return}else if((o|0)==7){s=N(1,0,a|0)|0,s=V(r|0,t|0,s|0,x()|0)|0,l=x()|0,f=e,A[f>>2]=s,A[f+4>>2]=l,A[n>>2]=i+-1;return}else if((o|0)==10)return}}function f0(e){e=+e;var r=0;return r=e<0?e+6.283185307179586:e,+(e>=6.283185307179586?r+-6.283185307179586:r)}function se(e,r){switch(e=+e,r=r|0,r|0){case 1:{e=e<0?e+6.283185307179586:e;break}case 2:{e=e>0?e+-6.283185307179586:e;break}default:}return+e}function Yi(e,r){e=e|0,r=r|0;var t=0,o=0,a=0,i=0;return a=+v[r>>3],o=+v[e>>3],i=+CA(+((a-o)*.5)),t=+CA(+((+v[r+8>>3]-+v[e+8>>3])*.5)),t=i*i+t*(+pA(+a)*+pA(+o)*t),+(+Ae(+ +RA(+t),+ +RA(+(1-t)))*2)}function u0(e,r){e=e|0,r=r|0;var t=0,o=0,a=0,i=0;return a=+v[r>>3],o=+v[e>>3],i=+CA(+((a-o)*.5)),t=+CA(+((+v[r+8>>3]-+v[e+8>>3])*.5)),t=i*i+t*(+pA(+a)*+pA(+o)*t),+(+Ae(+ +RA(+t),+ +RA(+(1-t)))*2*6371.007180918475)}function Zi(e,r){e=e|0,r=r|0;var t=0,o=0,a=0,i=0;return a=+v[r>>3],o=+v[e>>3],i=+CA(+((a-o)*.5)),t=+CA(+((+v[r+8>>3]-+v[e+8>>3])*.5)),t=i*i+t*(+pA(+a)*+pA(+o)*t),+(+Ae(+ +RA(+t),+ +RA(+(1-t)))*2*6371.007180918475*1e3)}function ta(e,r){return e=e|0,r=r|0,e>>>0>15?(r=4,r|0):(v[r>>3]=+v[20624+(e<<3)>>3],r=0,r|0)}function Ki(e,r){return e=e|0,r=r|0,e>>>0>15?(r=4,r|0):(v[r>>3]=+v[20752+(e<<3)>>3],r=0,r|0)}function Ji(e,r){return e=e|0,r=r|0,e>>>0>15?(r=4,r|0):(v[r>>3]=+v[20880+(e<<3)>>3],r=0,r|0)}function Xi(e,r){return e=e|0,r=r|0,e>>>0>15?(r=4,r|0):(v[r>>3]=+v[21008+(e<<3)>>3],r=0,r|0)}function C0(e,r){e=e|0,r=r|0;var t=0;return e>>>0>15?(r=4,r|0):(t=Me(7,0,e,((e|0)<0)<<31>>31)|0,t=FA(t|0,x()|0,120,0)|0,e=x()|0,A[r>>2]=t|2,A[r+4>>2]=e,r=0,r|0)}function As(e,r,t){e=e|0,r=r|0,t=t|0;var o=0,a=0,i=0,s=0,l=0,n=0,f=0,u=0;if(l=g,g=g+176|0,s=l,e=s0(e,r,s)|0,e|0)return s=e,g=l,s|0;if(v[t>>3]=0,e=A[s>>2]|0,(e|0)<=1)return s=0,g=l,s|0;r=e+-1|0,e=0,o=+v[s+8>>3],a=+v[s+16>>3],i=0;do e=e+1|0,f=o,o=+v[s+8+(e<<4)>>3],u=+CA(+((o-f)*.5)),n=a,a=+v[s+8+(e<<4)+8>>3],n=+CA(+((a-n)*.5)),n=u*u+n*(+pA(+o)*+pA(+f)*n),i=i+ +Ae(+ +RA(+n),+ +RA(+(1-n)))*2;while((e|0)<(r|0));return v[t>>3]=i,s=0,g=l,s|0}function es(e,r,t){e=e|0,r=r|0,t=t|0;var o=0,a=0,i=0,s=0,l=0,n=0,f=0,u=0;if(l=g,g=g+176|0,s=l,e=s0(e,r,s)|0,e|0)return s=e,i=+v[t>>3],i=i*6371.007180918475,v[t>>3]=i,g=l,s|0;if(v[t>>3]=0,e=A[s>>2]|0,(e|0)<=1)return s=0,i=0,i=i*6371.007180918475,v[t>>3]=i,g=l,s|0;r=e+-1|0,e=0,o=+v[s+8>>3],a=+v[s+16>>3],i=0;do e=e+1|0,f=o,o=+v[s+8+(e<<4)>>3],u=+CA(+((o-f)*.5)),n=a,a=+v[s+8+(e<<4)+8>>3],n=+CA(+((a-n)*.5)),n=u*u+n*(+pA(+f)*+pA(+o)*n),i=i+ +Ae(+ +RA(+n),+ +RA(+(1-n)))*2;while((e|0)!=(r|0));return v[t>>3]=i,s=0,u=i,u=u*6371.007180918475,v[t>>3]=u,g=l,s|0}function rs(e,r,t){e=e|0,r=r|0,t=t|0;var o=0,a=0,i=0,s=0,l=0,n=0,f=0,u=0;if(l=g,g=g+176|0,s=l,e=s0(e,r,s)|0,e|0)return s=e,i=+v[t>>3],i=i*6371.007180918475,i=i*1e3,v[t>>3]=i,g=l,s|0;if(v[t>>3]=0,e=A[s>>2]|0,(e|0)<=1)return s=0,i=0,i=i*6371.007180918475,i=i*1e3,v[t>>3]=i,g=l,s|0;r=e+-1|0,e=0,o=+v[s+8>>3],a=+v[s+16>>3],i=0;do e=e+1|0,f=o,o=+v[s+8+(e<<4)>>3],u=+CA(+((o-f)*.5)),n=a,a=+v[s+8+(e<<4)+8>>3],n=+CA(+((a-n)*.5)),n=u*u+n*(+pA(+f)*+pA(+o)*n),i=i+ +Ae(+ +RA(+n),+ +RA(+(1-n)))*2;while((e|0)!=(r|0));return v[t>>3]=i,s=0,u=i,u=u*6371.007180918475,u=u*1e3,v[t>>3]=u,g=l,s|0}function ts(e){e=e|0;var r=0,t=0,o=0,a=0,i=0,s=0,l=0;if(e)for(i=e+4|0,s=e+8|0,o=1,a=e;;){if(r=A[a>>2]|0,r|0)do{if(t=A[r>>2]|0,t|0)do l=t,t=A[t+16>>2]|0,$(l);while((t|0)!=0);l=r,r=A[r+8>>2]|0,$(l)}while((r|0)!=0);if(r=a,a=A[a+8>>2]|0,o?(A[e>>2]=0,A[i>>2]=0,A[s>>2]=0):$(r),a)o=0;else break}}function as(e,r){e=e|0,r=r|0;var t=0,o=0,a=0,i=0,s=0,l=0,n=0,f=0,u=0,d=0,m=0,h=0,c=0,k=0,y=0,D=0;if(A[r>>2]=0,y=r+4|0,A[y>>2]=0,D=r+8|0,A[D>>2]=0,k=A[e>>2]|0,(k|0)<=0)return r=0,r|0;c=e+4|0,e=r,h=0;A:for(;;){if(h){if(t=ee(1,12)|0,!t){t=5;break}A[e+8>>2]=t,e=t}if(n=A[c>>2]|0,f=ee(1,12)|0,!f){e=13,t=37;break}if(m=e+4|0,o=A[m>>2]|0,A[((o|0)==0?e:o+8|0)>>2]=f,A[m>>2]=f,o=A[n+(h<<4)>>2]|0,(o|0)<3){e=1,t=37;break}a=n+(h<<4)+4|0,i=f+4|0,t=0,s=0;do{if(l=s,s=QA(24)|0,!s){e=13,t=37;break A}Br(s|0,(A[a>>2]|0)+(t<<4)|0,16)|0,A[s+16>>2]=0,l?A[l+16>>2]=s:A[f>>2]=s,A[i>>2]=s,t=t+1|0}while((t|0)<(o|0));if(d=A[n+(h<<4)+8>>2]|0,(d|0)>0){u=n+(h<<4)+12|0,n=0;do{if(o=A[u>>2]|0,t=f,f=ee(1,12)|0,!f){e=13,t=37;break A}if(A[t+8>>2]=f,A[m>>2]=f,l=A[o+(n<<3)>>2]|0,(l|0)<3){e=1,t=37;break A}o=o+(n<<3)+4|0,a=f+4|0,t=0,i=0;do{if(s=i,i=QA(24)|0,!i){e=13,t=37;break A}Br(i|0,(A[o>>2]|0)+(t<<4)|0,16)|0,A[i+16>>2]=0,s?A[s+16>>2]=i:A[f>>2]=i,A[a>>2]=i,t=t+1|0}while((t|0)<(l|0));n=n+1|0}while((n|0)<(d|0))}if(h=h+1|0,(h|0)>=(k|0)){e=0,t=50;break}}if((t|0)==5){if(!r)return r=13,r|0;for(o=1,a=r;;){if(e=A[a>>2]|0,e|0)do{if(t=A[e>>2]|0,t|0)do k=t,t=A[t+16>>2]|0,$(k);while((t|0)!=0);k=e,e=A[e+8>>2]|0,$(k)}while((e|0)!=0);if(e=a,a=A[a+8>>2]|0,o?(A[r>>2]=0,A[y>>2]=0,A[D>>2]=0):$(e),a)o=0;else{e=13;break}}return e|0}else if((t|0)==37){if(!r)return r=e,r|0;for(a=1,i=r;;){if(t=A[i>>2]|0,t|0)do{if(o=A[t>>2]|0,o|0)do k=o,o=A[o+16>>2]|0,$(k);while((o|0)!=0);k=t,t=A[t+8>>2]|0,$(k)}while((t|0)!=0);if(t=i,i=A[i+8>>2]|0,a?(A[r>>2]=0,A[y>>2]=0,A[D>>2]=0):$(t),i)a=0;else break}return e|0}else if((t|0)==50)return e|0;return 0}function d0(e,r,t,o,a){e=e|0,r=r|0,t=t|0,o=o|0,a=a|0;var i=0,s=0,l=0,n=0,f=0,u=0,d=0,m=0,h=0,c=0,k=0,y=0,D=0,w=0;if(D=g,g=g+16|0,y=D,u=I(e|0,r|0,52)|0,x()|0,u=u&15,h=I(t|0,o|0,52)|0,x()|0,(u|0)!=(h&15|0))return y=12,g=D,y|0;if(n=I(e|0,r|0,45)|0,x()|0,n=n&127,f=I(t|0,o|0,45)|0,x()|0,f=f&127,n>>>0>121|f>>>0>121)return y=5,g=D,y|0;if(h=(n|0)!=(f|0),h){if(s=ar(n,f)|0,(s|0)==7)return y=1,g=D,y|0;l=ar(f,n)|0,(l|0)==7?cA(27291,27315,164,27325):(k=s,i=l)}else k=0,i=0;d=TA(n)|0,m=TA(f)|0,A[y>>2]=0,A[y+4>>2]=0,A[y+8>>2]=0,A[y+12>>2]=0;do if(k){f=A[4272+(n*28|0)+(k<<2)>>2]|0,s=(f|0)>0;A:do if(m)if(s)for(n=0,l=t,s=o;;){switch(l=Ni(l,s)|0,s=x()|0,i|0){case 5:case 1:{i=3;break}case 3:{i=2;break}case 2:{i=6;break}case 6:{i=4;break}case 4:{i=5;break}default:}if(n=n+1|0,(n|0)==(f|0)){f=i,n=l,l=s;break A}}else f=i,n=t,l=o;else if(s)for(n=0,l=t,s=o;;){switch(l=pr(l,s)|0,s=x()|0,i|0){case 1:{i=3;break}case 3:{i=2;break}case 2:{i=6;break}case 6:{i=4;break}case 4:{i=5;break}case 5:{i=1;break}default:}if(n=n+1|0,(n|0)==(f|0)){f=i,n=l,l=s;break A}}else f=i,n=t,l=o;while(!1);if(hr(n,l,y)|0,h||cA(27340,27315,194,27325),s=(d|0)!=0,i=(m|0)!=0,s&i&&cA(27367,27315,195,27325),s){if(i=oe(e,r)|0,(i|0)==7){i=5;break}if(F[21968+(i*7|0)+k>>0]|0){i=1;break}m=A[21136+(i*28|0)+(k<<2)>>2]|0,h=m}else if(i){if(i=oe(n,l)|0,(i|0)==7){i=5;break}if(F[21968+(i*7|0)+f>>0]|0){i=1;break}h=0,m=A[21136+(f*28|0)+(i<<2)>>2]|0}else h=0,m=0;if((h|m|0)>=0){if((m|0)>0){t=y+4|0,o=y+8|0,d=y+12|0,f=0,l=A[t>>2]|0,s=A[o>>2]|0,i=A[d>>2]|0;do c=s+l|0,r=(c|0)<0,w=r?c:0,s=i+s-w|0,e=(s|0)<0,n=e?s:0,l=i+l-w-n|0,w=(l|0)<0,i=w?0:l,l=w?l:0,s=(e?0:s)-l|0,l=(r?0:c)-n-l|0,n=(s|0)<(l|0)?s:l,n=(i|0)<(n|0)?i:n,(n|0)>0&&(l=l-n|0,s=s-n|0,i=i-n|0),f=f+1|0;while((f|0)!=(m|0));A[t>>2]=l,A[o>>2]=s,A[d>>2]=i}if((k+-1|0)>>>0<6?(i=A[22032+(k*12|0)>>2]|0,l=A[22032+(k*12|0)+4>>2]|0,w=A[22032+(k*12|0)+8>>2]|0,s=(l|0)<(i|0)?l:i,s=(w|0)<(s|0)?w:s,s=(s|0)>0?s:0,i=i-s|0,l=l-s|0,s=w-s|0):(i=0,l=0,s=0),u)for(;;)if(n=i*3|0,f=l*3|0,t=s*3|0,fe(u)|0?(r=n+l|0,e=(r|0)<0,w=f+s-(e?r:0)|0,c=(w|0)<0,l=i+t-(e?r:0)-(c?w:0)|0,s=(l|0)<0,k=s?0:l,n=(c?0:w)-(s?l:0)|0,l=(e?0:r)-(c?w:0)-(s?l:0)|0,s=(n|0)<(l|0)?n:l,s=(k|0)<(s|0)?k:s,w=(s|0)>0,i=w?s:0,n=n-(w?s:0)|0,s=k-(w?s:0)|0):(c=n+s|0,r=(c|0)<0,w=f+i-(r?c:0)|0,i=(w|0)<0,l=t+l-(r?c:0)-(i?w:0)|0,s=(l|0)<0,k=s?0:l,n=(i?0:w)-(s?l:0)|0,l=(r?0:c)-(i?w:0)-(s?l:0)|0,s=(n|0)<(l|0)?n:l,s=(k|0)<(s|0)?k:s,w=(s|0)>0,i=w?s:0,n=n-(w?s:0)|0,s=k-(w?s:0)|0),i=l-i|0,(u|0)>1)u=u+-1|0,l=n;else{l=n;break}if((h|0)>0){n=0;do r=i+l|0,e=(r|0)<0,w=l+s-(e?r:0)|0,c=(w|0)<0,k=i+s-(e?r:0)-(c?w:0)|0,i=(k|0)<0,s=i?0:k,l=(c?0:w)-(i?k:0)|0,k=(e?0:r)-(c?w:0)-(i?k:0)|0,i=(l|0)<(k|0)?l:k,i=(s|0)<(i|0)?s:i,w=(i|0)>0,s=s-(w?i:0)|0,l=l-(w?i:0)|0,i=k-(w?i:0)|0,n=n+1|0;while((n|0)!=(h|0))}t=y+4|0,u=y+8|0,k=A[u>>2]|0,o=y+12|0,w=A[o>>2]|0,n=(A[t>>2]|0)+i|0,A[t>>2]=n,l=k+l|0,A[u>>2]=l,i=w+s|0,A[o>>2]=i,s=l-n|0,(n|0)<0?(i=i-n|0,A[u>>2]=s,A[o>>2]=i,A[t>>2]=0,l=0):(s=l,l=n),(s|0)<0&&(l=l-s|0,A[t>>2]=l,i=i-s|0,A[o>>2]=i,A[u>>2]=0,s=0),f=l-i|0,n=s-i|0,(i|0)<0?(A[t>>2]=f,A[u>>2]=n,A[o>>2]=0,l=f,i=0):n=s,s=(n|0)<(l|0)?n:l,s=(i|0)<(s|0)?i:s,(s|0)>0&&(A[t>>2]=l-s,A[u>>2]=n-s,A[o>>2]=i-s),c=77}else i=5}else if(hr(t,o,y)|0,(d|0)!=0&(m|0)!=0)if((f|0)!=(n|0)&&cA(27398,27315,264,27325),s=oe(e,r)|0,i=oe(t,o)|0,(s|0)==7|(i|0)==7)i=5;else if(F[21968+(s*7|0)+i>>0]|0)i=1;else if(t=A[21136+(s*28|0)+(i<<2)>>2]|0,(t|0)>0){u=y+4|0,o=y+8|0,d=y+12|0,f=0,l=A[u>>2]|0,s=A[o>>2]|0,i=A[d>>2]|0;do k=s+l|0,c=(k|0)<0,e=c?k:0,s=i+s-e|0,r=(s|0)<0,n=r?s:0,l=i+l-e-n|0,e=(l|0)<0,i=e?0:l,l=e?l:0,s=(r?0:s)-l|0,l=(c?0:k)-n-l|0,n=(s|0)<(l|0)?s:l,n=(i|0)<(n|0)?i:n,(n|0)>0&&(l=l-n|0,s=s-n|0,i=i-n|0),f=f+1|0;while((f|0)!=(t|0));A[u>>2]=l,A[o>>2]=s,A[d>>2]=i,c=77}else c=77;else c=77;while(!1);return(c|0)==77&&(i=y+4|0,A[a>>2]=A[i>>2],A[a+4>>2]=A[i+4>>2],A[a+8>>2]=A[i+8>>2],i=0),w=i,g=D,w|0}function aa(e,r,t,o){e=e|0,r=r|0,t=t|0,o=o|0;var a=0,i=0,s=0,l=0,n=0,f=0,u=0,d=0,m=0,h=0,c=0,k=0,y=0,D=0,w=0,E=0,S=0,Q=0,R=0,P=0,M=0;if(i=I(e|0,r|0,52)|0,x()|0,i=i&15,S=I(e|0,r|0,45)|0,x()|0,S=S&127,S>>>0>121)return o=5,o|0;if(y=TA(S)|0,N(i|0,0,52)|0,l=x()|0|134225919,s=o,A[s>>2]=-1,A[s+4>>2]=l,s=A[t>>2]|0,l=A[t+4>>2]|0,t=A[t+8>>2]|0,!i){r=(s|0)<0,D=r?s:0,E=l-D|0,y=(E|0)<0,D=(y?0-E|0:0)+(t-D)|0,t=(D|0)<0,a=t?0:D,D=t?D:0,t=(y?0:E)-D|0,D=(r?0:s)-(y?E:0)-D|0,E=(t|0)<(D|0)?t:D,E=(a|0)<(E|0)?a:E,E=(E|0)>0?E:0,a=a-E|0,t=t-E|0;A:do switch(D-E|0){case 0:switch(t|0){case 0:if(a){a=(a|0)==1?1:7,w=11;break A}else{a=0;break A}case 1:if(a){a=(a|0)==1?3:7,w=11;break A}else{a=2;break A}default:return o=1,o|0}case 1:switch(t|0){case 0:if(a){a=(a|0)==1?5:7,w=11;break A}else{a=4;break A}case 1:{if(a)a=1;else{a=6;break A}return a|0}default:return o=1,o|0}default:return o=1,o|0}while(!1);return(w|0)==11&&(a|0)==7||(a=tr(S,a)|0,(a|0)==127)?(o=1,o|0):(E=N(a|0,0,45)|0,S=x()|0,w=o,S=A[w+4>>2]&-1040385|S,A[o>>2]=A[w>>2]|E,A[o+4>>2]=S,o=0,o|0)}for(;;){if(k=i,i=i+-1|0,c=s-t|0,h=l-t|0,n=c>>>0>715827881|h>>>0>715827881,fe(k)|0){if(n){if(u=(c|0)>0,d=2147483647-c|0,m=-2147483648-c|0,u?(d|0)<(c|0):(m|0)>(c|0)){a=1,w=107;break}if(M=c<<1,u?(2147483647-M|0)<(c|0):(-2147483648-M|0)>(c|0)){a=1,w=107;break}if((h|0)>0?(2147483647-h|0)<(h|0):(-2147483648-h|0)>(h|0)){a=1,w=107;break}if(n=c*3|0,f=h<<1,(u?(d|0)<(f|0):(m|0)>(f|0))||((c|0)>-1?(n|-2147483648|0)>=(h|0):(n^-2147483648|0)<(h|0))){a=1,w=107;break}}else n=c*3|0,f=h<<1;if(d=ge(+(n-h|0)*.14285714285714285)|0,u=ge(+(f+c|0)*.14285714285714285)|0,f=(u|0)<(d|0),n=f?d:u,f=f?u:d,(f|0)<0){if((f|0)==-2147483648||((n|0)>0?(2147483647-n|0)<(f|0):(-2147483648-n|0)>(f|0))){w=24;break}if((n|0)>-1?(n|-2147483648|0)>=(f|0):(n^-2147483648|0)<(f|0)){w=24;break}}m=(d|0)<0,h=u-(m?d:0)|0,R=(h|0)<0,Q=(m?0-d|0:0)-(R?h:0)|0,c=(Q|0)<0,m=(m?0:d)-(R?h:0)-(c?Q:0)|0,h=(R?0:h)-(c?Q:0)|0,Q=c?0:Q,c=(h|0)<(m|0)?h:m,c=(Q|0)<(c|0)?Q:c,R=(c|0)>0,m=m-(R?c:0)|0,h=h-(R?c:0)|0,c=Q-(R?c:0)|0,R=(m*3|0)+h|0,Q=(R|0)<0,M=(h*3|0)+c-(Q?R:0)|0,n=(M|0)<0,d=(c*3|0)+m-(Q?R:0)-(n?M:0)|0,u=(d|0)<0,P=u?0:d,f=(n?0:M)-(u?d:0)|0,d=(Q?0:R)-(n?M:0)-(u?d:0)|0,u=(f|0)<(d|0)?f:d,u=(P|0)<(u|0)?P:u,M=(u|0)>0,n=M?u:0,f=f-(M?u:0)|0,u=P-(M?u:0)|0}else{if(n){if(f=(c|0)>0,f?(2147483647-c|0)<(c|0):(-2147483648-c|0)>(c|0)){a=1,w=107;break}if(n=c<<1,u=(h|0)>0,u?(2147483647-h|0)<(h|0):(-2147483648-h|0)>(h|0)){a=1,w=107;break}if(m=h<<1,u?(2147483647-m|0)<(h|0):(-2147483648-m|0)>(h|0)){a=1,w=107;break}if(f?(2147483647-n|0)<(h|0):(-2147483648-n|0)>(h|0)){a=1,w=107;break}if(f=h*3|0,(h|0)>-1?(f|-2147483648|0)>=(c|0):(f^-2147483648|0)<(c|0)){a=1,w=107;break}}else n=c<<1,f=h*3|0;if(d=ge(+(n+h|0)*.14285714285714285)|0,u=ge(+(f-c|0)*.14285714285714285)|0,f=(u|0)<(d|0),n=f?d:u,f=f?u:d,(f|0)<0){if((f|0)==-2147483648||((n|0)>0?(2147483647-n|0)<(f|0):(-2147483648-n|0)>(f|0))){w=36;break}if((n|0)>-1?(n|-2147483648|0)>=(f|0):(n^-2147483648|0)<(f|0)){w=36;break}}m=(d|0)<0,h=u-(m?d:0)|0,P=(h|0)<0,M=(m?0-d|0:0)-(P?h:0)|0,c=(M|0)<0,m=(m?0:d)-(P?h:0)-(c?M:0)|0,h=(P?0:h)-(c?M:0)|0,M=c?0:M,c=(h|0)<(m|0)?h:m,c=(M|0)<(c|0)?M:c,P=(c|0)>0,m=m-(P?c:0)|0,h=h-(P?c:0)|0,c=M-(P?c:0)|0,P=(m*3|0)+c|0,M=(P|0)<0,Q=(h*3|0)+m-(M?P:0)|0,n=(Q|0)<0,d=(c*3|0)+h-(M?P:0)-(n?Q:0)|0,u=(d|0)<0,R=u?0:d,f=(n?0:Q)-(u?d:0)|0,d=(M?0:P)-(n?Q:0)-(u?d:0)|0,u=(f|0)<(d|0)?f:d,u=(R|0)<(u|0)?R:u,Q=(u|0)>0,n=Q?u:0,f=f-(Q?u:0)|0,u=R-(Q?u:0)|0}n=s+(n-d)|0,P=(n|0)<0,f=l-f-(P?n:0)|0,d=(f|0)<0,Q=t-u+(P?0-n|0:0)+(d?0-f|0:0)|0,s=(Q|0)<0,u=s?0:Q,M=(d?0:f)-(s?Q:0)|0,Q=(P?0:n)-(d?f:0)-(s?Q:0)|0,s=(M|0)<(Q|0)?M:Q,s=(u|0)<(s|0)?u:s,t=(s|0)>0,Q=Q-(t?s:0)|0,f=o,d=A[f>>2]|0,f=A[f+4>>2]|0,l=(15-k|0)*3|0,n=N(7,0,l|0)|0,n=d&~n,f=f&~(x()|0),d=(Q|0)<0,P=d?Q:0,M=M-(t?s:0)-P|0,R=(M|0)<0,P=(R?0-M|0:0)+(u-(t?s:0)-P)|0,s=(P|0)<0,t=s?0:P,P=s?P:0,s=(R?0:M)-P|0,P=(d?0:Q)-(R?M:0)-P|0,M=(s|0)<(P|0)?s:P,M=(t|0)<(M|0)?t:M,M=(M|0)>0?M:0,t=t-M|0,s=s-M|0;A:do switch(P-M|0){case 0:switch(s|0){case 0:{t=(t|0)==0?0:(t|0)==1?1:7;break A}case 1:{t=(t|0)==0?2:(t|0)==1?3:7;break A}default:{w=45;break A}}case 1:switch(s|0){case 0:{t=(t|0)==0?4:(t|0)==1?5:7;break A}case 1:if(t){w=45;break A}else{t=6;break A}default:{w=45;break A}}default:w=45}while(!1);if((w|0)==45&&(w=0,t=7),R=N(t|0,0,l|0)|0,P=x()|0|f,M=o,A[M>>2]=R|n,A[M+4>>2]=P,(k|0)<=1){w=47;break}else s=m,l=h,t=c}if((w|0)==24)cA(27634,27425,416,27447);else if((w|0)==36)cA(27634,27425,464,27461);else if((w|0)==47){if((m|0)>1|(h|0)>1|(c|0)>1)return M=1,M|0;Q=(m|0)<0,P=Q?m:0,M=h-P|0,R=(M|0)<0,P=(R?0-M|0:0)+(c-P)|0,i=(P|0)<0,t=i?0:P,P=i?P:0,i=(R?0:M)-P|0,P=(Q?0:m)-(R?M:0)-P|0,M=(i|0)<(P|0)?i:P,M=(t|0)<(M|0)?t:M,M=(M|0)>0?M:0,t=t-M|0,i=i-M|0;A:do switch(P-M|0){case 0:switch(i|0){case 0:{i=(t|0)==0?0:(t|0)==1?1:7;break A}case 1:{i=(t|0)==0?2:(t|0)==1?3:7;break A}default:{w=55;break A}}case 1:switch(i|0){case 0:{i=(t|0)==0?4:(t|0)==1?5:7;break A}case 1:if(t){w=55;break A}else{i=6;break A}default:{w=55;break A}}default:w=55}while(!1);(w|0)==55&&(i=7),l=tr(S,i)|0,(l|0)==127?f=0:f=TA(l)|0;A:do if(i){if(y){if(t=oe(e,r)|0,(t|0)==7)return M=5,M|0;s=A[21344+(t*28|0)+(i<<2)>>2]|0;e:do if((s|0)>0)for(t=i,i=0;;){switch(t|0){case 1:{t=5;break}case 5:{t=4;break}case 4:{t=6;break}case 6:{t=2;break}case 2:{t=3;break}case 3:{t=1;break}default:}if(i=i+1|0,(i|0)==(s|0))break e}else t=i;while(!1);if((t|0)==1)return M=9,M|0;i=tr(S,t)|0,(i|0)==127&&cA(27476,27315,415,27506),TA(i)|0?cA(27521,27315,416,27506):(a=i,E=s,D=t)}else a=l,E=0,D=i;if(n=A[4272+(S*28|0)+(D<<2)>>2]|0,(n|0)<=-1&&cA(27552,27315,423,27506),!f){if((E|0)<0)return M=5,M|0;if(E|0){s=o,t=0,i=A[s>>2]|0,s=A[s+4>>2]|0;do i=Ie(i,s)|0,s=x()|0,M=o,A[M>>2]=i,A[M+4>>2]=s,t=t+1|0;while((t|0)<(E|0))}if((n|0)<=0){w=104;break}for(s=o,t=0,i=A[s>>2]|0,s=A[s+4>>2]|0;;)if(i=Ie(i,s)|0,s=x()|0,M=o,A[M>>2]=i,A[M+4>>2]=s,t=t+1|0,(t|0)==(n|0)){w=104;break A}}if(l=ar(a,S)|0,(l|0)==7&&cA(27291,27315,432,27506),t=o,i=A[t>>2]|0,t=A[t+4>>2]|0,(n|0)>0){s=0;do i=Ie(i,t)|0,t=x()|0,M=o,A[M>>2]=i,A[M+4>>2]=t,s=s+1|0;while((s|0)!=(n|0))}if(t=oe(i,t)|0,(t|0)==7&&cA(27634,27315,444,27506),i=rr(a)|0,i=A[(i?21760:21552)+(l*28|0)+(t<<2)>>2]|0,(i|0)<0&&cA(27634,27315,458,27506),!i)w=104;else{l=o,t=0,s=A[l>>2]|0,l=A[l+4>>2]|0;do s=dr(s,l)|0,l=x()|0,M=o,A[M>>2]=s,A[M+4>>2]=l,t=t+1|0;while((t|0)<(i|0));w=104}}else if((y|0)!=0&(f|0)!=0){if(a=oe(e,r)|0,t=o,t=oe(A[t>>2]|0,A[t+4>>2]|0)|0,(a|0)==7|(t|0)==7||(t=A[21344+(a*28|0)+(t<<2)>>2]|0,(t|0)<0))return M=5,M|0;if(!t)a=l,w=105;else{s=o,a=0,i=A[s>>2]|0,s=A[s+4>>2]|0;do i=Ie(i,s)|0,s=x()|0,M=o,A[M>>2]=i,A[M+4>>2]=s,a=a+1|0;while((a|0)<(t|0));a=l,w=104}}else a=l,w=104;while(!1);return(w|0)==104&&f&&(w=105),(w|0)==105&&(M=o,(oe(A[M>>2]|0,A[M+4>>2]|0)|0)==1)?(M=9,M|0):(P=o,Q=A[P>>2]|0,P=A[P+4>>2]&-1040385,R=N(a|0,0,45)|0,P=P|(x()|0),M=o,A[M>>2]=Q|R,A[M+4>>2]=P,M=0,M|0)}else if((w|0)==107)return a|0;return 0}function os(e,r,t,o,a,i){e=e|0,r=r|0,t=t|0,o=o|0,a=a|0,i=i|0;var s=0,l=0;return l=g,g=g+16|0,s=l,a|0?(s=15,g=l,s|0):(e=d0(e,r,t,o,s)|0,e||(a=A[s+4>>2]|0,e=A[s+8>>2]|0,A[i>>2]=(A[s>>2]|0)-e,A[i+4>>2]=a-e,e=0),s=e,g=l,s|0)}function is(e,r,t,o,a){e=e|0,r=r|0,t=t|0,o=o|0,a=a|0;var i=0,s=0,l=0,n=0,f=0,u=0,d=0;return d=g,g=g+16|0,u=d,o|0?(u=15,g=d,u|0):(l=A[t>>2]|0,s=A[t+4>>2]|0,A[u>>2]=l,n=u+4|0,A[n>>2]=s,f=u+8|0,A[f>>2]=0,t=(s|0)<(l|0),o=t?l:s,t=t?s:l,(t|0)<0?!((t|0)==-2147483648||((o|0)>0?(2147483647-o|0)<(t|0):(-2147483648-o|0)>(t|0)))&&!((o|0)>-1?(o|-2147483648|0)>=(t|0):(o^-2147483648|0)<(t|0))?i=5:o=1:i=5,(i|0)==5&&(o=s-l|0,i=0-l|0,(l|0)<0?(A[n>>2]=o,A[f>>2]=i,A[u>>2]=0,l=0):(o=s,i=0),s=l-o|0,t=i-o|0,(o|0)<0?(A[u>>2]=s,A[f>>2]=t,A[n>>2]=0,l=s,o=0):t=i,s=l-t|0,i=o-t|0,(t|0)<0?(A[u>>2]=s,A[n>>2]=i,A[f>>2]=0,t=0):(i=o,s=l),o=(i|0)<(s|0)?i:s,o=(t|0)<(o|0)?t:o,(o|0)>0&&(A[u>>2]=s-o,A[n>>2]=i-o,A[f>>2]=t-o),o=aa(e,r,u,a)|0),u=o,g=d,u|0)}function vr(e,r,t,o,a){e=e|0,r=r|0,t=t|0,o=o|0,a=a|0;var i=0,s=0,l=0,n=0,f=0;return n=g,g=g+32|0,s=n+12|0,l=n,i=d0(e,r,e,r,s)|0,i|0?(l=i,g=n,l|0):(e=d0(e,r,t,o,l)|0,e|0?(l=e,g=n,l|0):(e=(A[s>>2]|0)-(A[l>>2]|0)|0,f=(e|0)<0,o=f?0-e|0:0,t=o+((A[s+4>>2]|0)-(A[l+4>>2]|0))|0,r=(t|0)<0,o=(A[s+8>>2]|0)-(A[l+8>>2]|0)+o+(r?0-t|0:0)|0,i=(o|0)<0,s=i?0:o,o=i?o:0,i=(r?0:t)-o|0,o=(f?0:e)-(r?t:0)-o|0,l=(i|0)<(o|0)?i:o,l=(s|0)<(l|0)?s:l,l=(l|0)>0?l:0,s=s-l|0,i=i-l|0,l=o-l|0,l=(l|0)>-1?l:0-l|0,i=(i|0)>-1?i:0-i|0,s=(s|0)>-1?s:0-s|0,s=(i|0)>(s|0)?i:s,s=(l|0)>(s|0)?l:s,l=a,A[l>>2]=s,A[l+4>>2]=((s|0)<0)<<31>>31,l=0,g=n,l|0))}function ss(e,r,t,o,a){e=e|0,r=r|0,t=t|0,o=o|0,a=a|0;var i=0,s=0;return s=g,g=g+16|0,i=s,e=vr(e,r,t,o,i)|0,e|0?(i=e,g=s,i|0):(t=i,t=V(A[t>>2]|0,A[t+4>>2]|0,1,0)|0,o=x()|0,i=a,A[i>>2]=t,A[i+4>>2]=o,i=0,g=s,i|0)}function ls(e,r,t,o,a){e=e|0,r=r|0,t=t|0,o=o|0,a=a|0;var i=0,s=0,l=0,n=0;return n=g,g=g+16|0,i=n,s=vr(e,r,t,o,i)|0,s|0?(a=s,g=n,a|0):(s=i,i=A[s>>2]|0,s=A[s+4>>2]|0,(i|0)==0&(s|0)==0?(A[a>>2]=e,A[a+4>>2]=r,a=0,g=n,a|0):(l=oa(e,r,t,o,i,s,a,0,0,1,0)|0,l?(a=(oa(t,o,e,r,i,s,a,i,s,-1,-1)|0)==0,a=a?0:l,g=n,a|0):(a=0,g=n,a|0)))}function oa(e,r,t,o,a,i,s,l,n,f,u){e=e|0,r=r|0,t=t|0,o=o|0,a=a|0,i=i|0,s=s|0,l=l|0,n=n|0,f=f|0,u=u|0;var d=0,m=0,h=0,c=0,k=0,y=0,D=0,w=0,E=0,S=0,Q=0,R=0,P=0,M=0,q=0,O=0,K=0,H=0;if(K=g,g=g+48|0,d=K+24|0,m=K+12|0,O=K,A[d>>2]=0,A[d+4>>2]=0,A[d+8>>2]=0,A[m>>2]=0,A[m+4>>2]=0,A[m+8>>2]=0,d0(e,r,e,r,d)|0&&cA(27634,27315,696,27575),d0(e,r,t,o,m)|0&&cA(27634,27315,701,27575),k=d+8|0,o=A[k>>2]|0,t=o-(A[d>>2]|0)|0,A[d>>2]=t,q=d+4|0,o=(A[q>>2]|0)-o|0,A[q>>2]=o,q=o+t|0,d=0-q|0,A[k>>2]=d,k=m+8|0,w=A[k>>2]|0,D=w-(A[m>>2]|0)|0,A[m>>2]=D,M=m+4|0,w=(A[M>>2]|0)-w|0,A[M>>2]=w,M=w+D|0,A[k>>2]=0-M,P=1/(+(a>>>0)+4294967296*+(i|0)),Q=P*+(D-t|0),R=P*+(w-o|0),P=P*+(q-M|0),A[O>>2]=t,M=O+4|0,A[M>>2]=o,q=O+8|0,A[q>>2]=d,(i|0)<0)return f=0,g=K,f|0;for(S=+(t|0),E=+(o|0),y=+(d|0),D=0,w=0;;){if(c=+(D>>>0)+4294967296*+(w|0),H=Q*c+S,h=R*c+E,c=P*c+y,o=~~+L0(+H),d=~~+L0(+h),t=~~+L0(+c),H=+zA(+(+(o|0)-H)),h=+zA(+(+(d|0)-h)),c=+zA(+(+(t|0)-c)),H>h&H>c?(m=t+d|0,o=0-m|0):(m=0-o|0,h>c&&(d=m-t|0)),A[M>>2]=d,A[O>>2]=m,A[q>>2]=0,t=o+d|0,(o|0)>0?(A[M>>2]=t,A[q>>2]=o,A[O>>2]=0,m=0):(t=d,o=0),(t|0)<0?(d=m-t|0,A[O>>2]=d,o=o-t|0,A[q>>2]=o,A[M>>2]=0,m=d-o|0,t=0-o|0,(o|0)<0?(A[O>>2]=m,A[M>>2]=t,A[q>>2]=0,k=t,o=0):(k=0,m=d)):k=t,t=(k|0)<(m|0)?k:m,t=(o|0)<(t|0)?o:t,(t|0)>0&&(A[O>>2]=m-t,A[M>>2]=k-t,A[q>>2]=o-t),t=FA(D|0,w|0,f|0,u|0)|0,t=V(t|0,x()|0,l|0,n|0)|0,x()|0,t=aa(e,r,O,s+(t<<3)|0)|0,t|0){o=20;break}if(k=D,D=V(D|0,w|0,1,0)|0,m=w,w=x()|0,!((m|0)<(i|0)|(m|0)==(i|0)&k>>>0<a>>>0)){t=0,o=20;break}}return(o|0)==20?(g=K,t|0):0}function Me(e,r,t,o){e=e|0,r=r|0,t=t|0,o=o|0;var a=0,i=0,s=0;if((t|0)==0&(o|0)==0)return a=0,i=1,sA(a|0),i|0;i=e,a=r,e=1,r=0;do s=(t&1|0)==0&!0,e=FA((s?1:i)|0,(s?0:a)|0,e|0,r|0)|0,r=x()|0,t=va(t|0,o|0,1)|0,o=x()|0,i=FA(i|0,a|0,i|0,a|0)|0,a=x()|0;while(!((t|0)==0&(o|0)==0));return sA(r|0),e|0}function wr(e,r,t,o){e=e|0,r=r|0,t=t|0,o=o|0;var a=0,i=0,s=0,l=0,n=0,f=0,u=0;l=g,g=g+16|0,i=l,s=I(e|0,r|0,52)|0,x()|0,s=s&15;do if(s){if(a=Ye(e,r,i)|0,!a){f=+v[i>>3],n=1/+pA(+f),u=+v[26032+(s<<3)>>3],v[t>>3]=f+u,v[t+8>>3]=f-u,f=+v[i+8>>3],n=u*n,v[t+16>>3]=n+f,v[t+24>>3]=f-n;break}return s=a,g=l,s|0}else{if(a=I(e|0,r|0,45)|0,x()|0,a=a&127,a>>>0>121)return s=5,g=l,s|0;i=22128+(a<<5)|0,A[t>>2]=A[i>>2],A[t+4>>2]=A[i+4>>2],A[t+8>>2]=A[i+8>>2],A[t+12>>2]=A[i+12>>2],A[t+16>>2]=A[i+16>>2],A[t+20>>2]=A[i+20>>2],A[t+24>>2]=A[i+24>>2],A[t+28>>2]=A[i+28>>2];break}while(!1);return bi(t,o?1.4:1.1),o=26160+(s<<3)|0,(A[o>>2]|0)==(e|0)&&(A[o+4>>2]|0)==(r|0)&&(v[t>>3]=1.5707963267948966),s=26288+(s<<3)|0,(A[s>>2]|0)==(e|0)&&(A[s+4>>2]|0)==(r|0)&&(v[t+8>>3]=-1.5707963267948966),+v[t>>3]!=1.5707963267948966&&+v[t+8>>3]!=-1.5707963267948966?(s=0,g=l,s|0):(v[t+16>>3]=3.141592653589793,v[t+24>>3]=-3.141592653589793,s=0,g=l,s|0)}function ns(e,r,t,o){e=e|0,r=r|0,t=t|0,o=o|0;var a=0,i=0,s=0,l=0,n=0,f=0,u=0;f=g,g=g+48|0,s=f+32|0,i=f+40|0,l=f,fr(s,0,0,0),n=A[s>>2]|0,s=A[s+4>>2]|0;do if(t>>>0<=15){if(a=m0(o)|0,a|0){o=l,A[o>>2]=0,A[o+4>>2]=0,A[l+8>>2]=a,A[l+12>>2]=-1,o=l+16|0,n=l+29|0,A[o>>2]=0,A[o+4>>2]=0,A[o+8>>2]=0,F[o+12>>0]=0,F[n>>0]=F[i>>0]|0,F[n+1>>0]=F[i+1>>0]|0,F[n+2>>0]=F[i+2>>0]|0;break}if(a=ee((A[r+8>>2]|0)+1|0,32)|0,a){kr(r,a),u=l,A[u>>2]=n,A[u+4>>2]=s,A[l+8>>2]=0,A[l+12>>2]=t,A[l+16>>2]=o,A[l+20>>2]=r,A[l+24>>2]=a,F[l+28>>0]=0,n=l+29|0,F[n>>0]=F[i>>0]|0,F[n+1>>0]=F[i+1>>0]|0,F[n+2>>0]=F[i+2>>0]|0;break}else{o=l,A[o>>2]=0,A[o+4>>2]=0,A[l+8>>2]=13,A[l+12>>2]=-1,o=l+16|0,n=l+29|0,A[o>>2]=0,A[o+4>>2]=0,A[o+8>>2]=0,F[o+12>>0]=0,F[n>>0]=F[i>>0]|0,F[n+1>>0]=F[i+1>>0]|0,F[n+2>>0]=F[i+2>>0]|0;break}}else n=l,A[n>>2]=0,A[n+4>>2]=0,A[l+8>>2]=4,A[l+12>>2]=-1,n=l+16|0,u=l+29|0,A[n>>2]=0,A[n+4>>2]=0,A[n+8>>2]=0,F[n+12>>0]=0,F[u>>0]=F[i>>0]|0,F[u+1>>0]=F[i+1>>0]|0,F[u+2>>0]=F[i+2>>0]|0;while(!1);S0(l),A[e>>2]=A[l>>2],A[e+4>>2]=A[l+4>>2],A[e+8>>2]=A[l+8>>2],A[e+12>>2]=A[l+12>>2],A[e+16>>2]=A[l+16>>2],A[e+20>>2]=A[l+20>>2],A[e+24>>2]=A[l+24>>2],A[e+28>>2]=A[l+28>>2],g=f}function S0(e){e=e|0;var r=0,t=0,o=0,a=0,i=0,s=0,l=0,n=0,f=0,u=0,d=0,m=0,h=0,c=0,k=0,y=0,D=0,w=0,E=0,S=0;if(S=g,g=g+336|0,h=S+168|0,c=S,o=e,t=A[o>>2]|0,o=A[o+4>>2]|0,(t|0)==0&(o|0)==0){g=S;return}if(r=e+28|0,F[r>>0]|0?(t=ia(t,o)|0,o=x()|0):F[r>>0]=1,E=e+20|0,!(A[A[E>>2]>>2]|0)){r=e+24|0,t=A[r>>2]|0,t|0&&$(t),w=e,A[w>>2]=0,A[w+4>>2]=0,A[e+8>>2]=0,A[E>>2]=0,A[e+12>>2]=-1,A[e+16>>2]=0,A[r>>2]=0,g=S;return}w=e+16|0,r=A[w>>2]|0,a=r&15;A:do if((t|0)==0&(o|0)==0)D=e+24|0;else{k=e+12|0,d=(a|0)==3,u=r&255,n=(a|1|0)==3,m=e+24|0,f=(a+-1|0)>>>0<3,s=(a|2|0)==3,l=c+8|0;e:for(;;){if(i=I(t|0,o|0,52)|0,x()|0,i=i&15,(i|0)==(A[k>>2]|0)){switch(u&15){case 0:case 2:case 3:{if(a=Ye(t,o,h)|0,a|0){y=15;break e}if(br(A[E>>2]|0,A[m>>2]|0,h)|0){y=19;break e}break}default:}if(n&&(a=A[(A[E>>2]|0)+4>>2]|0,A[h>>2]=A[a>>2],A[h+4>>2]=A[a+4>>2],A[h+8>>2]=A[a+8>>2],A[h+12>>2]=A[a+12>>2],jt(26896,h)|0)){if(mr(A[(A[E>>2]|0)+4>>2]|0,i,c)|0){y=25;break}if(a=c,(A[a>>2]|0)==(t|0)&&(A[a+4>>2]|0)==(o|0)){y=29;break}}if(f){if(a=Ge(t,o,h)|0,a|0){y=32;break}if(wr(t,o,c,0)|0){y=36;break}if(s&&la(A[E>>2]|0,A[m>>2]|0,h,c)|0){y=42;break}if(n&&na(A[E>>2]|0,A[m>>2]|0,h,c)|0){y=42;break}}if(d){if(r=wr(t,o,h,1)|0,a=A[m>>2]|0,r|0){y=45;break}if(or(a,h)|0){if(qt(c,h),Vt(h,A[m>>2]|0)|0){y=53;break}if(br(A[E>>2]|0,A[m>>2]|0,l)|0){y=53;break}if(na(A[E>>2]|0,A[m>>2]|0,c,h)|0){y=53;break}}}}do if((i|0)<(A[k>>2]|0)){if(r=wr(t,o,h,1)|0,a=A[m>>2]|0,r|0){y=58;break e}if(!(or(a,h)|0)){y=73;break}if(Vt(A[m>>2]|0,h)|0&&(qt(c,h),la(A[E>>2]|0,A[m>>2]|0,c,h)|0)){y=65;break e}if(t=Aa(t,o,i+1|0,c)|0,t|0){y=67;break e}o=c,t=A[o>>2]|0,o=A[o+4>>2]|0}else y=73;while(!1);if((y|0)==73&&(y=0,t=ia(t,o)|0,o=x()|0),(t|0)==0&(o|0)==0){D=m;break A}}switch(y|0){case 15:{r=A[m>>2]|0,r|0&&$(r),y=e,A[y>>2]=0,A[y+4>>2]=0,A[E>>2]=0,A[k>>2]=-1,A[w>>2]=0,A[m>>2]=0,A[e+8>>2]=a,y=20;break}case 19:{A[e>>2]=t,A[e+4>>2]=o,y=20;break}case 25:{cA(27634,27600,470,27611);break}case 29:{A[e>>2]=t,A[e+4>>2]=o,g=S;return}case 32:{r=A[m>>2]|0,r|0&&$(r),D=e,A[D>>2]=0,A[D+4>>2]=0,A[E>>2]=0,A[k>>2]=-1,A[w>>2]=0,A[m>>2]=0,A[e+8>>2]=a,g=S;return}case 36:{cA(27634,27600,493,27611);break}case 42:{A[e>>2]=t,A[e+4>>2]=o,g=S;return}case 45:{a|0&&$(a),y=e,A[y>>2]=0,A[y+4>>2]=0,A[E>>2]=0,A[k>>2]=-1,A[w>>2]=0,A[m>>2]=0,A[e+8>>2]=r,y=55;break}case 53:{A[e>>2]=t,A[e+4>>2]=o,y=55;break}case 58:{a|0&&$(a),y=e,A[y>>2]=0,A[y+4>>2]=0,A[E>>2]=0,A[k>>2]=-1,A[w>>2]=0,A[m>>2]=0,A[e+8>>2]=r,y=71;break}case 65:{A[e>>2]=t,A[e+4>>2]=o,y=71;break}case 67:{r=A[m>>2]|0,r|0&&$(r),D=e,A[D>>2]=0,A[D+4>>2]=0,A[E>>2]=0,A[k>>2]=-1,A[w>>2]=0,A[m>>2]=0,A[e+8>>2]=t,g=S;return}}if((y|0)==20){g=S;return}else if((y|0)==55){g=S;return}else if((y|0)==71){g=S;return}}while(!1);r=A[D>>2]|0,r|0&&$(r),y=e,A[y>>2]=0,A[y+4>>2]=0,A[e+8>>2]=0,A[E>>2]=0,A[e+12>>2]=-1,A[w>>2]=0,A[D>>2]=0,g=S}function ia(e,r){e=e|0,r=r|0;var t=0,o=0,a=0,i=0,s=0,l=0,n=0,f=0,u=0,d=0;d=g,g=g+16|0,u=d,o=I(e|0,r|0,52)|0,x()|0,o=o&15,t=I(e|0,r|0,45)|0,x()|0;do if(o){for(;t=N(o+4095|0,0,52)|0,a=x()|0|r&-15728641,i=(15-o|0)*3|0,s=N(7,0,i|0)|0,l=x()|0,t=t|e|s,a=a|l,n=I(e|0,r|0,i|0)|0,x()|0,n=n&7,o=o+-1|0,!(n>>>0<6);)if(o)r=a,e=t;else{f=4;break}if((f|0)==4){t=I(t|0,a|0,45)|0,x()|0;break}return u=(n|0)==0&(BA(t,a)|0)!=0,u=N((u?2:1)+n|0,0,i|0)|0,f=x()|0|r&~l,u=u|e&~s,sA(f|0),g=d,u|0}while(!1);return t=t&127,t>>>0>120?(f=0,u=0,sA(f|0),g=d,u|0):(fr(u,0,t+1|0,0),f=A[u+4>>2]|0,u=A[u>>2]|0,sA(f|0),g=d,u|0)}function fs(e,r,t,o,a,i){e=e|0,r=r|0,t=t|0,o=o|0,a=a|0,i=i|0;var s=0,l=0,n=0,f=0,u=0,d=0,m=0,h=0,c=0,k=0,y=0;y=g,g=g+160|0,d=y+80|0,l=y+64|0,m=y+112|0,k=y,ns(d,e,r,t),f=d,gr(l,A[f>>2]|0,A[f+4>>2]|0,r),f=l,n=A[f>>2]|0,f=A[f+4>>2]|0,s=A[d+8>>2]|0,h=m+4|0,A[h>>2]=A[d>>2],A[h+4>>2]=A[d+4>>2],A[h+8>>2]=A[d+8>>2],A[h+12>>2]=A[d+12>>2],A[h+16>>2]=A[d+16>>2],A[h+20>>2]=A[d+20>>2],A[h+24>>2]=A[d+24>>2],A[h+28>>2]=A[d+28>>2],h=k,A[h>>2]=n,A[h+4>>2]=f,h=k+8|0,A[h>>2]=s,e=k+12|0,r=m,t=e+36|0;do A[e>>2]=A[r>>2],e=e+4|0,r=r+4|0;while((e|0)<(t|0));if(m=k+48|0,A[m>>2]=A[l>>2],A[m+4>>2]=A[l+4>>2],A[m+8>>2]=A[l+8>>2],A[m+12>>2]=A[l+12>>2],(n|0)==0&(f|0)==0)return k=s,g=y,k|0;t=k+16|0,u=k+24|0,d=k+28|0,s=0,l=0,r=n,e=f;do{if(!((s|0)<(a|0)|(s|0)==(a|0)&l>>>0<o>>>0)){c=4;break}if(f=l,l=V(l|0,s|0,1,0)|0,s=x()|0,f=i+(f<<3)|0,A[f>>2]=r,A[f+4>>2]=e,xr(m),e=m,r=A[e>>2]|0,e=A[e+4>>2]|0,(r|0)==0&(e|0)==0){if(S0(t),r=t,e=A[r>>2]|0,r=A[r+4>>2]|0,(e|0)==0&(r|0)==0){c=10;break}ra(e,r,A[d>>2]|0,m),e=m,r=A[e>>2]|0,e=A[e+4>>2]|0}f=k,A[f>>2]=r,A[f+4>>2]=e}while(!((r|0)==0&(e|0)==0));return(c|0)==4?(e=k+40|0,r=A[e>>2]|0,r|0&&$(r),c=k+16|0,A[c>>2]=0,A[c+4>>2]=0,A[u>>2]=0,A[k+36>>2]=0,A[d>>2]=-1,A[k+32>>2]=0,A[e>>2]=0,ra(0,0,0,m),A[k>>2]=0,A[k+4>>2]=0,A[h>>2]=0,k=14,g=y,k|0):((c|0)==10&&(A[k>>2]=0,A[k+4>>2]=0,A[h>>2]=A[u>>2]),k=A[h>>2]|0,g=y,k|0)}function us(e,r,t,o){e=e|0,r=r|0,t=t|0,o=o|0;var a=0,i=0,s=0,l=0,n=0,f=0,u=0,d=0,m=0,h=0;if(d=g,g=g+48|0,n=d+32|0,l=d+40|0,f=d,!(A[e>>2]|0))return u=o,A[u>>2]=0,A[u+4>>2]=0,u=0,g=d,u|0;fr(n,0,0,0),s=n,a=A[s>>2]|0,s=A[s+4>>2]|0;do if(r>>>0>15)u=f,A[u>>2]=0,A[u+4>>2]=0,A[f+8>>2]=4,A[f+12>>2]=-1,u=f+16|0,t=f+29|0,A[u>>2]=0,A[u+4>>2]=0,A[u+8>>2]=0,F[u+12>>0]=0,F[t>>0]=F[l>>0]|0,F[t+1>>0]=F[l+1>>0]|0,F[t+2>>0]=F[l+2>>0]|0,t=4,u=9;else{if(t=m0(t)|0,t|0){n=f,A[n>>2]=0,A[n+4>>2]=0,A[f+8>>2]=t,A[f+12>>2]=-1,n=f+16|0,u=f+29|0,A[n>>2]=0,A[n+4>>2]=0,A[n+8>>2]=0,F[n+12>>0]=0,F[u>>0]=F[l>>0]|0,F[u+1>>0]=F[l+1>>0]|0,F[u+2>>0]=F[l+2>>0]|0,u=9;break}if(t=ee((A[e+8>>2]|0)+1|0,32)|0,!t){u=f,A[u>>2]=0,A[u+4>>2]=0,A[f+8>>2]=13,A[f+12>>2]=-1,u=f+16|0,t=f+29|0,A[u>>2]=0,A[u+4>>2]=0,A[u+8>>2]=0,F[u+12>>0]=0,F[t>>0]=F[l>>0]|0,F[t+1>>0]=F[l+1>>0]|0,F[t+2>>0]=F[l+2>>0]|0,t=13,u=9;break}kr(e,t),h=f,A[h>>2]=a,A[h+4>>2]=s,s=f+8|0,A[s>>2]=0,A[f+12>>2]=r,A[f+20>>2]=e,A[f+24>>2]=t,F[f+28>>0]=0,a=f+29|0,F[a>>0]=F[l>>0]|0,F[a+1>>0]=F[l+1>>0]|0,F[a+2>>0]=F[l+2>>0]|0,A[f+16>>2]=3,m=+vi(t),m=m*+gi(t),i=+zA(+ +v[t>>3]),i=m/+pA(+ +_0(+i,+ +zA(+ +v[t+8>>3])))*6371.007180918475*6371.007180918475,a=f+12|0,t=A[a>>2]|0;A:do if((t|0)>0)do{if(ta(t+-1|0,n)|0,!(i/+v[n>>3]>10))break A;h=A[a>>2]|0,t=h+-1|0,A[a>>2]=t}while((h|0)>1);while(!1);if(S0(f),a=o,A[a>>2]=0,A[a+4>>2]=0,a=f,t=A[a>>2]|0,a=A[a+4>>2]|0,!((t|0)==0&(a|0)==0))do n0(t,a,r,n)|0,l=n,e=o,l=V(A[e>>2]|0,A[e+4>>2]|0,A[l>>2]|0,A[l+4>>2]|0)|0,e=x()|0,h=o,A[h>>2]=l,A[h+4>>2]=e,S0(f),h=f,t=A[h>>2]|0,a=A[h+4>>2]|0;while(!((t|0)==0&(a|0)==0));t=A[s>>2]|0}while(!1);return h=t,g=d,h|0}function p0(e,r,t){e=e|0,r=r|0,t=t|0;var o=0,a=0,i=0,s=0,l=0,n=0,f=0,u=0,d=0,m=0;if(!(jt(r,t)|0)||(r=xi(r)|0,o=+v[t>>3],a=+v[t+8>>3],a=r&a<0?a+6.283185307179586:a,m=A[e>>2]|0,(m|0)<=0))return m=0,m|0;if(d=A[e+4>>2]|0,r){r=0,u=a,t=-1,e=0;A:for(;;){for(f=e;s=+v[d+(f<<4)>>3],a=+v[d+(f<<4)+8>>3],e=(t+2|0)%(m|0)|0,i=+v[d+(e<<4)>>3],l=+v[d+(e<<4)+8>>3],s>i?(n=s,s=l):(n=i,i=s,s=a,a=l),o=o==i|o==n?o+2220446049250313e-31:o,!!(o<i|o>n);)if(t=f+1|0,(t|0)>=(m|0)){t=22;break A}else e=f,f=t,t=e;if(l=s<0?s+6.283185307179586:s,s=a<0?a+6.283185307179586:a,u=l==u|s==u?u+-2220446049250313e-31:u,n=l+(s-l)*((o-i)/(n-i)),(n<0?n+6.283185307179586:n)>u&&(r=r^1),e=f+1|0,(e|0)>=(m|0)){t=22;break}else t=f}if((t|0)==22)return r|0}else{r=0,u=a,t=-1,e=0;A:for(;;){for(f=e;s=+v[d+(f<<4)>>3],a=+v[d+(f<<4)+8>>3],e=(t+2|0)%(m|0)|0,i=+v[d+(e<<4)>>3],l=+v[d+(e<<4)+8>>3],s>i?(n=s,s=l):(n=i,i=s,s=a,a=l),o=o==i|o==n?o+2220446049250313e-31:o,!!(o<i|o>n);)if(t=f+1|0,(t|0)>=(m|0)){t=22;break A}else e=f,f=t,t=e;if(u=s==u|a==u?u+-2220446049250313e-31:u,s+(a-s)*((o-i)/(n-i))>u&&(r=r^1),e=f+1|0,(e|0)>=(m|0)){t=22;break}else t=f}if((t|0)==22)return r|0}return 0}function sa(e,r){e=e|0,r=r|0;var t=0,o=0,a=0,i=0,s=0,l=0,n=0,f=0,u=0,d=0,m=0,h=0,c=0,k=0,y=0,D=0,w=0;if(c=A[e>>2]|0,!c){A[r>>2]=0,A[r+4>>2]=0,A[r+8>>2]=0,A[r+12>>2]=0,A[r+16>>2]=0,A[r+20>>2]=0,A[r+24>>2]=0,A[r+28>>2]=0;return}if(k=r+8|0,v[k>>3]=17976931348623157e292,y=r+24|0,v[y>>3]=17976931348623157e292,v[r>>3]=-17976931348623157e292,D=r+16|0,v[D>>3]=-17976931348623157e292,!((c|0)<=0)){for(m=A[e+4>>2]|0,f=17976931348623157e292,u=-17976931348623157e292,d=0,e=-1,i=17976931348623157e292,s=17976931348623157e292,n=-17976931348623157e292,o=-17976931348623157e292,h=0;t=+v[m+(h<<4)>>3],l=+v[m+(h<<4)+8>>3],e=e+2|0,a=+v[m+(((e|0)==(c|0)?0:e)<<4)+8>>3],t<i&&(v[k>>3]=t,i=t),l<s&&(v[y>>3]=l,s=l),t>n?v[r>>3]=t:t=n,l>o&&(v[D>>3]=l,o=l),f=l>0&l<f?l:f,u=l<0&l>u?l:u,d=d|+zA(+(l-a))>3.141592653589793,e=h+1|0,(e|0)!=(c|0);)w=h,n=t,h=e,e=w;d&&(v[D>>3]=u,v[y>>3]=f)}}function m0(e){return e=e|0,(e>>>0<4?0:15)|0}function kr(e,r){e=e|0,r=r|0;var t=0,o=0,a=0,i=0,s=0,l=0,n=0,f=0,u=0,d=0,m=0,h=0,c=0,k=0,y=0,D=0,w=0,E=0,S=0,Q=0,R=0,P=0;if(c=A[e>>2]|0,c){if(k=r+8|0,v[k>>3]=17976931348623157e292,y=r+24|0,v[y>>3]=17976931348623157e292,v[r>>3]=-17976931348623157e292,D=r+16|0,v[D>>3]=-17976931348623157e292,(c|0)>0){for(a=A[e+4>>2]|0,m=17976931348623157e292,h=-17976931348623157e292,o=0,t=-1,n=17976931348623157e292,f=17976931348623157e292,d=-17976931348623157e292,s=-17976931348623157e292,w=0;i=+v[a+(w<<4)>>3],u=+v[a+(w<<4)+8>>3],R=t+2|0,l=+v[a+(((R|0)==(c|0)?0:R)<<4)+8>>3],i<n&&(v[k>>3]=i,n=i),u<f&&(v[y>>3]=u,f=u),i>d?v[r>>3]=i:i=d,u>s&&(v[D>>3]=u,s=u),m=u>0&u<m?u:m,h=u<0&u>h?u:h,o=o|+zA(+(u-l))>3.141592653589793,t=w+1|0,(t|0)!=(c|0);)R=w,d=i,w=t,t=R;o&&(v[D>>3]=h,v[y>>3]=m)}}else A[r>>2]=0,A[r+4>>2]=0,A[r+8>>2]=0,A[r+12>>2]=0,A[r+16>>2]=0,A[r+20>>2]=0,A[r+24>>2]=0,A[r+28>>2]=0;if(R=e+8|0,t=A[R>>2]|0,!((t|0)<=0)){Q=e+12|0,S=0;do if(a=A[Q>>2]|0,o=S,S=S+1|0,y=r+(S<<5)|0,D=A[a+(o<<3)>>2]|0,D){if(w=r+(S<<5)+8|0,v[w>>3]=17976931348623157e292,e=r+(S<<5)+24|0,v[e>>3]=17976931348623157e292,v[y>>3]=-17976931348623157e292,E=r+(S<<5)+16|0,v[E>>3]=-17976931348623157e292,(D|0)>0){for(c=A[a+(o<<3)+4>>2]|0,m=17976931348623157e292,h=-17976931348623157e292,a=0,o=-1,k=0,n=17976931348623157e292,f=17976931348623157e292,u=-17976931348623157e292,s=-17976931348623157e292;i=+v[c+(k<<4)>>3],d=+v[c+(k<<4)+8>>3],o=o+2|0,l=+v[c+(((o|0)==(D|0)?0:o)<<4)+8>>3],i<n&&(v[w>>3]=i,n=i),d<f&&(v[e>>3]=d,f=d),i>u?v[y>>3]=i:i=u,d>s&&(v[E>>3]=d,s=d),m=d>0&d<m?d:m,h=d<0&d>h?d:h,a=a|+zA(+(d-l))>3.141592653589793,o=k+1|0,(o|0)!=(D|0);)P=k,k=o,u=i,o=P;a&&(v[E>>3]=h,v[e>>3]=m)}}else A[y>>2]=0,A[y+4>>2]=0,A[y+8>>2]=0,A[y+12>>2]=0,A[y+16>>2]=0,A[y+20>>2]=0,A[y+24>>2]=0,A[y+28>>2]=0,t=A[R>>2]|0;while((S|0)<(t|0))}}function br(e,r,t){e=e|0,r=r|0,t=t|0;var o=0,a=0,i=0;if(!(p0(e,r,t)|0))return a=0,a|0;if(a=e+8|0,(A[a>>2]|0)<=0)return a=1,a|0;for(o=e+12|0,e=0;;){if(i=e,e=e+1|0,p0((A[o>>2]|0)+(i<<3)|0,r+(e<<5)|0,t)|0){e=0,o=6;break}if((e|0)>=(A[a>>2]|0)){e=1,o=6;break}}return(o|0)==6?e|0:0}function la(e,r,t,o){e=e|0,r=r|0,t=t|0,o=o|0;var a=0,i=0,s=0,l=0,n=0,f=0,u=0;if(f=g,g=g+16|0,l=f,s=t+8|0,!(p0(e,r,s)|0))return n=0,g=f,n|0;n=e+8|0;A:do if((A[n>>2]|0)>0){for(i=e+12|0,a=0;;){if(u=a,a=a+1|0,p0((A[i>>2]|0)+(u<<3)|0,r+(a<<5)|0,s)|0){a=0;break}if((a|0)>=(A[n>>2]|0))break A}return g=f,a|0}while(!1);if(B0(e,r,t,o)|0)return u=0,g=f,u|0;A[l>>2]=A[t>>2],A[l+4>>2]=s,a=A[n>>2]|0;A:do if((a|0)>0)for(e=e+12|0,s=0,i=a;;){if(a=A[e>>2]|0,(A[a+(s<<3)>>2]|0)>0){if(p0(l,o,A[a+(s<<3)+4>>2]|0)|0){a=0;break A}if(a=s+1|0,B0((A[e>>2]|0)+(s<<3)|0,r+(a<<5)|0,t,o)|0){a=0;break A}i=A[n>>2]|0}else a=s+1|0;if((a|0)<(i|0))s=a;else{a=1;break}}else a=1;while(!1);return u=a,g=f,u|0}function B0(e,r,t,o){e=e|0,r=r|0,t=t|0,o=o|0;var a=0,i=0,s=0,l=0,n=0,f=0,u=0,d=0,m=0,h=0,c=0,k=0,y=0,D=0,w=0,E=0,S=0,Q=0,R=0,P=0,M=0;if(R=g,g=g+176|0,w=R+172|0,a=R+168|0,E=R,!(or(r,o)|0))return e=0,g=R,e|0;if(wi(r,o,w,a),me(E|0,t|0,168)|0,(A[t>>2]|0)>0){r=0;do P=E+8+(r<<4)+8|0,D=+se(+v[P>>3],A[a>>2]|0),v[P>>3]=D,r=r+1|0;while((r|0)<(A[t>>2]|0))}k=+v[o>>3],y=+v[o+8>>3],D=+se(+v[o+16>>3],A[a>>2]|0),h=+se(+v[o+24>>3],A[a>>2]|0);A:do if((A[e>>2]|0)>0){if(o=e+4|0,a=A[E>>2]|0,(a|0)<=0){for(r=0;;)if(r=r+1|0,(r|0)>=(A[e>>2]|0)){r=0;break A}}for(t=0;;){if(r=A[o>>2]|0,m=+v[r+(t<<4)>>3],c=+se(+v[r+(t<<4)+8>>3],A[w>>2]|0),r=A[o>>2]|0,t=t+1|0,P=(t|0)%(A[e>>2]|0)|0,i=+v[r+(P<<4)>>3],s=+se(+v[r+(P<<4)+8>>3],A[w>>2]|0),!(m>=k)|!(i>=k)&&!(m<=y)|!(i<=y)&&!(c<=h)|!(s<=h)&&!(c>=D)|!(s>=D)){d=i-m,f=s-c,r=0;do if(M=r,r=r+1|0,P=(r|0)==(a|0)?0:r,i=+v[E+8+(M<<4)+8>>3],s=+v[E+8+(P<<4)+8>>3]-i,l=+v[E+8+(M<<4)>>3],n=+v[E+8+(P<<4)>>3]-l,u=d*s-f*n,u!=0&&(S=c-i,Q=m-l,n=(S*n-s*Q)/u,!(n<0|n>1))&&(u=(d*S-f*Q)/u,u>=0&u<=1)){r=1;break A}while((r|0)<(a|0))}if((t|0)>=(A[e>>2]|0)){r=0;break}}}else r=0;while(!1);return M=r,g=R,M|0}function na(e,r,t,o){e=e|0,r=r|0,t=t|0,o=o|0;var a=0,i=0,s=0;if(B0(e,r,t,o)|0)return i=1,i|0;if(i=e+8|0,(A[i>>2]|0)<=0)return i=0,i|0;for(a=e+12|0,e=0;;){if(s=e,e=e+1|0,B0((A[a>>2]|0)+(s<<3)|0,r+(e<<5)|0,t,o)|0){e=1,a=6;break}if((e|0)>=(A[i>>2]|0)){e=0,a=6;break}}return(a|0)==6?e|0:0}function ds(){return 8}function ps(){return 16}function ms(){return 168}function hs(){return 8}function cs(){return 16}function gs(){return 12}function xs(){return 8}function vs(e){return e=e|0,+(+((A[e>>2]|0)>>>0)+4294967296*+(A[e+4>>2]|0))}function ws(e){e=e|0;var r=0,t=0;return t=+v[e>>3],r=+v[e+8>>3],+ +RA(+(t*t+r*r))}function fa(e,r,t,o,a){e=e|0,r=r|0,t=t|0,o=o|0,a=a|0;var i=0,s=0,l=0,n=0,f=0,u=0,d=0,m=0;f=+v[e>>3],n=+v[r>>3]-f,l=+v[e+8>>3],s=+v[r+8>>3]-l,d=+v[t>>3],i=+v[o>>3]-d,m=+v[t+8>>3],u=+v[o+8>>3]-m,i=(i*(l-m)-(f-d)*u)/(n*u-s*i),v[a>>3]=f+n*i,v[a+8>>3]=l+s*i}function ua(e,r){return e=e|0,r=r|0,+zA(+(+v[e>>3]-+v[r>>3]))<11920928955078125e-23?(r=+zA(+(+v[e+8>>3]-+v[r+8>>3]))<11920928955078125e-23,r|0):(r=0,r|0)}function ks(e,r,t){e=e|0,r=r|0,t=t|0;var o=0,a=0,i=0;if(i=g,g=g+16|0,a=i,o=BA(e,r)|0,(t+-1|0)>>>0>5||(o=(o|0)!=0,(t|0)==1&o))return a=-1,g=i,a|0;do if(h0(e,r,a)|0)o=-1;else if(o){o=((A[26416+(t<<2)>>2]|0)+5-(A[a>>2]|0)|0)%5|0;break}else{o=((A[26448+(t<<2)>>2]|0)+6-(A[a>>2]|0)|0)%6|0;break}while(!1);return a=o,g=i,a|0}function h0(e,r,t){e=e|0,r=r|0,t=t|0;var o=0,a=0,i=0,s=0,l=0,n=0,f=0,u=0;if(u=g,g=g+32|0,l=u+16|0,n=u,o=We(e,r,l)|0,o|0)return t=o,g=u,t|0;i=Jt(e,r)|0,f=oe(e,r)|0,pi(i,n),o=mi(i,A[l>>2]|0)|0;do if(TA(i)|0){do switch(i|0){case 4:{a=0;break}case 14:{a=1;break}case 24:{a=2;break}case 38:{a=3;break}case 49:{a=4;break}case 58:{a=5;break}case 63:{a=6;break}case 72:{a=7;break}case 83:{a=8;break}case 97:{a=9;break}case 107:{a=10;break}case 117:{a=11;break}default:cA(27634,27636,75,27645)}while(!1);if(s=A[26480+(a*24|0)+8>>2]|0,r=A[26480+(a*24|0)+16>>2]|0,e=A[l>>2]|0,(e|0)!=(A[n>>2]|0)&&(n=rr(i)|0,e=A[l>>2]|0,n|(e|0)==(r|0)&&(o=(o+1|0)%6|0)),(f|0)==3&(e|0)==(r|0)){o=(o+5|0)%6|0;break}(f|0)==5&(e|0)==(s|0)&&(o=(o+1|0)%6|0)}while(!1);return A[t>>2]=o,t=0,g=u,t|0}function ue(e,r,t,o){e=e|0,r=r|0,t=t|0,o=o|0;var a=0,i=0,s=0,l=0,n=0,f=0,u=0,d=0,m=0,h=0,c=0,k=0,y=0,D=0,w=0,E=0;if(E=g,g=g+32|0,w=E+24|0,y=E+20|0,c=E+8|0,h=E+16|0,m=E,n=(BA(e,r)|0)==0,n=n?6:5,u=I(e|0,r|0,52)|0,x()|0,u=u&15,n>>>0<=t>>>0)return o=2,g=E,o|0;d=(u|0)==0,!d&&(k=N(7,0,(u^15)*3|0)|0,(k&e|0)==0&((x()|0)&r|0)==0)?a=t:i=4;A:do if((i|0)==4){if(a=(BA(e,r)|0)!=0,((a?4:5)|0)<(t|0)||h0(e,r,w)|0||(i=(A[w>>2]|0)+t|0,a?a=26768+(((i|0)%5|0)<<2)|0:a=26800+(((i|0)%6|0)<<2)|0,k=A[a>>2]|0,(k|0)==7))return o=1,g=E,o|0;A[y>>2]=0,a=NA(e,r,k,y,c)|0;do if(!a){if(l=c,f=A[l>>2]|0,l=A[l+4>>2]|0,s=l>>>0<r>>>0|(l|0)==(r|0)&f>>>0<e>>>0,i=s?f:e,s=s?l:r,!d&&(d=N(7,0,(u^15)*3|0)|0,(f&d|0)==0&(l&(x()|0)|0)==0))a=t;else{if(l=(t+-1+n|0)%(n|0)|0,a=BA(e,r)|0,(l|0)<0&&cA(27634,27636,248,27661),n=(a|0)!=0,((n?4:5)|0)<(l|0)&&cA(27634,27636,248,27661),h0(e,r,w)|0&&cA(27634,27636,248,27661),a=(A[w>>2]|0)+l|0,n?a=26768+(((a|0)%5|0)<<2)|0:a=26800+(((a|0)%6|0)<<2)|0,l=A[a>>2]|0,(l|0)==7&&cA(27634,27636,248,27661),A[h>>2]=0,a=NA(e,r,l,h,m)|0,a|0)break;f=m,n=A[f>>2]|0,f=A[f+4>>2]|0;do if(f>>>0<s>>>0|(f|0)==(s|0)&n>>>0<i>>>0){if(BA(n,f)|0?i=k0(n,f,e,r)|0:i=A[26864+((((A[h>>2]|0)+(A[26832+(l<<2)>>2]|0)|0)%6|0)<<2)>>2]|0,a=BA(n,f)|0,(i+-1|0)>>>0>5){a=-1,i=n,s=f;break}if(a=(a|0)!=0,(i|0)==1&a){a=-1,i=n,s=f;break}do if(h0(n,f,w)|0)a=-1;else if(a){a=((A[26416+(i<<2)>>2]|0)+5-(A[w>>2]|0)|0)%5|0;break}else{a=((A[26448+(i<<2)>>2]|0)+6-(A[w>>2]|0)|0)%6|0;break}while(!1);i=n,s=f}else a=t;while(!1);l=c,f=A[l>>2]|0,l=A[l+4>>2]|0}if((i|0)==(f|0)&(s|0)==(l|0)){if(n=(BA(f,l)|0)!=0,n?e=k0(f,l,e,r)|0:e=A[26864+((((A[y>>2]|0)+(A[26832+(k<<2)>>2]|0)|0)%6|0)<<2)>>2]|0,a=BA(f,l)|0,(e+-1|0)>>>0<=5&&(D=(a|0)!=0,!((e|0)==1&D)))do if(h0(f,l,w)|0)a=-1;else if(D){a=((A[26416+(e<<2)>>2]|0)+5-(A[w>>2]|0)|0)%5|0;break}else{a=((A[26448+(e<<2)>>2]|0)+6-(A[w>>2]|0)|0)%6|0;break}while(!1);else a=-1;a=a+1|0,a=(a|0)==6|n&(a|0)==5?0:a}r=s,e=i;break A}while(!1);return o=a,g=E,o|0}while(!1);return D=N(a|0,0,56)|0,w=x()|0|r&-2130706433|536870912,A[o>>2]=D|e,A[o+4>>2]=w,o=0,g=E,o|0}function bs(e,r,t){e=e|0,r=r|0,t=t|0;var o=0,a=0,i=0;return i=(BA(e,r)|0)==0,o=ue(e,r,0,t)|0,a=(o|0)==0,i?!a||(o=ue(e,r,1,t+8|0)|0,o|0)||(o=ue(e,r,2,t+16|0)|0,o|0)||(o=ue(e,r,3,t+24|0)|0,o|0)||(o=ue(e,r,4,t+32|0)|0,o)?(i=o,i|0):ue(e,r,5,t+40|0)|0:!a||(o=ue(e,r,1,t+8|0)|0,o|0)||(o=ue(e,r,2,t+16|0)|0,o|0)||(o=ue(e,r,3,t+24|0)|0,o|0)||(o=ue(e,r,4,t+32|0)|0,o|0)?(i=o,i|0):(i=t+40|0,A[i>>2]=0,A[i+4>>2]=0,i=0,i|0)}function ys(e,r,t){e=e|0,r=r|0,t=t|0;var o=0,a=0,i=0,s=0,l=0,n=0;return n=g,g=g+192|0,a=n,i=n+168|0,s=I(e|0,r|0,56)|0,x()|0,s=s&7,l=r&-2130706433|134217728,o=We(e,l,i)|0,o|0?(l=o,g=n,l|0):(r=I(e|0,r|0,52)|0,x()|0,r=r&15,BA(e,l)|0?sr(i,r,s,1,a):lr(i,r,s,1,a),l=a+8|0,A[t>>2]=A[l>>2],A[t+4>>2]=A[l+4>>2],A[t+8>>2]=A[l+8>>2],A[t+12>>2]=A[l+12>>2],l=0,g=n,l|0)}function da(e,r){e=e|0,r=r|0;var t=0,o=0,a=0,i=0;return a=g,g=g+16|0,t=a,!(!0&(r&2013265920|0)==536870912)||(o=r&-2130706433|134217728,!(y0(e,o)|0))?(o=0,g=a,o|0):(i=I(e|0,r|0,56)|0,x()|0,i=(ue(e,o,i&7,t)|0)==0,o=t,o=i&((A[o>>2]|0)==(e|0)?(A[o+4>>2]|0)==(r|0):0)&1,g=a,o|0)}function pa(){return 27680}function D0(e,r,t,o){e=e|0,r=r|0,t=t|0,o=o|0;var a=0,i=0,s=0,l=0,n=0,f=0,u=0,d=0,m=0;d=g,g=g+208|0,n=d,f=d+192|0,s=ae(t,r)|0,l=f,A[l>>2]=1,A[l+4>>2]=0;A:do if(s|0){for(l=0-t|0,A[n+4>>2]=t,A[n>>2]=t,a=2,r=t,i=t;r=r+t+i|0,A[n+(a<<2)>>2]=r,r>>>0<s>>>0;)m=i,a=a+1|0,i=r,r=m;if(i=e+s+l|0,i>>>0>e>>>0){s=i,a=1,r=1;do{do if((r&3|0)!=3)if(r=a+-1|0,(A[n+(r<<2)>>2]|0)>>>0<(s-e|0)>>>0?yr(e,t,o,a,n):E0(e,t,o,f,a,0,n),(a|0)==1){P0(f,1),a=0;break}else{P0(f,r),a=1;break}else yr(e,t,o,a,n),M0(f,2),a=a+2|0;while(!1);r=A[f>>2]|1,A[f>>2]=r,e=e+t|0}while(e>>>0<i>>>0)}else a=1,r=1;for(E0(e,t,o,f,a,0,n),i=f+4|0;;){if((a|0)==1&(r|0)==1)if(A[i>>2]|0)u=19;else break A;else(a|0)<2?u=19:(P0(f,2),m=a+-2|0,A[f>>2]=A[f>>2]^7,M0(f,1),E0(e+(0-(A[n+(m<<2)>>2]|0))+l|0,t,o,f,a+-1|0,1,n),P0(f,1),r=A[f>>2]|1,A[f>>2]=r,e=e+l|0,E0(e,t,o,f,m,1,n),a=m);(u|0)==19&&(u=0,r=ma(f)|0,M0(f,r),e=e+l|0,a=r+a|0,r=A[f>>2]|0)}}while(!1);g=d}function yr(e,r,t,o,a){e=e|0,r=r|0,t=t|0,o=o|0,a=a|0;var i=0,s=0,l=0,n=0,f=0,u=0,d=0;d=g,g=g+240|0,u=d,A[u>>2]=e;A:do if((o|0)>1)for(f=0-r|0,l=e,i=o,o=1,s=e;;){if(l=l+f|0,n=i+-2|0,e=l+(0-(A[a+(n<<2)>>2]|0))|0,(Te[t&3](s,e)|0)>-1&&(Te[t&3](s,l)|0)>-1||(s=u+(o<<2)|0,(Te[t&3](e,l)|0)>-1?(A[s>>2]=e,i=i+-1|0):(A[s>>2]=l,e=l,i=n),o=o+1|0,(i|0)<=1))break A;l=e,s=A[u>>2]|0}else o=1;while(!1);ca(r,u,o),g=d}function M0(e,r){e=e|0,r=r|0;var t=0,o=0,a=0;a=e+4|0,r>>>0>31?(o=A[a>>2]|0,A[e>>2]=o,A[a>>2]=0,r=r+-32|0,t=0):(t=A[a>>2]|0,o=A[e>>2]|0),A[e>>2]=t<<32-r|o>>>r,A[a>>2]=t>>>r}function E0(e,r,t,o,a,i,s){e=e|0,r=r|0,t=t|0,o=o|0,a=a|0,i=i|0,s=s|0;var l=0,n=0,f=0,u=0,d=0,m=0,h=0,c=0;h=g,g=g+240|0,d=h+232|0,m=h,c=A[o>>2]|0,A[d>>2]=c,n=A[o+4>>2]|0,f=d+4|0,A[f>>2]=n,A[m>>2]=e;A:do if((c|0)!=1|(n|0)!=0&&(u=0-r|0,l=e+(0-(A[s+(a<<2)>>2]|0))|0,(Te[t&3](l,e)|0)>=1))for(o=1,i=(i|0)==0,n=l;;){if(i&(a|0)>1){if(i=e+u|0,l=A[s+(a+-2<<2)>>2]|0,(Te[t&3](i,n)|0)>-1){l=10;break A}if((Te[t&3](i+(0-l)|0,n)|0)>-1){l=10;break A}}if(i=o+1|0,A[m+(o<<2)>>2]=n,c=ma(d)|0,M0(d,c),a=c+a|0,!((A[d>>2]|0)!=1|(A[f>>2]|0)!=0)){o=i,e=n,l=10;break A}if(e=n+(0-(A[s+(a<<2)>>2]|0))|0,(Te[t&3](e,A[m>>2]|0)|0)<1){e=n,o=i,i=0,l=9;break}else c=n,o=i,i=1,n=e,e=c}else o=1,l=9;while(!1);(l|0)==9&&(i|0)==0&&(l=10),(l|0)==10&&(ca(r,m,o),yr(e,r,t,a,s)),g=h}function P0(e,r){e=e|0,r=r|0;var t=0,o=0,a=0;a=e+4|0,r>>>0>31?(o=A[e>>2]|0,A[a>>2]=o,A[e>>2]=0,r=r+-32|0,t=0):(t=A[e>>2]|0,o=A[a>>2]|0),A[a>>2]=t>>>(32-r|0)|o<<r,A[e>>2]=t<<r}function ma(e){e=e|0;var r=0;return r=ha((A[e>>2]|0)+-1|0)|0,r?r|0:(r=ha(A[e+4>>2]|0)|0,((r|0)==0?0:r+32|0)|0)}function ha(e){e=e|0;var r=0;if(e)if(e&1)e=0;else for(r=e,e=0;e=e+1|0,!(r&2);)r=r>>>1;else e=32;return e|0}function ca(e,r,t){e=e|0,r=r|0,t=t|0;var o=0,a=0,i=0,s=0,l=0;s=g,g=g+256|0,o=s;A:do if((t|0)>=2&&(i=r+(t<<2)|0,A[i>>2]=o,e|0))for(;;){a=e>>>0<256?e:256,me(o|0,A[r>>2]|0,a|0)|0,o=0;do l=r+(o<<2)|0,o=o+1|0,me(A[l>>2]|0,A[r+(o<<2)>>2]|0,a|0)|0,A[l>>2]=(A[l>>2]|0)+a;while((o|0)!=(t|0));if(e=e-a|0,!e)break A;o=A[i>>2]|0}while(!1);g=s}function ge(e){return e=+e,~~+ka(+e)|0}function QA(e){e=e|0;var r=0,t=0,o=0,a=0,i=0,s=0,l=0,n=0,f=0,u=0,d=0,m=0,h=0,c=0,k=0,y=0,D=0,w=0,E=0,S=0,Q=0;Q=g,g=g+16|0,m=Q;do if(e>>>0<245){if(f=e>>>0<11?16:e+11&-8,e=f>>>3,d=A[6921]|0,t=d>>>e,t&3|0)return r=(t&1^1)+e|0,e=27724+(r<<1<<2)|0,t=e+8|0,o=A[t>>2]|0,a=o+8|0,i=A[a>>2]|0,(i|0)==(e|0)?A[6921]=d&~(1<<r):(A[i+12>>2]=e,A[t>>2]=i),S=r<<3,A[o+4>>2]=S|3,S=o+S+4|0,A[S>>2]=A[S>>2]|1,S=a,g=Q,S|0;if(u=A[6923]|0,f>>>0>u>>>0){if(t|0)return r=2<<e,r=t<<e&(r|0-r),r=(r&0-r)+-1|0,l=r>>>12&16,r=r>>>l,t=r>>>5&8,r=r>>>t,i=r>>>2&4,r=r>>>i,e=r>>>1&2,r=r>>>e,o=r>>>1&1,o=(t|l|i|e|o)+(r>>>o)|0,r=27724+(o<<1<<2)|0,e=r+8|0,i=A[e>>2]|0,l=i+8|0,t=A[l>>2]|0,(t|0)==(r|0)?(e=d&~(1<<o),A[6921]=e):(A[t+12>>2]=r,A[e>>2]=t,e=d),S=o<<3,s=S-f|0,A[i+4>>2]=f|3,a=i+f|0,A[a+4>>2]=s|1,A[i+S>>2]=s,u|0&&(o=A[6926]|0,r=u>>>3,t=27724+(r<<1<<2)|0,r=1<<r,e&r?(e=t+8|0,r=A[e>>2]|0):(A[6921]=e|r,r=t,e=t+8|0),A[e>>2]=o,A[r+12>>2]=o,A[o+8>>2]=r,A[o+12>>2]=t),A[6923]=s,A[6926]=a,S=l,g=Q,S|0;if(i=A[6922]|0,i){for(t=(i&0-i)+-1|0,a=t>>>12&16,t=t>>>a,o=t>>>5&8,t=t>>>o,s=t>>>2&4,t=t>>>s,l=t>>>1&2,t=t>>>l,n=t>>>1&1,n=A[27988+((o|a|s|l|n)+(t>>>n)<<2)>>2]|0,t=n,l=n,n=(A[n+4>>2]&-8)-f|0;e=A[t+16>>2]|0,!(!e&&(e=A[t+20>>2]|0,!e));)s=(A[e+4>>2]&-8)-f|0,a=s>>>0<n>>>0,t=e,l=a?e:l,n=a?s:n;if(s=l+f|0,s>>>0>l>>>0){a=A[l+24>>2]|0,r=A[l+12>>2]|0;do if((r|0)==(l|0)){if(e=l+20|0,r=A[e>>2]|0,!r&&(e=l+16|0,r=A[e>>2]|0,!r)){t=0;break}for(;;)if(o=r+20|0,t=A[o>>2]|0,t)r=t,e=o;else if(o=r+16|0,t=A[o>>2]|0,t)r=t,e=o;else break;A[e>>2]=0,t=r}else t=A[l+8>>2]|0,A[t+12>>2]=r,A[r+8>>2]=t,t=r;while(!1);do if(a|0){if(r=A[l+28>>2]|0,e=27988+(r<<2)|0,(l|0)==(A[e>>2]|0)){if(A[e>>2]=t,!t){A[6922]=i&~(1<<r);break}}else if(S=a+16|0,A[((A[S>>2]|0)==(l|0)?S:a+20|0)>>2]=t,!t)break;A[t+24>>2]=a,r=A[l+16>>2]|0,r|0&&(A[t+16>>2]=r,A[r+24>>2]=t),r=A[l+20>>2]|0,r|0&&(A[t+20>>2]=r,A[r+24>>2]=t)}while(!1);return n>>>0<16?(S=n+f|0,A[l+4>>2]=S|3,S=l+S+4|0,A[S>>2]=A[S>>2]|1):(A[l+4>>2]=f|3,A[s+4>>2]=n|1,A[s+n>>2]=n,u|0&&(o=A[6926]|0,r=u>>>3,t=27724+(r<<1<<2)|0,r=1<<r,r&d?(e=t+8|0,r=A[e>>2]|0):(A[6921]=r|d,r=t,e=t+8|0),A[e>>2]=o,A[r+12>>2]=o,A[o+8>>2]=r,A[o+12>>2]=t),A[6923]=n,A[6926]=s),S=l+8|0,g=Q,S|0}else d=f}else d=f}else d=f}else if(e>>>0<=4294967231)if(e=e+11|0,f=e&-8,o=A[6922]|0,o){a=0-f|0,e=e>>>8,e?f>>>0>16777215?n=31:(d=(e+1048320|0)>>>16&8,k=e<<d,l=(k+520192|0)>>>16&4,k=k<<l,n=(k+245760|0)>>>16&2,n=14-(l|d|n)+(k<<n>>>15)|0,n=f>>>(n+7|0)&1|n<<1):n=0,t=A[27988+(n<<2)>>2]|0;A:do if(!t)t=0,e=0,k=61;else for(e=0,l=f<<((n|0)==31?0:25-(n>>>1)|0),i=0;;){if(s=(A[t+4>>2]&-8)-f|0,s>>>0<a>>>0)if(s)e=t,a=s;else{e=t,a=0,k=65;break A}if(k=A[t+20>>2]|0,t=A[t+16+(l>>>31<<2)>>2]|0,i=(k|0)==0|(k|0)==(t|0)?i:k,t)l=l<<1;else{t=i,k=61;break}}while(!1);if((k|0)==61){if((t|0)==0&(e|0)==0){if(e=2<<n,e=(e|0-e)&o,!e){d=f;break}d=(e&0-e)+-1|0,s=d>>>12&16,d=d>>>s,i=d>>>5&8,d=d>>>i,l=d>>>2&4,d=d>>>l,n=d>>>1&2,d=d>>>n,t=d>>>1&1,e=0,t=A[27988+((i|s|l|n|t)+(d>>>t)<<2)>>2]|0}t?k=65:(l=e,s=a)}if((k|0)==65)for(i=t;;)if(d=(A[i+4>>2]&-8)-f|0,t=d>>>0<a>>>0,a=t?d:a,e=t?i:e,t=A[i+16>>2]|0,t||(t=A[i+20>>2]|0),t)i=t;else{l=e,s=a;break}if((l|0)!=0&&s>>>0<((A[6923]|0)-f|0)>>>0&&(u=l+f|0,u>>>0>l>>>0)){i=A[l+24>>2]|0,r=A[l+12>>2]|0;do if((r|0)==(l|0)){if(e=l+20|0,r=A[e>>2]|0,!r&&(e=l+16|0,r=A[e>>2]|0,!r)){r=0;break}for(;;)if(a=r+20|0,t=A[a>>2]|0,t)r=t,e=a;else if(a=r+16|0,t=A[a>>2]|0,t)r=t,e=a;else break;A[e>>2]=0}else S=A[l+8>>2]|0,A[S+12>>2]=r,A[r+8>>2]=S;while(!1);do if(i){if(e=A[l+28>>2]|0,t=27988+(e<<2)|0,(l|0)==(A[t>>2]|0)){if(A[t>>2]=r,!r){o=o&~(1<<e),A[6922]=o;break}}else if(S=i+16|0,A[((A[S>>2]|0)==(l|0)?S:i+20|0)>>2]=r,!r)break;A[r+24>>2]=i,e=A[l+16>>2]|0,e|0&&(A[r+16>>2]=e,A[e+24>>2]=r),e=A[l+20>>2]|0,e&&(A[r+20>>2]=e,A[e+24>>2]=r)}while(!1);A:do if(s>>>0<16)S=s+f|0,A[l+4>>2]=S|3,S=l+S+4|0,A[S>>2]=A[S>>2]|1;else{if(A[l+4>>2]=f|3,A[u+4>>2]=s|1,A[u+s>>2]=s,r=s>>>3,s>>>0<256){t=27724+(r<<1<<2)|0,e=A[6921]|0,r=1<<r,e&r?(e=t+8|0,r=A[e>>2]|0):(A[6921]=e|r,r=t,e=t+8|0),A[e>>2]=u,A[r+12>>2]=u,A[u+8>>2]=r,A[u+12>>2]=t;break}if(r=s>>>8,r?s>>>0>16777215?t=31:(E=(r+1048320|0)>>>16&8,S=r<<E,w=(S+520192|0)>>>16&4,S=S<<w,t=(S+245760|0)>>>16&2,t=14-(w|E|t)+(S<<t>>>15)|0,t=s>>>(t+7|0)&1|t<<1):t=0,r=27988+(t<<2)|0,A[u+28>>2]=t,e=u+16|0,A[e+4>>2]=0,A[e>>2]=0,e=1<<t,!(o&e)){A[6922]=o|e,A[r>>2]=u,A[u+24>>2]=r,A[u+12>>2]=u,A[u+8>>2]=u;break}r=A[r>>2]|0;e:do if((A[r+4>>2]&-8|0)!=(s|0)){for(o=s<<((t|0)==31?0:25-(t>>>1)|0);t=r+16+(o>>>31<<2)|0,e=A[t>>2]|0,!!e;)if((A[e+4>>2]&-8|0)==(s|0)){r=e;break e}else o=o<<1,r=e;A[t>>2]=u,A[u+24>>2]=r,A[u+12>>2]=u,A[u+8>>2]=u;break A}while(!1);E=r+8|0,S=A[E>>2]|0,A[S+12>>2]=u,A[E>>2]=u,A[u+8>>2]=S,A[u+12>>2]=r,A[u+24>>2]=0}while(!1);return S=l+8|0,g=Q,S|0}else d=f}else d=f;else d=-1;while(!1);if(t=A[6923]|0,t>>>0>=d>>>0)return r=t-d|0,e=A[6926]|0,r>>>0>15?(S=e+d|0,A[6926]=S,A[6923]=r,A[S+4>>2]=r|1,A[e+t>>2]=r,A[e+4>>2]=d|3):(A[6923]=0,A[6926]=0,A[e+4>>2]=t|3,S=e+t+4|0,A[S>>2]=A[S>>2]|1),S=e+8|0,g=Q,S|0;if(s=A[6924]|0,s>>>0>d>>>0)return w=s-d|0,A[6924]=w,S=A[6927]|0,E=S+d|0,A[6927]=E,A[E+4>>2]=w|1,A[S+4>>2]=d|3,S=S+8|0,g=Q,S|0;if(A[7039]|0?e=A[7041]|0:(A[7041]=4096,A[7040]=4096,A[7042]=-1,A[7043]=-1,A[7044]=0,A[7032]=0,A[7039]=m&-16^1431655768,e=4096),l=d+48|0,n=d+47|0,i=e+n|0,a=0-e|0,f=i&a,f>>>0<=d>>>0||(e=A[7031]|0,e|0&&(u=A[7029]|0,m=u+f|0,m>>>0<=u>>>0|m>>>0>e>>>0)))return S=0,g=Q,S|0;A:do if(A[7032]&4)r=0,k=143;else{t=A[6927]|0;e:do if(t){for(o=28132;m=A[o>>2]|0,!(m>>>0<=t>>>0&&(m+(A[o+4>>2]|0)|0)>>>0>t>>>0);)if(e=A[o+8>>2]|0,e)o=e;else{k=128;break e}if(r=i-s&a,r>>>0<2147483647)if(e=Le(r|0)|0,(e|0)==((A[o>>2]|0)+(A[o+4>>2]|0)|0)){if((e|0)!=-1){s=r,i=e,k=145;break A}}else o=e,k=136;else r=0}else k=128;while(!1);do if((k|0)==128)if(t=Le(0)|0,(t|0)!=-1&&(r=t,h=A[7040]|0,c=h+-1|0,r=((c&r|0)==0?0:(c+r&0-h)-r|0)+f|0,h=A[7029]|0,c=r+h|0,r>>>0>d>>>0&r>>>0<2147483647)){if(m=A[7031]|0,m|0&&c>>>0<=h>>>0|c>>>0>m>>>0){r=0;break}if(e=Le(r|0)|0,(e|0)==(t|0)){s=r,i=t,k=145;break A}else o=e,k=136}else r=0;while(!1);do if((k|0)==136){if(t=0-r|0,!(l>>>0>r>>>0&(r>>>0<2147483647&(o|0)!=-1)))if((o|0)==-1){r=0;break}else{s=r,i=o,k=145;break A}if(e=A[7041]|0,e=n-r+e&0-e,e>>>0>=2147483647){s=r,i=o,k=145;break A}if((Le(e|0)|0)==-1){Le(t|0)|0,r=0;break}else{s=e+r|0,i=o,k=145;break A}}while(!1);A[7032]=A[7032]|4,k=143}while(!1);if((k|0)==143&&f>>>0<2147483647&&(w=Le(f|0)|0,c=Le(0)|0,y=c-w|0,D=y>>>0>(d+40|0)>>>0,!((w|0)==-1|D^1|w>>>0<c>>>0&((w|0)!=-1&(c|0)!=-1)^1))&&(s=D?y:r,i=w,k=145),(k|0)==145){r=(A[7029]|0)+s|0,A[7029]=r,r>>>0>(A[7030]|0)>>>0&&(A[7030]=r),n=A[6927]|0;A:do if(n){for(r=28132;;){if(e=A[r>>2]|0,t=A[r+4>>2]|0,(i|0)==(e+t|0)){k=154;break}if(o=A[r+8>>2]|0,o)r=o;else break}if((k|0)==154&&(E=r+4|0,(A[r+12>>2]&8|0)==0)&&i>>>0>n>>>0&e>>>0<=n>>>0){A[E>>2]=t+s,S=(A[6924]|0)+s|0,w=n+8|0,w=(w&7|0)==0?0:0-w&7,E=n+w|0,w=S-w|0,A[6927]=E,A[6924]=w,A[E+4>>2]=w|1,A[n+S+4>>2]=40,A[6928]=A[7043];break}for(i>>>0<(A[6925]|0)>>>0&&(A[6925]=i),t=i+s|0,r=28132;;){if((A[r>>2]|0)==(t|0)){k=162;break}if(e=A[r+8>>2]|0,e)r=e;else break}if((k|0)==162&&(A[r+12>>2]&8|0)==0){A[r>>2]=i,u=r+4|0,A[u>>2]=(A[u>>2]|0)+s,u=i+8|0,u=i+((u&7|0)==0?0:0-u&7)|0,r=t+8|0,r=t+((r&7|0)==0?0:0-r&7)|0,f=u+d|0,l=r-u-d|0,A[u+4>>2]=d|3;e:do if((n|0)==(r|0))S=(A[6924]|0)+l|0,A[6924]=S,A[6927]=f,A[f+4>>2]=S|1;else{if((A[6926]|0)==(r|0)){S=(A[6923]|0)+l|0,A[6923]=S,A[6926]=f,A[f+4>>2]=S|1,A[f+S>>2]=S;break}if(e=A[r+4>>2]|0,(e&3|0)==1){s=e&-8,o=e>>>3;r:do if(e>>>0<256)if(e=A[r+8>>2]|0,t=A[r+12>>2]|0,(t|0)==(e|0)){A[6921]=A[6921]&~(1<<o);break}else{A[e+12>>2]=t,A[t+8>>2]=e;break}else{i=A[r+24>>2]|0,e=A[r+12>>2]|0;do if((e|0)==(r|0)){if(t=r+16|0,o=t+4|0,e=A[o>>2]|0,e)t=o;else if(e=A[t>>2]|0,!e){e=0;break}for(;;)if(a=e+20|0,o=A[a>>2]|0,o)e=o,t=a;else if(a=e+16|0,o=A[a>>2]|0,o)e=o,t=a;else break;A[t>>2]=0}else S=A[r+8>>2]|0,A[S+12>>2]=e,A[e+8>>2]=S;while(!1);if(!i)break;t=A[r+28>>2]|0,o=27988+(t<<2)|0;do if((A[o>>2]|0)!=(r|0)){if(S=i+16|0,A[((A[S>>2]|0)==(r|0)?S:i+20|0)>>2]=e,!e)break r}else{if(A[o>>2]=e,e|0)break;A[6922]=A[6922]&~(1<<t);break r}while(!1);if(A[e+24>>2]=i,t=r+16|0,o=A[t>>2]|0,o|0&&(A[e+16>>2]=o,A[o+24>>2]=e),t=A[t+4>>2]|0,!t)break;A[e+20>>2]=t,A[t+24>>2]=e}while(!1);r=r+s|0,a=s+l|0}else a=l;if(r=r+4|0,A[r>>2]=A[r>>2]&-2,A[f+4>>2]=a|1,A[f+a>>2]=a,r=a>>>3,a>>>0<256){t=27724+(r<<1<<2)|0,e=A[6921]|0,r=1<<r,e&r?(e=t+8|0,r=A[e>>2]|0):(A[6921]=e|r,r=t,e=t+8|0),A[e>>2]=f,A[r+12>>2]=f,A[f+8>>2]=r,A[f+12>>2]=t;break}r=a>>>8;do if(!r)o=0;else{if(a>>>0>16777215){o=31;break}E=(r+1048320|0)>>>16&8,S=r<<E,w=(S+520192|0)>>>16&4,S=S<<w,o=(S+245760|0)>>>16&2,o=14-(w|E|o)+(S<<o>>>15)|0,o=a>>>(o+7|0)&1|o<<1}while(!1);if(r=27988+(o<<2)|0,A[f+28>>2]=o,e=f+16|0,A[e+4>>2]=0,A[e>>2]=0,e=A[6922]|0,t=1<<o,!(e&t)){A[6922]=e|t,A[r>>2]=f,A[f+24>>2]=r,A[f+12>>2]=f,A[f+8>>2]=f;break}r=A[r>>2]|0;r:do if((A[r+4>>2]&-8|0)!=(a|0)){for(o=a<<((o|0)==31?0:25-(o>>>1)|0);t=r+16+(o>>>31<<2)|0,e=A[t>>2]|0,!!e;)if((A[e+4>>2]&-8|0)==(a|0)){r=e;break r}else o=o<<1,r=e;A[t>>2]=f,A[f+24>>2]=r,A[f+12>>2]=f,A[f+8>>2]=f;break e}while(!1);E=r+8|0,S=A[E>>2]|0,A[S+12>>2]=f,A[E>>2]=f,A[f+8>>2]=S,A[f+12>>2]=r,A[f+24>>2]=0}while(!1);return S=u+8|0,g=Q,S|0}for(r=28132;e=A[r>>2]|0,!(e>>>0<=n>>>0&&(S=e+(A[r+4>>2]|0)|0,S>>>0>n>>>0));)r=A[r+8>>2]|0;a=S+-47|0,e=a+8|0,e=a+((e&7|0)==0?0:0-e&7)|0,a=n+16|0,e=e>>>0<a>>>0?n:e,r=e+8|0,t=s+-40|0,w=i+8|0,w=(w&7|0)==0?0:0-w&7,E=i+w|0,w=t-w|0,A[6927]=E,A[6924]=w,A[E+4>>2]=w|1,A[i+t+4>>2]=40,A[6928]=A[7043],t=e+4|0,A[t>>2]=27,A[r>>2]=A[7033],A[r+4>>2]=A[7034],A[r+8>>2]=A[7035],A[r+12>>2]=A[7036],A[7033]=i,A[7034]=s,A[7036]=0,A[7035]=r,r=e+24|0;do E=r,r=r+4|0,A[r>>2]=7;while((E+8|0)>>>0<S>>>0);if((e|0)!=(n|0)){if(i=e-n|0,A[t>>2]=A[t>>2]&-2,A[n+4>>2]=i|1,A[e>>2]=i,r=i>>>3,i>>>0<256){t=27724+(r<<1<<2)|0,e=A[6921]|0,r=1<<r,e&r?(e=t+8|0,r=A[e>>2]|0):(A[6921]=e|r,r=t,e=t+8|0),A[e>>2]=n,A[r+12>>2]=n,A[n+8>>2]=r,A[n+12>>2]=t;break}if(r=i>>>8,r?i>>>0>16777215?o=31:(E=(r+1048320|0)>>>16&8,S=r<<E,w=(S+520192|0)>>>16&4,S=S<<w,o=(S+245760|0)>>>16&2,o=14-(w|E|o)+(S<<o>>>15)|0,o=i>>>(o+7|0)&1|o<<1):o=0,t=27988+(o<<2)|0,A[n+28>>2]=o,A[n+20>>2]=0,A[a>>2]=0,r=A[6922]|0,e=1<<o,!(r&e)){A[6922]=r|e,A[t>>2]=n,A[n+24>>2]=t,A[n+12>>2]=n,A[n+8>>2]=n;break}r=A[t>>2]|0;e:do if((A[r+4>>2]&-8|0)!=(i|0)){for(o=i<<((o|0)==31?0:25-(o>>>1)|0);t=r+16+(o>>>31<<2)|0,e=A[t>>2]|0,!!e;)if((A[e+4>>2]&-8|0)==(i|0)){r=e;break e}else o=o<<1,r=e;A[t>>2]=n,A[n+24>>2]=r,A[n+12>>2]=n,A[n+8>>2]=n;break A}while(!1);E=r+8|0,S=A[E>>2]|0,A[S+12>>2]=n,A[E>>2]=n,A[n+8>>2]=S,A[n+12>>2]=r,A[n+24>>2]=0}}else S=A[6925]|0,(S|0)==0|i>>>0<S>>>0&&(A[6925]=i),A[7033]=i,A[7034]=s,A[7036]=0,A[6930]=A[7039],A[6929]=-1,A[6934]=27724,A[6933]=27724,A[6936]=27732,A[6935]=27732,A[6938]=27740,A[6937]=27740,A[6940]=27748,A[6939]=27748,A[6942]=27756,A[6941]=27756,A[6944]=27764,A[6943]=27764,A[6946]=27772,A[6945]=27772,A[6948]=27780,A[6947]=27780,A[6950]=27788,A[6949]=27788,A[6952]=27796,A[6951]=27796,A[6954]=27804,A[6953]=27804,A[6956]=27812,A[6955]=27812,A[6958]=27820,A[6957]=27820,A[6960]=27828,A[6959]=27828,A[6962]=27836,A[6961]=27836,A[6964]=27844,A[6963]=27844,A[6966]=27852,A[6965]=27852,A[6968]=27860,A[6967]=27860,A[6970]=27868,A[6969]=27868,A[6972]=27876,A[6971]=27876,A[6974]=27884,A[6973]=27884,A[6976]=27892,A[6975]=27892,A[6978]=27900,A[6977]=27900,A[6980]=27908,A[6979]=27908,A[6982]=27916,A[6981]=27916,A[6984]=27924,A[6983]=27924,A[6986]=27932,A[6985]=27932,A[6988]=27940,A[6987]=27940,A[6990]=27948,A[6989]=27948,A[6992]=27956,A[6991]=27956,A[6994]=27964,A[6993]=27964,A[6996]=27972,A[6995]=27972,S=s+-40|0,w=i+8|0,w=(w&7|0)==0?0:0-w&7,E=i+w|0,w=S-w|0,A[6927]=E,A[6924]=w,A[E+4>>2]=w|1,A[i+S+4>>2]=40,A[6928]=A[7043];while(!1);if(r=A[6924]|0,r>>>0>d>>>0)return w=r-d|0,A[6924]=w,S=A[6927]|0,E=S+d|0,A[6927]=E,A[E+4>>2]=w|1,A[S+4>>2]=d|3,S=S+8|0,g=Q,S|0}return S=pa()|0,A[S>>2]=12,S=0,g=Q,S|0}function $(e){e=e|0;var r=0,t=0,o=0,a=0,i=0,s=0,l=0,n=0;if(e){t=e+-8|0,a=A[6925]|0,e=A[e+-4>>2]|0,r=e&-8,n=t+r|0;do if(e&1)l=t,s=t;else{if(o=A[t>>2]|0,!(e&3)||(s=t+(0-o)|0,i=o+r|0,s>>>0<a>>>0))return;if((A[6926]|0)==(s|0)){if(e=n+4|0,r=A[e>>2]|0,(r&3|0)!=3){l=s,r=i;break}A[6923]=i,A[e>>2]=r&-2,A[s+4>>2]=i|1,A[s+i>>2]=i;return}if(t=o>>>3,o>>>0<256)if(e=A[s+8>>2]|0,r=A[s+12>>2]|0,(r|0)==(e|0)){A[6921]=A[6921]&~(1<<t),l=s,r=i;break}else{A[e+12>>2]=r,A[r+8>>2]=e,l=s,r=i;break}a=A[s+24>>2]|0,e=A[s+12>>2]|0;do if((e|0)==(s|0)){if(r=s+16|0,t=r+4|0,e=A[t>>2]|0,e)r=t;else if(e=A[r>>2]|0,!e){e=0;break}for(;;)if(o=e+20|0,t=A[o>>2]|0,t)e=t,r=o;else if(o=e+16|0,t=A[o>>2]|0,t)e=t,r=o;else break;A[r>>2]=0}else l=A[s+8>>2]|0,A[l+12>>2]=e,A[e+8>>2]=l;while(!1);if(a){if(r=A[s+28>>2]|0,t=27988+(r<<2)|0,(A[t>>2]|0)==(s|0)){if(A[t>>2]=e,!e){A[6922]=A[6922]&~(1<<r),l=s,r=i;break}}else if(l=a+16|0,A[((A[l>>2]|0)==(s|0)?l:a+20|0)>>2]=e,!e){l=s,r=i;break}A[e+24>>2]=a,r=s+16|0,t=A[r>>2]|0,t|0&&(A[e+16>>2]=t,A[t+24>>2]=e),r=A[r+4>>2]|0,r?(A[e+20>>2]=r,A[r+24>>2]=e,l=s,r=i):(l=s,r=i)}else l=s,r=i}while(!1);if(!(s>>>0>=n>>>0)&&(e=n+4|0,o=A[e>>2]|0,!!(o&1))){if(o&2)A[e>>2]=o&-2,A[l+4>>2]=r|1,A[s+r>>2]=r,a=r;else{if((A[6927]|0)==(n|0)){if(n=(A[6924]|0)+r|0,A[6924]=n,A[6927]=l,A[l+4>>2]=n|1,(l|0)!=(A[6926]|0))return;A[6926]=0,A[6923]=0;return}if((A[6926]|0)==(n|0)){n=(A[6923]|0)+r|0,A[6923]=n,A[6926]=s,A[l+4>>2]=n|1,A[s+n>>2]=n;return}a=(o&-8)+r|0,t=o>>>3;do if(o>>>0<256)if(r=A[n+8>>2]|0,e=A[n+12>>2]|0,(e|0)==(r|0)){A[6921]=A[6921]&~(1<<t);break}else{A[r+12>>2]=e,A[e+8>>2]=r;break}else{i=A[n+24>>2]|0,e=A[n+12>>2]|0;do if((e|0)==(n|0)){if(r=n+16|0,t=r+4|0,e=A[t>>2]|0,e)r=t;else if(e=A[r>>2]|0,!e){t=0;break}for(;;)if(o=e+20|0,t=A[o>>2]|0,t)e=t,r=o;else if(o=e+16|0,t=A[o>>2]|0,t)e=t,r=o;else break;A[r>>2]=0,t=e}else t=A[n+8>>2]|0,A[t+12>>2]=e,A[e+8>>2]=t,t=e;while(!1);if(i|0){if(e=A[n+28>>2]|0,r=27988+(e<<2)|0,(A[r>>2]|0)==(n|0)){if(A[r>>2]=t,!t){A[6922]=A[6922]&~(1<<e);break}}else if(o=i+16|0,A[((A[o>>2]|0)==(n|0)?o:i+20|0)>>2]=t,!t)break;A[t+24>>2]=i,e=n+16|0,r=A[e>>2]|0,r|0&&(A[t+16>>2]=r,A[r+24>>2]=t),e=A[e+4>>2]|0,e|0&&(A[t+20>>2]=e,A[e+24>>2]=t)}}while(!1);if(A[l+4>>2]=a|1,A[s+a>>2]=a,(l|0)==(A[6926]|0)){A[6923]=a;return}}if(e=a>>>3,a>>>0<256){t=27724+(e<<1<<2)|0,r=A[6921]|0,e=1<<e,r&e?(r=t+8|0,e=A[r>>2]|0):(A[6921]=r|e,e=t,r=t+8|0),A[r>>2]=l,A[e+12>>2]=l,A[l+8>>2]=e,A[l+12>>2]=t;return}e=a>>>8,e?a>>>0>16777215?o=31:(s=(e+1048320|0)>>>16&8,n=e<<s,i=(n+520192|0)>>>16&4,n=n<<i,o=(n+245760|0)>>>16&2,o=14-(i|s|o)+(n<<o>>>15)|0,o=a>>>(o+7|0)&1|o<<1):o=0,e=27988+(o<<2)|0,A[l+28>>2]=o,A[l+20>>2]=0,A[l+16>>2]=0,r=A[6922]|0,t=1<<o;A:do if(!(r&t))A[6922]=r|t,A[e>>2]=l,A[l+24>>2]=e,A[l+12>>2]=l,A[l+8>>2]=l;else{e=A[e>>2]|0;e:do if((A[e+4>>2]&-8|0)!=(a|0)){for(o=a<<((o|0)==31?0:25-(o>>>1)|0);t=e+16+(o>>>31<<2)|0,r=A[t>>2]|0,!!r;)if((A[r+4>>2]&-8|0)==(a|0)){e=r;break e}else o=o<<1,e=r;A[t>>2]=l,A[l+24>>2]=e,A[l+12>>2]=l,A[l+8>>2]=l;break A}while(!1);s=e+8|0,n=A[s>>2]|0,A[n+12>>2]=l,A[s>>2]=l,A[l+8>>2]=n,A[l+12>>2]=e,A[l+24>>2]=0}while(!1);if(n=(A[6929]|0)+-1|0,A[6929]=n,!(n|0)){for(e=28140;e=A[e>>2]|0,e;)e=e+8|0;A[6929]=-1}}}}function ee(e,r){e=e|0,r=r|0;var t=0;return e?(t=ae(r,e)|0,(r|e)>>>0>65535&&(t=((t>>>0)/(e>>>0)|0|0)==(r|0)?t:-1)):t=0,e=QA(t)|0,!e||!(A[e+-4>>2]&3)||_e(e|0,0,t|0)|0,e|0}function Cs(e,r){e=e|0,r=r|0;var t=0,o=0;return e?r>>>0>4294967231?(r=pa()|0,A[r>>2]=12,r=0,r|0):(t=Ss(e+-8|0,r>>>0<11?16:r+11&-8)|0,t|0?(r=t+8|0,r|0):(t=QA(r)|0,t?(o=A[e+-4>>2]|0,o=(o&-8)-((o&3|0)==0?8:4)|0,me(t|0,e|0,(o>>>0<r>>>0?o:r)|0)|0,$(e),r=t,r|0):(r=0,r|0))):(r=QA(r)|0,r|0)}function Ss(e,r){e=e|0,r=r|0;var t=0,o=0,a=0,i=0,s=0,l=0,n=0,f=0,u=0,d=0;if(u=e+4|0,d=A[u>>2]|0,t=d&-8,l=e+t|0,!(d&3))return r>>>0<256?(e=0,e|0):(t>>>0>=(r+4|0)>>>0&&(t-r|0)>>>0<=A[7041]<<1>>>0||(e=0),e|0);if(t>>>0>=r>>>0)return t=t-r|0,t>>>0<=15||(f=e+r|0,A[u>>2]=d&1|r|2,A[f+4>>2]=t|3,d=l+4|0,A[d>>2]=A[d>>2]|1,ga(f,t)),e|0;if((A[6927]|0)==(l|0))return f=(A[6924]|0)+t|0,t=f-r|0,o=e+r|0,f>>>0<=r>>>0?(e=0,e|0):(A[u>>2]=d&1|r|2,A[o+4>>2]=t|1,A[6927]=o,A[6924]=t,e|0);if((A[6926]|0)==(l|0))return o=(A[6923]|0)+t|0,o>>>0<r>>>0?(e=0,e|0):(t=o-r|0,t>>>0>15?(f=e+r|0,o=e+o|0,A[u>>2]=d&1|r|2,A[f+4>>2]=t|1,A[o>>2]=t,o=o+4|0,A[o>>2]=A[o>>2]&-2,o=f):(A[u>>2]=d&1|o|2,o=e+o+4|0,A[o>>2]=A[o>>2]|1,o=0,t=0),A[6923]=t,A[6926]=o,e|0);if(o=A[l+4>>2]|0,o&2|0||(n=(o&-8)+t|0,n>>>0<r>>>0))return e=0,e|0;f=n-r|0,a=o>>>3;do if(o>>>0<256)if(o=A[l+8>>2]|0,t=A[l+12>>2]|0,(t|0)==(o|0)){A[6921]=A[6921]&~(1<<a);break}else{A[o+12>>2]=t,A[t+8>>2]=o;break}else{s=A[l+24>>2]|0,t=A[l+12>>2]|0;do if((t|0)==(l|0)){if(o=l+16|0,a=o+4|0,t=A[a>>2]|0,t)o=a;else if(t=A[o>>2]|0,!t){a=0;break}for(;;)if(i=t+20|0,a=A[i>>2]|0,a)t=a,o=i;else if(i=t+16|0,a=A[i>>2]|0,a)t=a,o=i;else break;A[o>>2]=0,a=t}else a=A[l+8>>2]|0,A[a+12>>2]=t,A[t+8>>2]=a,a=t;while(!1);if(s|0){if(t=A[l+28>>2]|0,o=27988+(t<<2)|0,(A[o>>2]|0)==(l|0)){if(A[o>>2]=a,!a){A[6922]=A[6922]&~(1<<t);break}}else if(i=s+16|0,A[((A[i>>2]|0)==(l|0)?i:s+20|0)>>2]=a,!a)break;A[a+24>>2]=s,t=l+16|0,o=A[t>>2]|0,o|0&&(A[a+16>>2]=o,A[o+24>>2]=a),t=A[t+4>>2]|0,t|0&&(A[a+20>>2]=t,A[t+24>>2]=a)}}while(!1);return f>>>0<16?(A[u>>2]=d&1|n|2,d=e+n+4|0,A[d>>2]=A[d>>2]|1,e|0):(l=e+r|0,A[u>>2]=d&1|r|2,A[l+4>>2]=f|3,d=e+n+4|0,A[d>>2]=A[d>>2]|1,ga(l,f),e|0)}function ga(e,r){e=e|0,r=r|0;var t=0,o=0,a=0,i=0,s=0,l=0;l=e+r|0,t=A[e+4>>2]|0;do if(t&1)s=e;else{if(a=A[e>>2]|0,!(t&3))return;if(s=e+(0-a)|0,r=a+r|0,(A[6926]|0)==(s|0)){if(e=l+4|0,t=A[e>>2]|0,(t&3|0)!=3)break;A[6923]=r,A[e>>2]=t&-2,A[s+4>>2]=r|1,A[l>>2]=r;return}if(o=a>>>3,a>>>0<256)if(e=A[s+8>>2]|0,t=A[s+12>>2]|0,(t|0)==(e|0)){A[6921]=A[6921]&~(1<<o);break}else{A[e+12>>2]=t,A[t+8>>2]=e;break}i=A[s+24>>2]|0,e=A[s+12>>2]|0;do if((e|0)==(s|0)){if(t=s+16|0,o=t+4|0,e=A[o>>2]|0,e)t=o;else if(e=A[t>>2]|0,!e){e=0;break}for(;;)if(a=e+20|0,o=A[a>>2]|0,o)e=o,t=a;else if(a=e+16|0,o=A[a>>2]|0,o)e=o,t=a;else break;A[t>>2]=0}else a=A[s+8>>2]|0,A[a+12>>2]=e,A[e+8>>2]=a;while(!1);if(i){if(t=A[s+28>>2]|0,o=27988+(t<<2)|0,(A[o>>2]|0)==(s|0)){if(A[o>>2]=e,!e){A[6922]=A[6922]&~(1<<t);break}}else if(a=i+16|0,A[((A[a>>2]|0)==(s|0)?a:i+20|0)>>2]=e,!e)break;A[e+24>>2]=i,t=s+16|0,o=A[t>>2]|0,o|0&&(A[e+16>>2]=o,A[o+24>>2]=e),t=A[t+4>>2]|0,t&&(A[e+20>>2]=t,A[t+24>>2]=e)}}while(!1);if(e=l+4|0,o=A[e>>2]|0,o&2)A[e>>2]=o&-2,A[s+4>>2]=r|1,A[s+r>>2]=r,a=r;else{if((A[6927]|0)==(l|0)){if(l=(A[6924]|0)+r|0,A[6924]=l,A[6927]=s,A[s+4>>2]=l|1,(s|0)!=(A[6926]|0))return;A[6926]=0,A[6923]=0;return}if((A[6926]|0)==(l|0)){l=(A[6923]|0)+r|0,A[6923]=l,A[6926]=s,A[s+4>>2]=l|1,A[s+l>>2]=l;return}a=(o&-8)+r|0,t=o>>>3;do if(o>>>0<256)if(e=A[l+8>>2]|0,r=A[l+12>>2]|0,(r|0)==(e|0)){A[6921]=A[6921]&~(1<<t);break}else{A[e+12>>2]=r,A[r+8>>2]=e;break}else{i=A[l+24>>2]|0,r=A[l+12>>2]|0;do if((r|0)==(l|0)){if(e=l+16|0,t=e+4|0,r=A[t>>2]|0,r)e=t;else if(r=A[e>>2]|0,!r){t=0;break}for(;;)if(o=r+20|0,t=A[o>>2]|0,t)r=t,e=o;else if(o=r+16|0,t=A[o>>2]|0,t)r=t,e=o;else break;A[e>>2]=0,t=r}else t=A[l+8>>2]|0,A[t+12>>2]=r,A[r+8>>2]=t,t=r;while(!1);if(i|0){if(r=A[l+28>>2]|0,e=27988+(r<<2)|0,(A[e>>2]|0)==(l|0)){if(A[e>>2]=t,!t){A[6922]=A[6922]&~(1<<r);break}}else if(o=i+16|0,A[((A[o>>2]|0)==(l|0)?o:i+20|0)>>2]=t,!t)break;A[t+24>>2]=i,r=l+16|0,e=A[r>>2]|0,e|0&&(A[t+16>>2]=e,A[e+24>>2]=t),r=A[r+4>>2]|0,r|0&&(A[t+20>>2]=r,A[r+24>>2]=t)}}while(!1);if(A[s+4>>2]=a|1,A[s+a>>2]=a,(s|0)==(A[6926]|0)){A[6923]=a;return}}if(r=a>>>3,a>>>0<256){t=27724+(r<<1<<2)|0,e=A[6921]|0,r=1<<r,e&r?(e=t+8|0,r=A[e>>2]|0):(A[6921]=e|r,r=t,e=t+8|0),A[e>>2]=s,A[r+12>>2]=s,A[s+8>>2]=r,A[s+12>>2]=t;return}if(r=a>>>8,r?a>>>0>16777215?o=31:(i=(r+1048320|0)>>>16&8,l=r<<i,t=(l+520192|0)>>>16&4,l=l<<t,o=(l+245760|0)>>>16&2,o=14-(t|i|o)+(l<<o>>>15)|0,o=a>>>(o+7|0)&1|o<<1):o=0,r=27988+(o<<2)|0,A[s+28>>2]=o,A[s+20>>2]=0,A[s+16>>2]=0,e=A[6922]|0,t=1<<o,!(e&t)){A[6922]=e|t,A[r>>2]=s,A[s+24>>2]=r,A[s+12>>2]=s,A[s+8>>2]=s;return}r=A[r>>2]|0;A:do if((A[r+4>>2]&-8|0)!=(a|0)){for(o=a<<((o|0)==31?0:25-(o>>>1)|0);t=r+16+(o>>>31<<2)|0,e=A[t>>2]|0,!!e;)if((A[e+4>>2]&-8|0)==(a|0)){r=e;break A}else o=o<<1,r=e;A[t>>2]=s,A[s+24>>2]=r,A[s+12>>2]=s,A[s+8>>2]=s;return}while(!1);i=r+8|0,l=A[i>>2]|0,A[l+12>>2]=s,A[i>>2]=s,A[s+8>>2]=l,A[s+12>>2]=r,A[s+24>>2]=0}function V(e,r,t,o){return e=e|0,r=r|0,t=t|0,o=o|0,t=e+t>>>0,sA(r+o+(t>>>0<e>>>0|0)>>>0|0),t|0|0}function jA(e,r,t,o){return e=e|0,r=r|0,t=t|0,o=o|0,o=r-o-(t>>>0>e>>>0|0)>>>0,sA(o|0),e-t>>>0|0|0}function xa(e){return e=e|0,(e?31-(be(e^e-1)|0)|0:32)|0}function Cr(e,r,t,o,a){e=e|0,r=r|0,t=t|0,o=o|0,a=a|0;var i=0,s=0,l=0,n=0,f=0,u=0,d=0,m=0,h=0,c=0;if(u=e,n=r,f=n,s=t,m=o,l=m,!f)return i=(a|0)!=0,l?i?(A[a>>2]=e|0,A[a+4>>2]=r&0,m=0,a=0,sA(m|0),a|0):(m=0,a=0,sA(m|0),a|0):(i&&(A[a>>2]=(u>>>0)%(s>>>0),A[a+4>>2]=0),m=0,a=(u>>>0)/(s>>>0)>>>0,sA(m|0),a|0);i=(l|0)==0;do if(s){if(!i){if(i=(be(l|0)|0)-(be(f|0)|0)|0,i>>>0<=31){d=i+1|0,l=31-i|0,r=i-31>>31,s=d,e=u>>>(d>>>0)&r|f<<l,r=f>>>(d>>>0)&r,i=0,l=u<<l;break}return a?(A[a>>2]=e|0,A[a+4>>2]=n|r&0,m=0,a=0,sA(m|0),a|0):(m=0,a=0,sA(m|0),a|0)}if(i=s-1|0,i&s|0){l=(be(s|0)|0)+33-(be(f|0)|0)|0,c=64-l|0,d=32-l|0,n=d>>31,h=l-32|0,r=h>>31,s=l,e=d-1>>31&f>>>(h>>>0)|(f<<d|u>>>(l>>>0))&r,r=r&f>>>(l>>>0),i=u<<c&n,l=(f<<c|u>>>(h>>>0))&n|u<<d&l-33>>31;break}return a|0&&(A[a>>2]=i&u,A[a+4>>2]=0),(s|0)==1?(h=n|r&0,c=e|0|0,sA(h|0),c|0):(c=xa(s|0)|0,h=f>>>(c>>>0)|0,c=f<<32-c|u>>>(c>>>0)|0,sA(h|0),c|0)}else{if(i)return a|0&&(A[a>>2]=(f>>>0)%(s>>>0),A[a+4>>2]=0),h=0,c=(f>>>0)/(s>>>0)>>>0,sA(h|0),c|0;if(!u)return a|0&&(A[a>>2]=0,A[a+4>>2]=(f>>>0)%(l>>>0)),h=0,c=(f>>>0)/(l>>>0)>>>0,sA(h|0),c|0;if(i=l-1|0,!(i&l))return a|0&&(A[a>>2]=e|0,A[a+4>>2]=i&f|r&0),h=0,c=f>>>((xa(l|0)|0)>>>0),sA(h|0),c|0;if(i=(be(l|0)|0)-(be(f|0)|0)|0,i>>>0<=30){r=i+1|0,l=31-i|0,s=r,e=f<<l|u>>>(r>>>0),r=f>>>(r>>>0),i=0,l=u<<l;break}return a?(A[a>>2]=e|0,A[a+4>>2]=n|r&0,h=0,c=0,sA(h|0),c|0):(h=0,c=0,sA(h|0),c|0)}while(!1);if(!s)f=l,n=0,l=0;else{d=t|0|0,u=m|o&0,f=V(d|0,u|0,-1,-1)|0,t=x()|0,n=l,l=0;do o=n,n=i>>>31|n<<1,i=l|i<<1,o=e<<1|o>>>31|0,m=e>>>31|r<<1|0,jA(f|0,t|0,o|0,m|0)|0,c=x()|0,h=c>>31|((c|0)<0?-1:0)<<1,l=h&1,e=jA(o|0,m|0,h&d|0,(((c|0)<0?-1:0)>>31|((c|0)<0?-1:0)<<1)&u|0)|0,r=x()|0,s=s-1|0;while((s|0)!=0);f=n,n=0}return s=0,a|0&&(A[a>>2]=e,A[a+4>>2]=r),h=(i|0)>>>31|(f|s)<<1|(s<<1|i>>>31)&0|n,c=(i<<1|0)&-2|l,sA(h|0),c|0}function Ee(e,r,t,o){e=e|0,r=r|0,t=t|0,o=o|0;var a=0,i=0,s=0,l=0,n=0,f=0;return f=r>>31|((r|0)<0?-1:0)<<1,n=((r|0)<0?-1:0)>>31|((r|0)<0?-1:0)<<1,i=o>>31|((o|0)<0?-1:0)<<1,a=((o|0)<0?-1:0)>>31|((o|0)<0?-1:0)<<1,l=jA(f^e|0,n^r|0,f|0,n|0)|0,s=x()|0,e=i^f,r=a^n,jA((Cr(l,s,jA(i^t|0,a^o|0,i|0,a|0)|0,x()|0,0)|0)^e|0,(x()|0)^r|0,e|0,r|0)|0}function Bs(e,r){e=e|0,r=r|0;var t=0,o=0,a=0,i=0;return i=e&65535,a=r&65535,t=ae(a,i)|0,o=e>>>16,e=(t>>>16)+(ae(a,o)|0)|0,a=r>>>16,r=ae(a,i)|0,sA((e>>>16)+(ae(a,o)|0)+(((e&65535)+r|0)>>>16)|0),e+r<<16|t&65535|0|0}function FA(e,r,t,o){e=e|0,r=r|0,t=t|0,o=o|0;var a=0,i=0;return a=e,i=t,t=Bs(a,i)|0,e=x()|0,sA((ae(r,i)|0)+(ae(o,a)|0)+e|e&0|0),t|0|0|0}function Pe(e,r,t,o){e=e|0,r=r|0,t=t|0,o=o|0;var a=0,i=0,s=0,l=0,n=0,f=0;return a=g,g=g+16|0,l=a|0,s=r>>31|((r|0)<0?-1:0)<<1,i=((r|0)<0?-1:0)>>31|((r|0)<0?-1:0)<<1,f=o>>31|((o|0)<0?-1:0)<<1,n=((o|0)<0?-1:0)>>31|((o|0)<0?-1:0)<<1,e=jA(s^e|0,i^r|0,s|0,i|0)|0,r=x()|0,Cr(e,r,jA(f^t|0,n^o|0,f|0,n|0)|0,x()|0,l)|0,o=jA(A[l>>2]^s|0,A[l+4>>2]^i|0,s|0,i|0)|0,t=x()|0,g=a,sA(t|0),o|0}function ye(e,r,t,o){e=e|0,r=r|0,t=t|0,o=o|0;var a=0,i=0;return i=g,g=g+16|0,a=i|0,Cr(e,r,t,o,a)|0,g=i,sA(A[a+4>>2]|0),A[a>>2]|0|0}function va(e,r,t){return e=e|0,r=r|0,t=t|0,(t|0)<32?(sA(r>>t|0),e>>>t|(r&(1<<t)-1)<<32-t):(sA(((r|0)<0?-1:0)|0),r>>t-32|0)}function I(e,r,t){return e=e|0,r=r|0,t=t|0,(t|0)<32?(sA(r>>>t|0),e>>>t|(r&(1<<t)-1)<<32-t):(sA(0),r>>>t-32|0)}function N(e,r,t){return e=e|0,r=r|0,t=t|0,(t|0)<32?(sA(r<<t|(e&(1<<t)-1<<32-t)>>>32-t|0),e<<t):(sA(e<<t-32|0),0)}function Sr(e,r,t){return e=e|0,r=r|0,t=t|0,r=be(r)|0,(r|0)==32&&(r=r+(be(e)|0)|0),sA(0),r|0}function wa(e,r){return e=+e,r=+r,e!=e?+r:r!=r?+e:+qo(+e,+r)}function _0(e,r){return e=+e,r=+r,e!=e?+r:r!=r?+e:+er(+e,+r)}function L0(e){return e=+e,e>=0?+qA(e+.5):+qe(e-.5)}function me(e,r,t){e=e|0,r=r|0,t=t|0;var o=0,a=0,i=0;if((t|0)>=8192)return Yo(e|0,r|0,t|0)|0,e|0;if(i=e|0,a=e+t|0,(e&3)==(r&3)){for(;e&3;){if(!t)return i|0;F[e>>0]=F[r>>0]|0,e=e+1|0,r=r+1|0,t=t-1|0}for(t=a&-4|0,o=t-64|0;(e|0)<=(o|0);)A[e>>2]=A[r>>2],A[e+4>>2]=A[r+4>>2],A[e+8>>2]=A[r+8>>2],A[e+12>>2]=A[r+12>>2],A[e+16>>2]=A[r+16>>2],A[e+20>>2]=A[r+20>>2],A[e+24>>2]=A[r+24>>2],A[e+28>>2]=A[r+28>>2],A[e+32>>2]=A[r+32>>2],A[e+36>>2]=A[r+36>>2],A[e+40>>2]=A[r+40>>2],A[e+44>>2]=A[r+44>>2],A[e+48>>2]=A[r+48>>2],A[e+52>>2]=A[r+52>>2],A[e+56>>2]=A[r+56>>2],A[e+60>>2]=A[r+60>>2],e=e+64|0,r=r+64|0;for(;(e|0)<(t|0);)A[e>>2]=A[r>>2],e=e+4|0,r=r+4|0}else for(t=a-4|0;(e|0)<(t|0);)F[e>>0]=F[r>>0]|0,F[e+1>>0]=F[r+1>>0]|0,F[e+2>>0]=F[r+2>>0]|0,F[e+3>>0]=F[r+3>>0]|0,e=e+4|0,r=r+4|0;for(;(e|0)<(a|0);)F[e>>0]=F[r>>0]|0,e=e+1|0,r=r+1|0;return i|0}function Br(e,r,t){e=e|0,r=r|0,t=t|0;var o=0;if((r|0)<(e|0)&(e|0)<(r+t|0)){for(o=e,r=r+t|0,e=e+t|0;(t|0)>0;)e=e-1|0,r=r-1|0,t=t-1|0,F[e>>0]=F[r>>0]|0;e=o}else me(e,r,t)|0;return e|0}function _e(e,r,t){e=e|0,r=r|0,t=t|0;var o=0,a=0,i=0,s=0;if(i=e+t|0,r=r&255,(t|0)>=67){for(;e&3;)F[e>>0]=r,e=e+1|0;for(o=i&-4|0,s=r|r<<8|r<<16|r<<24,a=o-64|0;(e|0)<=(a|0);)A[e>>2]=s,A[e+4>>2]=s,A[e+8>>2]=s,A[e+12>>2]=s,A[e+16>>2]=s,A[e+20>>2]=s,A[e+24>>2]=s,A[e+28>>2]=s,A[e+32>>2]=s,A[e+36>>2]=s,A[e+40>>2]=s,A[e+44>>2]=s,A[e+48>>2]=s,A[e+52>>2]=s,A[e+56>>2]=s,A[e+60>>2]=s,e=e+64|0;for(;(e|0)<(o|0);)A[e>>2]=s,e=e+4|0}for(;(e|0)<(i|0);)F[e>>0]=r,e=e+1|0;return i-t|0}function ka(e){return e=+e,e>=0?+qA(e+.5):+qe(e-.5)}function Le(e){e=e|0;var r=0,t=0,o=0;return o=Wo()|0,t=A[te>>2]|0,r=t+e|0,(e|0)>0&(r|0)<(t|0)|(r|0)<0?(Ko(r|0)|0,Ot(12),-1):(r|0)>(o|0)&&!(Zo(r|0)|0)?(Ot(12),-1):(A[te>>2]=r,t|0)}function Ds(e,r,t){return e=e|0,r=r|0,t=t|0,Te[e&3](r|0,t|0)|0}function Ms(e,r){return e=e|0,r=r|0,$o(0),0}var Te=[Ms,Ci,Si,Bi];return{___divdi3:Ee,___muldi3:FA,___remdi3:Pe,___uremdi3:ye,_areNeighborCells:Di,_bitshift64Ashr:va,_bitshift64Lshr:I,_bitshift64Shl:N,_calloc:ee,_cellAreaKm2:fi,_cellAreaM2:ui,_cellAreaRads2:ni,_cellToBoundary:Ge,_cellToCenterChild:Aa,_cellToChildPos:$i,_cellToChildren:Ii,_cellToChildrenSize:n0,_cellToLatLng:Ye,_cellToLocalIj:os,_cellToParent:ur,_cellToVertex:ue,_cellToVertexes:bs,_cellsToDirectedEdge:Mi,_cellsToLinkedMultiPolygon:li,_childPosToCell:Wi,_compactCells:Gi,_constructCell:Oi,_destroyLinkedMultiPolygon:ts,_directedEdgeToBoundary:s0,_directedEdgeToCells:_i,_edgeLengthKm:es,_edgeLengthM:rs,_edgeLengthRads:As,_emscripten_replace_memory:Jo,_free:$,_getBaseCellNumber:Jt,_getDirectedEdgeDestination:Pi,_getDirectedEdgeOrigin:Ei,_getHexagonAreaAvgKm2:ta,_getHexagonAreaAvgM2:Ki,_getHexagonEdgeLengthAvgKm:Ji,_getHexagonEdgeLengthAvgM:Xi,_getIcosahedronFaces:ea,_getIndexDigit:Fi,_getNumCells:C0,_getPentagons:cr,_getRes0Cells:ci,_getResolution:nr,_greatCircleDistanceKm:u0,_greatCircleDistanceM:Zi,_greatCircleDistanceRads:Yi,_gridDisk:Rt,_gridDiskDistances:It,_gridDistance:vr,_gridPathCells:ls,_gridPathCellsSize:ss,_gridRing:ai,_gridRingUnsafe:Ut,_i64Add:V,_i64Subtract:jA,_isPentagon:BA,_isResClassIII:zi,_isValidCell:y0,_isValidDirectedEdge:Wt,_isValidIndex:Ri,_isValidVertex:da,_latLngToCell:mr,_llvm_ctlz_i64:Sr,_llvm_maxnum_f64:wa,_llvm_minnum_f64:_0,_llvm_round_f64:L0,_localIjToCell:is,_malloc:QA,_maxFaceCount:Vi,_maxGridDiskSize:ti,_maxPolygonToCellsSize:ii,_maxPolygonToCellsSizeExperimental:us,_memcpy:me,_memmove:Br,_memset:_e,_originToDirectedEdges:ir,_pentagonCount:qi,_polygonToCells:si,_polygonToCellsExperimental:fs,_readInt64AsDoubleFromPointer:vs,_res0CellCount:hi,_reverseDirectedEdge:Yt,_round:ka,_sbrk:Le,_sizeOfCellBoundary:ms,_sizeOfCoordIJ:xs,_sizeOfGeoLoop:hs,_sizeOfGeoPolygon:cs,_sizeOfH3Index:ds,_sizeOfLatLng:ps,_sizeOfLinkedGeoPolygon:gs,_uncompactCells:Ui,_uncompactCellsSize:Hi,_vertexToLatLng:ys,dynCall_iii:Ds,establishStackSpace:ri,stackAlloc:Xo,stackRestore:ei,stackSave:Ai}})(Uo,Ho,we),kl=p.___divdi3=z.___divdi3,bl=p.___muldi3=z.___muldi3,yl=p.___remdi3=z.___remdi3,Cl=p.___uremdi3=z.___uremdi3,Sl=p._areNeighborCells=z._areNeighborCells,Bl=p._bitshift64Ashr=z._bitshift64Ashr,Dl=p._bitshift64Lshr=z._bitshift64Lshr,Ml=p._bitshift64Shl=z._bitshift64Shl,El=p._calloc=z._calloc,Pl=p._cellAreaKm2=z._cellAreaKm2,_l=p._cellAreaM2=z._cellAreaM2,Ll=p._cellAreaRads2=z._cellAreaRads2,Tl=p._cellToBoundary=z._cellToBoundary,Ql=p._cellToCenterChild=z._cellToCenterChild,Fl=p._cellToChildPos=z._cellToChildPos,Ol=p._cellToChildren=z._cellToChildren,Rl=p._cellToChildrenSize=z._cellToChildrenSize,Il=p._cellToLatLng=z._cellToLatLng,Gl=p._cellToLocalIj=z._cellToLocalIj,Ul=p._cellToParent=z._cellToParent,Hl=p._cellToVertex=z._cellToVertex,zl=p._cellToVertexes=z._cellToVertexes,Nl=p._cellsToDirectedEdge=z._cellsToDirectedEdge,jl=p._cellsToLinkedMultiPolygon=z._cellsToLinkedMultiPolygon,Vl=p._childPosToCell=z._childPosToCell,ql=p._compactCells=z._compactCells,$l=p._constructCell=z._constructCell,Wl=p._destroyLinkedMultiPolygon=z._destroyLinkedMultiPolygon,Yl=p._directedEdgeToBoundary=z._directedEdgeToBoundary,Zl=p._directedEdgeToCells=z._directedEdgeToCells,Kl=p._edgeLengthKm=z._edgeLengthKm,Jl=p._edgeLengthM=z._edgeLengthM,Xl=p._edgeLengthRads=z._edgeLengthRads,zo=p._emscripten_replace_memory=z._emscripten_replace_memory,An=p._free=z._free,en=p._getBaseCellNumber=z._getBaseCellNumber,rn=p._getDirectedEdgeDestination=z._getDirectedEdgeDestination,tn=p._getDirectedEdgeOrigin=z._getDirectedEdgeOrigin,an=p._getHexagonAreaAvgKm2=z._getHexagonAreaAvgKm2,on=p._getHexagonAreaAvgM2=z._getHexagonAreaAvgM2,sn=p._getHexagonEdgeLengthAvgKm=z._getHexagonEdgeLengthAvgKm,ln=p._getHexagonEdgeLengthAvgM=z._getHexagonEdgeLengthAvgM,nn=p._getIcosahedronFaces=z._getIcosahedronFaces,fn=p._getIndexDigit=z._getIndexDigit,un=p._getNumCells=z._getNumCells,dn=p._getPentagons=z._getPentagons,pn=p._getRes0Cells=z._getRes0Cells,mn=p._getResolution=z._getResolution,hn=p._greatCircleDistanceKm=z._greatCircleDistanceKm,cn=p._greatCircleDistanceM=z._greatCircleDistanceM,gn=p._greatCircleDistanceRads=z._greatCircleDistanceRads,xn=p._gridDisk=z._gridDisk,vn=p._gridDiskDistances=z._gridDiskDistances,wn=p._gridDistance=z._gridDistance,kn=p._gridPathCells=z._gridPathCells,bn=p._gridPathCellsSize=z._gridPathCellsSize,yn=p._gridRing=z._gridRing,Cn=p._gridRingUnsafe=z._gridRingUnsafe,Sn=p._i64Add=z._i64Add,Bn=p._i64Subtract=z._i64Subtract,Dn=p._isPentagon=z._isPentagon,Mn=p._isResClassIII=z._isResClassIII,En=p._isValidCell=z._isValidCell,Pn=p._isValidDirectedEdge=z._isValidDirectedEdge,_n=p._isValidIndex=z._isValidIndex,Ln=p._isValidVertex=z._isValidVertex,Tn=p._latLngToCell=z._latLngToCell,Qn=p._llvm_ctlz_i64=z._llvm_ctlz_i64,Fn=p._llvm_maxnum_f64=z._llvm_maxnum_f64,On=p._llvm_minnum_f64=z._llvm_minnum_f64,Rn=p._llvm_round_f64=z._llvm_round_f64,In=p._localIjToCell=z._localIjToCell,Gn=p._malloc=z._malloc,Un=p._maxFaceCount=z._maxFaceCount,Hn=p._maxGridDiskSize=z._maxGridDiskSize,zn=p._maxPolygonToCellsSize=z._maxPolygonToCellsSize,Nn=p._maxPolygonToCellsSizeExperimental=z._maxPolygonToCellsSizeExperimental,jn=p._memcpy=z._memcpy,Vn=p._memmove=z._memmove,qn=p._memset=z._memset,$n=p._originToDirectedEdges=z._originToDirectedEdges,Wn=p._pentagonCount=z._pentagonCount,Yn=p._polygonToCells=z._polygonToCells,Zn=p._polygonToCellsExperimental=z._polygonToCellsExperimental,Kn=p._readInt64AsDoubleFromPointer=z._readInt64AsDoubleFromPointer,Jn=p._res0CellCount=z._res0CellCount,Xn=p._reverseDirectedEdge=z._reverseDirectedEdge,Af=p._round=z._round,ef=p._sbrk=z._sbrk,rf=p._sizeOfCellBoundary=z._sizeOfCellBoundary,tf=p._sizeOfCoordIJ=z._sizeOfCoordIJ,af=p._sizeOfGeoLoop=z._sizeOfGeoLoop,of=p._sizeOfGeoPolygon=z._sizeOfGeoPolygon,sf=p._sizeOfH3Index=z._sizeOfH3Index,lf=p._sizeOfLatLng=z._sizeOfLatLng,nf=p._sizeOfLinkedGeoPolygon=z._sizeOfLinkedGeoPolygon,ff=p._uncompactCells=z._uncompactCells,uf=p._uncompactCellsSize=z._uncompactCellsSize,df=p._vertexToLatLng=z._vertexToLatLng,pf=p.establishStackSpace=z.establishStackSpace,_t=p.stackAlloc=z.stackAlloc,No=p.stackRestore=z.stackRestore,jo=p.stackSave=z.stackSave,mf=p.dynCall_iii=z.dynCall_iii;if(p.asm=z,p.cwrap=pe,p.setValue=iA,p.getValue=lA,ke){Bt(ke)||(ke=Y(ke));{Mo("memory initializer");var X0=function(_){_.byteLength&&(_=new Uint8Array(_)),je.set(_,PA),p.memoryInitializerRequest&&delete p.memoryInitializerRequest.response,Eo("memory initializer")},Lt=function(){J(ke,X0,function(){throw"could not load memory initializer "+ke})},Tt=J0(ke);if(Tt)X0(Tt.buffer);else if(p.memoryInitializerRequest){var Qt=function(){var _=p.memoryInitializerRequest,G=_.response;if(_.status!==200&&_.status!==0){var W=J0(p.memoryInitializerRequestURL);if(W)G=W.buffer;else{console.warn("a problem seems to have happened with Module.memoryInitializerRequest, status: "+_.status+", retrying "+ke),Lt();return}}X0(G)};p.memoryInitializerRequest.response?setTimeout(Qt,0):p.memoryInitializerRequest.addEventListener("load",Qt)}else Lt()}}var v0;o0=function _(){v0||Ar(),v0||(o0=_)};function Ar(_){if(_=_||T,Oe>0||(xo(),Oe>0))return;function G(){v0||(v0=!0,!hA&&(vo(),wo(),p.onRuntimeInitialized&&p.onRuntimeInitialized(),ko()))}p.setStatus?(p.setStatus("Running..."),setTimeout(function(){setTimeout(function(){p.setStatus("")},1),G()},1)):G()}p.run=Ar;function Re(_){throw p.onAbort&&p.onAbort(_),_+="",eA(_),AA(_),hA=!0,"abort("+_+"). Build with -s ASSERTIONS=1 for more info."}if(p.abort=Re,p.preInit)for(typeof p.preInit=="function"&&(p.preInit=[p.preInit]);p.preInit.length>0;)p.preInit.pop()();return Ar(),b})(typeof xe=="object"?xe:{}),tA="number",rA=tA,Ze=tA,aA=tA,oA=tA,YA=tA,X=tA,Es=[["sizeOfH3Index",tA],["sizeOfLatLng",tA],["sizeOfCellBoundary",tA],["sizeOfGeoLoop",tA],["sizeOfGeoPolygon",tA],["sizeOfLinkedGeoPolygon",tA],["sizeOfCoordIJ",tA],["readInt64AsDoubleFromPointer",tA],["isValidCell",Ze,[aA,oA]],["isValidIndex",Ze,[aA,oA]],["latLngToCell",rA,[tA,tA,YA,X]],["cellToLatLng",rA,[aA,oA,X]],["cellToBoundary",rA,[aA,oA,X]],["maxGridDiskSize",rA,[tA,X]],["gridDisk",rA,[aA,oA,tA,X]],["gridDiskDistances",rA,[aA,oA,tA,X,X]],["gridRing",rA,[aA,oA,tA,X]],["gridRingUnsafe",rA,[aA,oA,tA,X]],["maxPolygonToCellsSize",rA,[X,YA,tA,X]],["polygonToCells",rA,[X,YA,tA,X]],["maxPolygonToCellsSizeExperimental",rA,[X,YA,tA,X]],["polygonToCellsExperimental",rA,[X,YA,tA,tA,tA,X]],["cellsToLinkedMultiPolygon",rA,[X,tA,X]],["destroyLinkedMultiPolygon",null,[X]],["compactCells",rA,[X,X,tA,tA]],["uncompactCells",rA,[X,tA,tA,X,tA,YA]],["uncompactCellsSize",rA,[X,tA,tA,YA,X]],["isPentagon",Ze,[aA,oA]],["isResClassIII",Ze,[aA,oA]],["getBaseCellNumber",tA,[aA,oA]],["getResolution",tA,[aA,oA]],["getIndexDigit",tA,[aA,oA,tA]],["constructCell",rA,[tA,tA,X,X]],["maxFaceCount",rA,[aA,oA,X]],["getIcosahedronFaces",rA,[aA,oA,X]],["cellToParent",rA,[aA,oA,YA,X]],["cellToChildren",rA,[aA,oA,YA,X]],["cellToCenterChild",rA,[aA,oA,YA,X]],["cellToChildrenSize",rA,[aA,oA,YA,X]],["cellToChildPos",rA,[aA,oA,YA,X]],["childPosToCell",rA,[tA,tA,aA,oA,YA,X]],["areNeighborCells",rA,[aA,oA,aA,oA,X]],["cellsToDirectedEdge",rA,[aA,oA,aA,oA,X]],["getDirectedEdgeOrigin",rA,[aA,oA,X]],["getDirectedEdgeDestination",rA,[aA,oA,X]],["isValidDirectedEdge",Ze,[aA,oA]],["directedEdgeToCells",rA,[aA,oA,X]],["originToDirectedEdges",rA,[aA,oA,X]],["directedEdgeToBoundary",rA,[aA,oA,X]],["reverseDirectedEdge",rA,[aA,oA,X]],["gridDistance",rA,[aA,oA,aA,oA,X]],["gridPathCells",rA,[aA,oA,aA,oA,X]],["gridPathCellsSize",rA,[aA,oA,aA,oA,X]],["cellToLocalIj",rA,[aA,oA,aA,oA,tA,X]],["localIjToCell",rA,[aA,oA,X,tA,X]],["getHexagonAreaAvgM2",rA,[YA,X]],["getHexagonAreaAvgKm2",rA,[YA,X]],["getHexagonEdgeLengthAvgM",rA,[YA,X]],["getHexagonEdgeLengthAvgKm",rA,[YA,X]],["greatCircleDistanceM",tA,[X,X]],["greatCircleDistanceKm",tA,[X,X]],["greatCircleDistanceRads",tA,[X,X]],["cellAreaM2",rA,[aA,oA,X]],["cellAreaKm2",rA,[aA,oA,X]],["cellAreaRads2",rA,[aA,oA,X]],["edgeLengthM",rA,[aA,oA,X]],["edgeLengthKm",rA,[aA,oA,X]],["edgeLengthRads",rA,[aA,oA,X]],["getNumCells",rA,[YA,X]],["getRes0Cells",rA,[X]],["res0CellCount",tA],["getPentagons",rA,[tA,X]],["pentagonCount",tA],["cellToVertex",rA,[aA,oA,tA,X]],["cellToVertexes",rA,[aA,oA,X]],["vertexToLatLng",rA,[aA,oA,X]],["isValidVertex",Ze,[aA,oA]]],Ps=0,_s=1,Ls=2,Ts=3,Qs=4,Fs=5,Os=6,Rs=7,Is=8,Gs=9,Us=10,Hs=11,zs=12,Ns=13,js=14,Vs=15,qs=16,$s=17,Ws=18,Ys=19,GA={};GA[Ps]="Success";GA[_s]="The operation failed but a more specific error is not available";GA[Ls]="Argument was outside of acceptable range";GA[Ts]="Latitude or longitude arguments were outside of acceptable range";GA[Qs]="Resolution argument was outside of acceptable range";GA[Fs]="Cell argument was not valid";GA[Os]="Directed edge argument was not valid";GA[Rs]="Undirected edge argument was not valid";GA[Is]="Vertex argument was not valid";GA[Gs]="Pentagon distortion was encountered";GA[Us]="Duplicate input";GA[Hs]="Cell arguments were not neighbors";GA[zs]="Cell arguments had incompatible resolutions";GA[Ns]="Memory allocation failed";GA[js]="Bounds of provided memory were insufficient";GA[Vs]="Mode or flags argument was not valid";GA[qs]="Index argument was not valid";GA[$s]="Base cell number was outside of acceptable range";GA[Ws]="Child indexing digits invalid";GA[Ys]="Child indexing digits refer to a deleted subsequence";var Zs=1e3,Ks=1001,Js=1002,Dr={};Dr[Zs]="Unknown unit";Dr[Ks]="Array length out of bounds";Dr[Js]="Got unexpected null value for H3 index";var Xs="Unknown error";function Al(b,p,C){var B=C&&"value"in C,T=new Error((b[p]||Xs)+" (code: "+p+(B?", value: "+C.value:"")+")");return T.code=p,T}function el(b,p){var C=arguments.length===2?{value:p}:{};return Al(GA,b,C)}function ya(b){if(b!==0)throw el(b)}var he={};Es.forEach(function(p){he[p[0]]=xe.cwrap.apply(xe,p)});var ba=16;var T0=8;var hf=he.sizeOfH3Index(),rl=he.sizeOfLatLng(),tl=he.sizeOfCellBoundary(),cf=he.sizeOfGeoPolygon(),gf=he.sizeOfGeoLoop(),xf=he.sizeOfLinkedGeoPolygon(),vf=he.sizeOfCoordIJ();var wf=Math.pow(2,32)-1,kf=Math.pow(2,31)-1;var al=/[^0-9a-fA-F]/;function Mr(b){if(Array.isArray(b)&&b.length===2&&Number.isInteger(b[0])&&Number.isInteger(b[1]))return b;if(typeof b!="string"||al.test(b))return[0,0];var p=parseInt(b.substring(0,b.length-8),ba),C=parseInt(b.substring(b.length-8),ba);return[C,p]}var bf=Math.pow(2,32);function Q0(b){return sl(xe.getValue(b,"double"))}function Ca(b){return[Q0(b),Q0(b+T0)]}function ol(b){return[Q0(b+T0),Q0(b)]}function il(b,p,C){for(var B=xe.getValue(b,"i32"),T=b+T0,U=[],Y=p?ol:Ca,J=0;J<B*2;J+=2)U.push(Y(T+T0*J));return C&&U.push(U[0]),U}function Sa(b){var p=Mr(b),C=p[0],B=p[1];return!!he.isValidCell(C,B)}function Ba(b){var p=xe._malloc(rl),C=Mr(b),B=C[0],T=C[1];try{return ya(he.cellToLatLng(B,T,p)),Ca(p)}finally{xe._free(p)}}function Da(b,p){var C=xe._malloc(tl),B=Mr(b),T=B[0],U=B[1];try{return ya(he.cellToBoundary(T,U,C)),il(C,p,p)}finally{xe._free(C)}}function sl(b){return b*180/Math.PI}var Z={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor","stroke-width":2,"stroke-linecap":"round","stroke-linejoin":"round"};var Er=["svg",Z,[["path",{d:"M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2"}]]];var Pr=["svg",Z,[["path",{d:"M7 7h10v10"}],["path",{d:"M7 17 17 7"}]]];var _r=["svg",Z,[["path",{d:"M10.268 21a2 2 0 0 0 3.464 0"}],["path",{d:"M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326"}]]];var Lr=["svg",Z,[["path",{d:"M12.409 13.017A5 5 0 0 1 22 15c0 3.866-4 7-9 7-4.077 0-8.153-.82-10.371-2.462-.426-.316-.631-.832-.62-1.362C2.118 12.723 2.627 2 10 2a3 3 0 0 1 3 3 2 2 0 0 1-2 2c-1.105 0-1.64-.444-2-1"}],["path",{d:"M15 14a5 5 0 0 0-7.584 2"}],["path",{d:"M9.964 6.825C8.019 7.977 9.5 13 8 15"}]]];var Tr=["svg",Z,[["path",{d:"M8 2v4"}],["path",{d:"M16 2v4"}],["rect",{width:"18",height:"18",x:"3",y:"4",rx:"2"}],["path",{d:"M3 10h18"}],["path",{d:"M8 14h.01"}],["path",{d:"M12 14h.01"}],["path",{d:"M16 14h.01"}],["path",{d:"M8 18h.01"}],["path",{d:"M12 18h.01"}],["path",{d:"M16 18h.01"}]]];var Qr=["svg",Z,[["path",{d:"m21 8-2 2-1.5-3.7A2 2 0 0 0 15.646 5H8.4a2 2 0 0 0-1.903 1.257L5 10 3 8"}],["path",{d:"M7 14h.01"}],["path",{d:"M17 14h.01"}],["rect",{width:"18",height:"8",x:"3",y:"10",rx:"2"}],["path",{d:"M5 18v2"}],["path",{d:"M19 18v2"}]]];var Fr=["svg",Z,[["path",{d:"M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"}],["circle",{cx:"7",cy:"17",r:"2"}],["path",{d:"M9 17h6"}],["circle",{cx:"17",cy:"17",r:"2"}]]];var Or=["svg",Z,[["path",{d:"M12 16v5"}],["path",{d:"M16 14v7"}],["path",{d:"M20 10v11"}],["path",{d:"m22 3-8.646 8.646a.5.5 0 0 1-.708 0L9.354 8.354a.5.5 0 0 0-.707 0L2 15"}],["path",{d:"M4 18v3"}],["path",{d:"M8 14v7"}]]];var Rr=["svg",Z,[["path",{d:"M20 6 9 17l-5-5"}]]];var Ir=["svg",Z,[["path",{d:"m9 18 6-6-6-6"}]]];var F0=["svg",Z,[["circle",{cx:"12",cy:"12",r:"10"}],["line",{x1:"12",x2:"12",y1:"8",y2:"12"}],["line",{x1:"12",x2:"12.01",y1:"16",y2:"16"}]]];var Gr=["svg",Z,[["rect",{width:"8",height:"4",x:"8",y:"2",rx:"1",ry:"1"}],["path",{d:"M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"}],["path",{d:"M12 11h4"}],["path",{d:"M12 16h4"}],["path",{d:"M8 11h.01"}],["path",{d:"M8 16h.01"}]]];var Ur=["svg",Z,[["circle",{cx:"12",cy:"12",r:"10"}],["polyline",{points:"12 6 12 12 16 14"}]]];var Hr=["svg",Z,[["rect",{width:"20",height:"14",x:"2",y:"5",rx:"2"}],["line",{x1:"2",x2:"22",y1:"10",y2:"10"}]]];var zr=["svg",Z,[["path",{d:"m21 21-6-6m6 6v-4.8m0 4.8h-4.8"}],["path",{d:"M3 16.2V21m0 0h4.8M3 21l6-6"}],["path",{d:"M21 7.8V3m0 0h-4.8M21 3l-6 6"}],["path",{d:"M3 7.8V3m0 0h4.8M3 3l6 6"}]]];var Nr=["svg",Z,[["path",{d:"M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"}],["circle",{cx:"12",cy:"12",r:"3"}]]];var jr=["svg",Z,[["path",{d:"m15 12-8.373 8.373a1 1 0 1 1-3-3L12 9"}],["path",{d:"m18 15 4-4"}],["path",{d:"m21.5 11.5-1.914-1.914A2 2 0 0 1 19 8.172V7l-2.26-2.26a6 6 0 0 0-4.202-1.756L9 2.96l.92.82A6.18 6.18 0 0 1 12 8.4V10l2 2h1.172a2 2 0 0 1 1.414.586L18.5 14.5"}]]];var O0=["svg",Z,[["path",{d:"M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"}],["path",{d:"M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"}]]];var Vr=["svg",Z,[["path",{d:"M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z"}],["circle",{cx:"16.5",cy:"7.5",r:".5",fill:"currentColor"}]]];var R0=["svg",Z,[["path",{d:"M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z"}],["path",{d:"M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12"}],["path",{d:"M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17"}]]];var qr=["svg",Z,[["rect",{width:"7",height:"9",x:"3",y:"3",rx:"1"}],["rect",{width:"7",height:"5",x:"14",y:"3",rx:"1"}],["rect",{width:"7",height:"9",x:"14",y:"12",rx:"1"}],["rect",{width:"7",height:"5",x:"3",y:"16",rx:"1"}]]];var $r=["svg",Z,[["line",{x1:"2",x2:"5",y1:"12",y2:"12"}],["line",{x1:"19",x2:"22",y1:"12",y2:"12"}],["line",{x1:"12",x2:"12",y1:"2",y2:"5"}],["line",{x1:"12",x2:"12",y1:"19",y2:"22"}],["circle",{cx:"12",cy:"12",r:"7"}],["circle",{cx:"12",cy:"12",r:"3"}]]];var Wr=["svg",Z,[["path",{d:"M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"}],["circle",{cx:"12",cy:"10",r:"3"}]]];var Yr=["svg",Z,[["path",{d:"M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z"}],["path",{d:"M15 5.764v15"}],["path",{d:"M9 3.236v15"}]]];var Zr=["svg",Z,[["path",{d:"m3 11 18-5v12L3 14v-3z"}],["path",{d:"M11.6 16.8a3 3 0 1 1-5.8-1.6"}]]];var Kr=["svg",Z,[["polygon",{points:"3 11 22 2 13 21 11 13 3 11"}]]];var Jr=["svg",Z,[["path",{d:"M5 12h14"}],["path",{d:"M12 5v14"}]]];var Xr=["svg",Z,[["path",{d:"M4.9 19.1C1 15.2 1 8.8 4.9 4.9"}],["path",{d:"M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5"}],["circle",{cx:"12",cy:"12",r:"2"}],["path",{d:"M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5"}],["path",{d:"M19.1 4.9C23 8.8 23 15.1 19.1 19"}]]];var At=["svg",Z,[["path",{d:"M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"}],["path",{d:"M21 3v5h-5"}],["path",{d:"M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"}],["path",{d:"M8 16H3v5"}]]];var et=["svg",Z,[["circle",{cx:"11",cy:"11",r:"8"}],["path",{d:"m21 21-4.3-4.3"}]]];var rt=["svg",Z,[["path",{d:"M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"}],["circle",{cx:"12",cy:"12",r:"3"}]]];var tt=["svg",Z,[["path",{d:"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"}],["path",{d:"M12 8v4"}],["path",{d:"M12 16h.01"}]]];var at=["svg",Z,[["path",{d:"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"}],["path",{d:"m9 12 2 2 4-4"}]]];var ot=["svg",Z,[["path",{d:"m15 15 6 6m-6-6v4.8m0-4.8h4.8"}],["path",{d:"M9 19.8V15m0 0H4.2M9 15l-6 6"}],["path",{d:"M15 4.2V9m0 0h4.8M15 9l6-6"}],["path",{d:"M9 4.2V9m0 0H4.2M9 9 3 3"}]]];var it=["svg",Z,[["path",{d:"M7 18v-6a5 5 0 1 1 10 0v6"}],["path",{d:"M5 21a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-1a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2z"}],["path",{d:"M21 12h1"}],["path",{d:"M18.5 4.5 18 5"}],["path",{d:"M2 12h1"}],["path",{d:"M12 2v1"}],["path",{d:"m4.929 4.929.707.707"}],["path",{d:"M12 12v6"}]]];var st=["svg",Z,[["circle",{cx:"12",cy:"12",r:"10"}],["circle",{cx:"12",cy:"12",r:"6"}],["circle",{cx:"12",cy:"12",r:"2"}]]];var lt=["svg",Z,[["path",{d:"M3 6h18"}],["path",{d:"M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"}],["path",{d:"M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"}],["line",{x1:"10",x2:"10",y1:"11",y2:"17"}],["line",{x1:"14",x2:"14",y1:"11",y2:"17"}]]];var I0=["svg",Z,[["path",{d:"m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"}],["path",{d:"M12 9v4"}],["path",{d:"M12 17h.01"}]]];var nt=["svg",Z,[["path",{d:"M18 6 6 18"}],["path",{d:"m6 6 12 12"}]]];var ft={LayoutDashboard:qr,Map:Yr,ClipboardList:Gr,ChartNoAxesCombined:Or,ShieldCheck:at,Settings:rt,House:O0,Car:Fr,CarFront:Qr,KeyRound:Vr,Siren:it,BicepsFlexed:Lr,Hammer:jr,Eye:Nr,CreditCard:Hr,Megaphone:Zr,CircleAlert:F0,LocateFixed:$r,MapPin:Wr,Clock:Ur,Plus:Jr,Expand:zr,Shrink:ot,ChevronRight:Ir,Search:et,Activity:Er,Radio:Xr,ArrowUpRight:Pr,Trash2:lt,X:nt,ShieldAlert:tt,Layers:R0,CalendarDays:Tr,Bell:_r,TriangleAlert:I0,Check:Rr,Navigation:Kr,Target:st,RefreshCw:At},G0=["Overview","Crime Map","Incidents","Statistics","My Watch Areas","Settings"],ve=(b,p=18)=>`<svg aria-hidden="true" width="${p}" height="${p}" viewBox="0 0 24 24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.9" fill="none">${(ft[b]||ft.CircleAlert)[2].map(([C,B])=>`<${C} ${Object.entries(B).map(([T,U])=>`${T}="${U}"`).join(" ")}/>`).join("")}</svg>`,Ea=Object.keys(ft).slice(0,6),ll={housebreaking:"House",armed_robbery:"Siren",vehicle_theft:"Car",hijacking:"KeyRound",theft_from_vehicle:"CarFront",assault:"BicepsFlexed",vandalism:"Hammer",suspicious:"Eye",fraud:"CreditCard",disturbance:"Megaphone",other:"CircleAlert"},fA=b=>String(b).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;"),yA=(b,p,C="",B="")=>`<button type="button" data-a="${b}" class="${B}" aria-label="${fA(p)}" title="${fA(p)}">${C?ve(C):""}${B.includes("only")?"":fA(p)}</button>`,nl=(b,p)=>Object.entries(b).map(([C,B])=>`<option value="${fA(C)}" ${String(p)===C?"selected":""}>${fA(B)}</option>`).join(""),le=b=>Object.fromEntries(b.map(p=>[p,p])),SA=(b,p,C,B)=>`<label>${p}<select name="${b}">${nl(C,B)}</select></label>`,Ce=(b,p,C,B,T="")=>`<label>${p}<input name="${b}" type="${C}" value="${fA(B)}" required ${T}></label>`,ZA=(b,p,C,B="1")=>`<label class="switch"><input type="checkbox" name="${b}" value="${fA(B)}" ${C?"checked":""}>${fA(p)}</label>`,VA=86400,EA=()=>Math.floor(Date.now()/1e3),U0=b=>new Date((b+7200)*1e3),LA=b=>b?U0(b).toISOString().slice(0,16).replace("T"," "):"No update yet";function He(b,p){let C=Math.PI/180,B=b.lat*C,T=p.lat*C,U=(p.lon-b.lon)*C,Y=Math.atan2(Math.sin(U)*Math.cos(T),Math.cos(B)*Math.sin(T)-Math.sin(B)*Math.cos(T)*Math.cos(U))/C,J=12742*Math.asin(Math.sqrt(Math.sin((T-B)/2)**2+Math.cos(B)*Math.cos(T)*Math.sin(U/2)**2));return[J,J<.05?"":["N","NE","E","SE","S","SW","W","NW"][(Math.round(Y/45)+8)%8]]}var Ke=(b,p)=>!b||!b.paused&&b.categories.includes(p.category)&&(p.uncertainty_m||0)<=b.radius*1e3&&He(b,p)[0]<=b.radius,H0=(b,p)=>`<span class="badge l${p.indexOf(b.severity)}">${ve(ll[b.category],19)}</span>`,z0="/crime-watch-za-assets/",Ma,Je=()=>Ma??=Promise.all(["places","base"].map(b=>fetch(z0+b+".json").then(p=>{if(!p.ok)throw Error();return p.json()}))).catch(b=>{throw Ma=null,b});var fl={TimesLIVE:"https://www.timeslive.co.za/news/",SAnews:"https://www.sanews.gov.za/",IOL:"https://iol.co.za/news/south-africa/","alerts.live":"https://alerts.live/"},Pa='<a href="https://safetyintelligence.communitywolf.com/" target="_blank" rel="noopener noreferrer">Powered by SIA \u2197</a>',_a=b=>`<span class="${b.status==="Available"?"mint":"amber"}">${fA(b.status)}</span> <small>Last successful check \xB7 ${LA(b.checked)} \xB7 Next check \xB7 ${LA(b.next)} SAST</small>`;function La(b){return Object.entries(b?.feeds||{}).map(([p,C])=>`<div class="source-info"><a href="${fl[p]}" target="_blank" rel="noopener noreferrer">${p==="alerts.live"?"Data: ":""}${fA(p)} \u2197</a> ${_a(C)}</div>`).join("")}function Ta(b){return`<section class="online">
 <h3>Regional monitoring</h3>
 ${ZA("news","National news and regional alerts",b.settings.news)}
 <small>TimesLIVE \xB7 SAnews \xB7 IOL \xB7 <a href="https://alerts.live/" target="_blank" rel="noopener noreferrer">Data: alerts.live</a> \xB7 Hourly \xB7 Personal non-commercial use only</small>
 <small>Open Overview to see topic counts. No report pins or notifications.</small>
 ${La(b.briefing)}
 <h3>Community Wolf \xB7 ${Pa}</h3>
 ${Fa(b.wolf)}
 ${ZA("security","Private security events",b.settings.security)}
 <small>Admin action \xB7 crime_watch_za.record_signal \xB7 Up to 100 events for seven days. Disable to clear.</small>
 </section>`}function Qa(b){let{briefing:p,signals:C,admin:B}=b.data,T=b.newsArea||"all",U=p?.groups.filter(eA=>T==="all"||eA.area===T)||[],Y=B&&C?.length?`<section><h3>Private security events</h3>
 <small>Admin only \xB7 SAST \xB7 Unverified \xB7 Separate from incident counts</small>
 <div class="scroll">${C.map(eA=>`<div class="digest"><b>${fA(eA.kind.replace("_"," "))}</b><span>${fA(eA.source)}</span><small>${LA(eA.time)}</small></div>`).join("")}</div></section>`:"";if(!p)return Y;let J=eA=>{let AA=U.filter(dA=>dA.sources.includes("alerts.live")===eA);return`<div><h3>${eA?"Regional alerts \xB7 Last seen":"News topics \xB7 Published"}</h3>
 <small>${eA?"Up to 30 days":"Up to 7 days"} \xB7 SAST</small>
 <div class="scroll">${AA.map(dA=>`<div class="digest"><b>${fA(dA.topic)} \xD7 ${Number(dA.count)}</b><span>${fA(dA.area)}</span><small>${fA(dA.sources.join(" + "))} \xB7 ${LA(dA.latest)}${EA()-dA.latest>VA?" \xB7 delayed":""}</small></div>`).join("")||"<p>No matching items in this snapshot</p>"}</div></div>`};return`<section class="online briefing"><div class="split"><div><h3>Regional monitoring</h3><small>Unverified topic matches \xB7 Independent of watch and incident filters</small></div>
 ${SA("newsArea","Province mentioned",{all:"All regions",...le([...p.regions,"Unspecified"])},T)}</div>
 <div class="split">${J(!1)}${J(!0)}</div>
 <small>Counts can overlap. Publication and last seen times may differ from occurrence. Follow local authorities for safety advice.</small>
 ${La(p)}</section>${Y}`}var Fa=b=>`<div class="source-info">${b?fA(b.place)+" \xB7 "+_a(b):"Disabled"}</div><small>Devices &amp; services \u2192 Crime Watch ZA \u2192 Reconfigure</small>
 <small>Partner key required. Only the chosen public place centre is sent daily and at startup. Provider charges may apply.</small>`;function Oa(b){return Object.entries(b?.cells||{}).map(([p,C])=>[p,C.value,C.computed]).filter(([p,C])=>{if(!Sa(p)||!Number.isFinite(C)||C<0||C>1)return!1;let[B,T]=Ba(p);return B>=-35&&B<=-22&&T>=16&&T<=33.1})}function Ra(b){let p=Oa(b);return`<strong>Community Wolf \xB7 ${Pa}</strong>${Fa(b)}
 ${p.length?`<div class="scorekey">0 <i></i> 1 \xB7 SIA safetyScore \xB7 ${p.length} ${p.length===1?"cell":"cells"}</div><small>Area model scores only. Blank cells have no usable score. Select a cell for its value and model date.</small>`:"<small>No usable area scores</small>"}`}function Ia(b,p){let C=Oa(p).map(([B,T,U])=>L.polygon(Da(B),{weight:2,color:"#edf3ff",fillColor:`hsl(${213+69*T},75%,${36+34*T}%)`,fillOpacity:.82,bubblingMouseEvents:!1}).bindPopup(`Community Wolf \xB7 SIA safetyScore \xB7 ${T}<br>Computed \xB7 ${LA(U)} SAST`).addTo(b));C.length&&b.fitBounds(L.featureGroup(C).getBounds(),{padding:[20,20],maxZoom:16,animate:!1})}var Ga=Object.fromEntries(`Overview|Oorsig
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
Table View precinct|Table View-polisiestasiegebied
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
Parklands pilot|Parklands-proefprojek
No automatic access to the local watch.|Geen outomatiese toegang tot die plaaslike wag nie.
Parklands watch reporting form \u2197|Parklands-wag se aanmeldingsvorm \u2197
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
`).map(b=>b.split("|"))),Ua=b=>b.split(" \xB7 ").map(p=>{let C=p.trim();return Object.hasOwn(Ga,C)?p.replace(C,Ga[C]):p.replace("Local reports only. Unverified","Slegs plaaslike insette. Onbevestig").replace("Local and watch reports. Unverified","Plaaslike en wagverslae. Onbevestig").replace("no live police feed.","geen regstreekse polisievoer nie.").replace("Alerts from ","Waarskuwings vanaf ").replace("Unverified reports","Onbevestigde verslae").replace(" selected. Empty periods can reflect missing coverage. Counts are not risk estimates."," gekies. Le\xEB tydperke kan onvolledige dekking aandui. Getalle is nie risikoskattings nie.").replace(" from centre"," vanaf die sentrum").replace(" from phone"," vanaf die foon").replace("Prior year","Vorige jaar").replace("Updated ","Opgedateer ").replace(" categories"," kategorie\xEB").replace(" / day "," / dag ")}).join(" \xB7 ");function Qe(b,p){if(!p)return;let C=document.createTreeWalker(b,NodeFilter.SHOW_TEXT),B;for(;B=C.nextNode();)B.parentElement&&!B.parentElement.closest("style,svg,.leaflet-container")&&(B.nodeValue=Ua(B.nodeValue));for(let T of b.querySelectorAll("[aria-label],[title],[placeholder]"))for(let U of["aria-label","title","placeholder"])T.hasAttribute(U)&&T.setAttribute(U,Ua(T.getAttribute(U)))}var ul="https://raw.githubusercontent.com/skstussy/ha-crime-watch-za/codex/history-v1/history.json",ut=async b=>{let p=await fetch(b,{credentials:"omit",referrerPolicy:"no-referrer",signal:AbortSignal.timeout(15e3)});if(!p.ok)throw Error("Unavailable");return p.json()},dt,Xe,pt=0;function dl(b,p){return!b||!/^[0-9a-f]{40}$/.test(b.revision)||JSON.stringify(b.codes)!==JSON.stringify(p.codes)||JSON.stringify(b.categories)!==JSON.stringify(p.categories)||!Object.keys(p.periods).every(C=>Object.hasOwn(b.periods,C))?!1:Object.entries(b.periods).every(([C,B])=>/^20\d\d Q[1-4]$/.test(C)&&Object.keys(p.categories).every(T=>Array.isArray(B[T])&&B[T].length===p.codes.length&&B[T].every(U=>U===null||Number.isInteger(U)&&U>=0&&U<=3e5)))}async function N0(b){if(!b.loadingHistory){b.loadingHistory=!0;try{dt??=Promise.all([ut(z0+"districts.json"),ut(z0+"history.json")]);let[p,C]=await dt;if(!p.features.every((B,T)=>B.properties.code===C.codes[T]))throw Error();if(b.geo=p,b.history=C,b.quarter=Object.hasOwn(C.periods,b.quarter)?b.quarter:Object.keys(C.periods).sort().at(-1),b.historyNote="Bundled archive",b.data?.auto_history){let B=b.quarter===Object.keys(C.periods).sort().at(-1);if(!Xe||EA()-pt>VA)try{let T=await ut(ul);if(!dl(T,Xe||C))throw Error();Xe=T,pt=EA()}catch{b.historyNote="Update unavailable \xB7 stored archive"}Xe&&(b.history=Xe,B&&(b.quarter=Object.keys(Xe.periods).sort().at(-1)),EA()-pt<=VA&&(b.historyNote="Archive checked"))}b.quarter=Object.hasOwn(b.history.periods,b.quarter)?b.quarter:Object.keys(b.history.periods).sort().at(-1)}catch{dt=null,b.historyNote="Archive unavailable"}finally{b.loadingHistory=!1,b.isConnected&&b.mode==="district"&&b.render()}}}var za=["#2b617b","#168576","#b89b36","#db6332","#c42e55"],Na=b=>b===null?"#656d7a":za[b===0?0:b<10?1:b<50?2:b<100?3:4];function ja(b){return b.history?`<div class="split">${SA("quarter","Calendar quarter",le(Object.keys(b.history.periods).sort().reverse()),b.quarter)}${SA("series","SAPS category",b.history.categories,b.series)}</div>
 <div class="legend">${["0","1\u20139","10\u201349","50\u201399","100+"].map((p,C)=>`<span><i style="color:${za[C]}"></i>${p}</span>`).join("")}<span><i style="color:#656d7a"></i>No data</span></div>
 <div id="district" aria-live="polite">Select a district</div>
 <small>Historical SAPS counts for entire police districts. Suburb search uses a place centre. Boundaries are approximate. Counts are not risk ratings.</small>
 <small>${b.historyNote} \xB7 <a href="https://github.com/afrith/crime-stats" target="_blank" rel="noopener">SAPS / Stats SA \xB7 Adrian Frith \u2197</a></small>`:`<p>${b.historyNote||"Loading district boundaries\u2026"}</p>`}function Ha([b,p],C){let B=!1;for(let T=0,U=C.length-1;T<C.length;U=T++){let[Y,J]=C[T],[eA,AA]=C[U];J>p!=AA>p&&b<(eA-Y)*(p-J)/(AA-J)+Y&&(B=!B)}return B}function pl(b,p,C){let{history:B,series:T,quarter:U,geo:Y}=b,J=Number(U.slice(0,4))*4+Number(U.at(-1))-1,eA=Array.from({length:8},(lA,hA)=>{let _A=J-7+hA,wA=`${Math.floor(_A/4)} Q${_A%4+1}`;return{q:wA,n:B.periods[wA]?.[T]?.[p]??null}}),AA=Math.max(1,...eA.map(lA=>lA.n??0)),dA=lA=>lA.every(hA=>hA.n!==null)?lA.reduce((hA,_A)=>hA+_A.n,0):null,uA=(lA,hA)=>{if(lA==null||hA==null)return"\u2014";let _A=lA-hA,wA=_A>0?"+":"";return wA+_A+(hA?` (${wA}${(_A/hA*100).toFixed(1)}%)`:"")},mA=dA(eA.slice(4)),PA=dA(eA.slice(0,4));function iA(lA){let hA=B.periods[U][T].filter((wA,XA)=>!lA||Y.features[XA].properties.province===C),_A=hA.filter(wA=>wA!=null);return`${_A.length?_A.reduce((wA,XA)=>wA+XA,0).toLocaleString("en-ZA"):"\u2014"} \xB7 ${_A.length}/${hA.length}${_A.length<hA.length?" \xB7 Partial":""}`}return`<div class="trend">${eA.map(({q:lA,n:hA})=>`<div title="${lA} \xB7 ${hA??"\u2014"}"><span>${hA??"\u2014"}</span><i style="height:${hA?Math.max(2,Math.round(44*hA/AA)):0}px"></i><small>${lA.slice(2)}</small></div>`).join("")}</div>
 <div class="source-info"><span>Quarter change \xB7 ${uA(eA[7].n,eA[6].n)}</span><span>Annual change \xB7 ${uA(eA[7].n,eA[3].n)}</span><span>Four quarters \xB7 ${mA??"\u2014"} \xB7 ${uA(mA,PA)}</span></div>
 <small>Selected quarter \xB7 Districts reporting \xB7 ${fA(C)} \xB7 ${iA(!0)} \xB7 ZA \xB7 ${iA(!1)}</small>`}function Va(b,p){if(!b.history)return;let{geo:C,history:B,quarter:T,series:U}=b,Y=B.periods[T][U],J=[],eA,AA=uA=>{eA&&eA.setStyle({weight:1,color:"#e5edf0"});let mA=C.features[uA],PA=b.root.querySelector("#district");if(!PA)return;if(!mA){PA.textContent="Select a district",Qe(PA,b.af);return}eA=J[uA],eA.setStyle({weight:3,color:"#fdf4a8"}).bringToFront();let iA=B.periods[Number(T.slice(0,4))-1+T.slice(4)]?.[U]?.[uA];PA.innerHTML=`<strong>${fA(mA.properties.name)} \xB7 ${fA(mA.properties.province)}</strong> &nbsp; ${T} \xB7 ${Y[uA]??"\u2014"} <span>${iA==null?"":" \xB7 Prior year "+iA}</span>${pl(b,uA,mA.properties.province)}`,Qe(PA,b.af)};C.features.forEach((uA,mA)=>{let PA=uA.geometry.type==="Polygon"?[uA.geometry.coordinates]:uA.geometry.coordinates,iA=L.polygon(PA.map(lA=>lA.map(hA=>hA.map(([_A,wA])=>[wA,_A]))),{weight:1,color:"#e5edf0",opacity:.72,fillColor:Na(Y[mA]),fillOpacity:.57,bubblingMouseEvents:!1}).on("click",()=>AA(mA)).addTo(p);J.push(iA)});let dA=()=>{let uA=p.getCenter();AA(J.findIndex((mA,PA)=>{if(!mA.getBounds().contains(uA))return!1;let iA=C.features[PA].geometry;return(iA.type==="Polygon"?[iA.coordinates]:iA.coordinates).some(lA=>Ha([uA.lng,uA.lat],lA[0])&&!lA.slice(1).some(hA=>Ha([uA.lng,uA.lat],hA)))}))};p.on("moveend",dA),dA()}async function qa(b,p,C){let[B]=await Je();if(b.map!==p)return;let T=new Map,U=new Map;for(let eA of B){let[,,AA,dA,uA]=eA;if(uA)continue;let mA=Math.floor(AA*10)*1e3+Math.floor(dA*10);U.has(mA)||U.set(mA,[]),U.get(mA).push(eA)}for(let eA of C){let AA,dA=2,uA=Math.floor(eA.lat*10)*1e3+Math.floor(eA.lon*10);for(let mA of[-1e3,0,1e3])for(let PA of[-1,0,1])for(let iA of U.get(uA+mA+PA)||[]){let[,,lA,hA,_A]=iA;if(_A||Math.abs(lA-eA.lat)>.02||Math.abs(hA-eA.lon)>.024)continue;let wA=He(eA,{lat:lA,lon:hA})[0];wA<dA&&(AA=iA,dA=wA)}AA&&T.set(AA,(T.get(AA)||0)+1)}let Y=0;T.size&&L.heatLayer(Array.from(T,([[,,eA,AA],dA])=>[eA,AA,Math.min(1,dA/5)]),{radius:34,maxZoom:12,minOpacity:.4}).addTo(p);for(let[[eA,,AA,dA],uA]of T)Y+=uA,L.circleMarker([AA,dA],{radius:Math.min(38,10+Math.sqrt(uA)*3),fillColor:Na(uA),fillOpacity:.85,weight:1,color:"#fff",bubblingMouseEvents:!1}).bindTooltip(fA(eA)+" \xB7 "+uA,{permanent:!0,direction:"top"}).addTo(p);let J=b.root.querySelector("#suburbCount");J&&(J.textContent=Y+" / "+C.length)}function $a(b,p){return p.length?`<div class="play">${yA("play",b.playing?"Pause":"Play")}<input aria-label="Timeline" name="frame" type="range" min="0" max="24" value="${b.frame}"><small id="time"></small></div>`:""}function mt(b){let p=b.data.reports.filter(J=>Ke(b.active,J)&&(b.source==="all"||b.source===J.source)&&J.time>EA()-29*VA),C=p.filter(J=>J.time>EA()-VA).length,B=p.length-C,T=B>=28&&new Set(p.slice(C).map(J=>Math.floor((EA()-J.time)/VA))).size>=14,U=b.data.metrics.availability==="Available"&&!Object.keys(b.data.online||{}).length;return`<div class="activity"><strong>${T?U?C>=Math.max(5,B/28*3)?"Increased reporting":C===0?"No recent reports":"Within reporting range":"Limited coverage":"Insufficient history"}</strong><span>${C} / 24 h \xB7 ${(B/28).toFixed(1)} / day (28 d)</span><span>${T&&U?"Moderate confidence":"Low confidence"} \xB7 Report volume only</span></div>`}var ml=Object.fromEntries(Array.from({length:100},(b,p)=>[p+1,p+1+" km"])),Ya=(b,p)=>/^device_tracker\.[a-z0-9_]+$/.test(b)&&p?.attributes?.source_type==="gps",Za=b=>["unavailable","unknown"].includes(b.state),Ka=b=>Math.floor(Date.parse(b.last_updated)/1e3),Ja=b=>Number.isFinite(b)&&b<=EA()+60&&EA()-b<1800,Xa=b=>Number.isFinite(b)&&b>0?"\xB1"+Math.ceil(b)+" m":"Accuracy unknown";function Wa(b,p){let C=b.slice(15),B=p?.attributes?.friendly_name,T=[C];if(B&&B!==C&&B!==b&&T.push(B),!p||Za(p))T.push("Unavailable");else{let U=Ka(p);Ja(U)?T.push(Xa(p.attributes.gps_accuracy),LA(U).slice(-5)+" SAST"):T.push("Stale update")}return T.join(" \xB7 ")}function Ao(b){let p=b.nearRadius,C=b.tracker,B=b.h?.states?.[C],T=AA=>({paused:!0,reason:AA,radius:p});if(!C)return T("Select your phone to see nearby reports.");if(!Ya(C,B)||Za(B))return T("GPS unavailable. Check Companion App location sharing.");let{latitude:U,longitude:Y,gps_accuracy:J}=B.attributes;if(!Number.isFinite(U)||!Number.isFinite(Y))return T("GPS unavailable. Check Companion App location sharing.");if(U<-35||U>-22||Y<16||Y>33.1)return T("Outside the South African map region.");let eA=Ka(B);return Ja(eA)?J!=null&&(!Number.isFinite(J)||J<0||J>p*1e3)?T("GPS accuracy is insufficient for this radius."):{lat:U,lon:Y,updated:eA,accuracy:J,radius:p,categories:Object.keys(b.data.categories)}:T("Tracker update missing or older than 30 minutes. Refresh your phone location.")}function eo(b){let p={"":"Select GPS tracker"};for(let[U,Y]of Object.entries(b.h?.states||{}))Ya(U,Y)&&(p[U]=Wa(U,Y));let C=Object.keys(p).length>1;b.tracker&&!p[b.tracker]&&(p[b.tracker]=Wa(b.tracker));let B=b.active,T=B.paused?C?B.reason:"No GPS tracker available. Check Companion App location sharing.":"Tracker updated \xB7 "+LA(B.updated)+" SAST \xB7 "+Xa(B.accuracy);return`<section class="nearby">
    <div class="split">${SA("tracker","Your phone",p,b.tracker)}${SA("nearRadius","Nearby radius",ml,b.nearRadius)}</div>
    ${b.tracker?`<small class="tracker-id">${fA(b.tracker)}</small>`:""}
    <div role="status" class="${B.paused?"amber":"mint"}">${T}</div>
    <small>Session only \xB7 No GPS alerts or online street tiles \xB7 Switch watches to stop</small>
    </section>`}var ht='<a href="https://forgemap.co.za/records" target="_blank" rel="noopener noreferrer">FORGE Map \u2197</a>';function to(b,p){return Object.entries(b||{}).map(([C,B])=>`<div class="source-info">
    <strong>${C==="FORGE Map"?ht:fA(C)}</strong>
    <span class="${B.status==="Available"?"mint":"amber"}">${fA(B.status)}</span>
    ${C==="Community network"&&B.providers!==void 0?`<span>Partner exports \xB7 ${Number(B.providers)}</span><span>Unavailable exports \xB7 ${Number(B.unavailable)}</span>`:""}
    <span>Feed total \xB7 ${Number(B.count)}</span>
    ${p?`<span>Matching filters \xB7 ${p.filter(T=>T.source===C).length}</span>`:""}
    <span>Latest in feed \xB7 ${LA(B.latest)}${B.latest?" SAST":""}</span>
    ${p?"":`<span>Last successful check \xB7 ${LA(B.checked)}${B.checked?" SAST":""}</span>
    <span>Next check \xB7 ${LA(B.next)} SAST</span>
    <span>${Number(B.skipped)} \xB7 Excluded</span>`}
  </div>`).join("")}function ro(b,p="FORGE Map by province"){return b?.provinces?`<details class="provinces"><summary>${p}</summary>
    <small>Full snapshot before filters \xB7 Accepted reports and latest occurrence \xB7 SAST</small>
    ${Object.entries(b.provinces).map(([C,B])=>`<div><strong>${fA(C)}</strong><span>${Number(B.count)}</span><span>${B.latest?LA(B.latest):"No reports in feed"}</span></div>`).join("")}
  </details>`:""}function ao(b){let p=b.settings?.network_url;return!b.admin||!p||!/^https:\/\/[a-zA-Z0-9.-]+\/v1\/reports\.json$/.test(p)?"":`<a target="_blank" rel="noopener noreferrer" href="${fA(new URL(p).origin)}/">Open reporting portal \u2197</a>`}function oo(b){let p=b.settings;return`<section class="online">
    <h3>Automatic incident feeds</h3>
    ${ZA("forge","FORGE Map news reports",p.forge)}
    <small>${ht} \xB7 Checks every six hours. Selected reports only. No specific break-in coverage.</small>
    <label>Authorised HTTPS watch feed<input type="url" name="watch_url" maxlength="512" autocomplete="off" placeholder="https://example.org/reports.json" value="${fA(p.watch_url||"")}"></label>
    <small>Optional public JSON or GeoJSON file. Permission required. No keys or private links. Checks every 15 minutes.</small>
    <small>Display only \xB7 No alerts \xB7 No phone or watch coordinates sent \xB7 Clear a source to remove its snapshot</small>
    <h3>Community network</h3>
    <label>Approved network feed<input type="text" name="network_url" maxlength="512" autocomplete="off" placeholder="https://example.org/v1/reports.json" value="${fA(p.network_url||"")}"></label>
    <small>Enter local for /config/crime_watch_za_community.json or an approved HTTPS URL ending in /v1/reports.json.</small>
    <small>Optional \xB7 Checks every five minutes. Display only. No automatic uploads. Use the separate portal to submit or moderate.</small>
    ${ao(b)}
    <small>Parklands pilot \xB7 No automatic access to the local watch.</small>
    <a href="https://pnw.sentinel-command.co.za/saysomething" target="_blank" rel="noopener noreferrer">Parklands watch reporting form \u2197</a>
    ${to(b.online)}
  </section>`}function io(b,p,C){let B=b.data.online||{};if(!Object.keys(B).length)return"";let T=!C.length&&p.find(Y=>Y.time>EA()-365*VA),U=T&&[7,30,90,365].find(Y=>Y>b.days&&T.time>EA()-Y*VA);return`<section class="coverage">
    ${SA("source","Report source",{all:"All sources",...le(b.sources)},b.source)}
    <div>${to(B,C)}
    <small>Partial coverage \xB7 Missing reports do not mean an area is safe.</small>
    ${B["FORGE Map"]?"<small>News reports are unclassified. Local break-ins may be missing.</small>":""}
    ${ro(B["FORGE Map"])}
    ${ro(B["Community network"],"Community reports by province")}
    ${B["Community network"]?ao(b.data):""}
    ${U?yA("older:"+U,"Show older matches","Clock","link"):""}</div>
  </section>`}function so(b){return b.source==="Community network"?`<p>Moderated \xB7 ${fA(b.origin)} \xB7 ${fA(b.province)} \xB7 Display only</p>
    <p>Approximate time \xB7 15 min \xB7 Location uncertainty \xB7 ${Number(b.uncertainty_m)} m</p>
    <small>Community reports are unverified. The marker represents an approximate area.</small>`:b.source!=="FORGE Map"?b.source==="Watch HTTPS"?"<p>Authorised watch snapshot \xB7 Display only</p>":"":`<p>${ht} \xB7 Crime &amp; Security \xB7 News report \xB7 Display only</p>
  <p>${b.approx_time?"Approximate time \xB7 ":""}Source location uncertainty \xB7 ${Number(b.uncertainty_m)} m</p>
  <small>Rounded point. The incident may fall outside your radius. Offence and severity are unclassified.</small>`}var c0=b=>[b.lat,b.lon];function lo(b,p,C,B,T){let U=T?"reports":b.mode,Y=b.data.areas[0],J=b.layers,eA=B||Y,AA=L.map(p,{minZoom:5,maxZoom:18,zoomControl:!1,scrollWheelZoom:!1,preferCanvas:!0,attributionControl:!1});b.map=AA,L.control.zoom({position:"topleft"}).addTo(AA),L.control.scale({imperial:!1}).addTo(AA),L.control.attribution({prefix:!1}).addAttribution('<a href="https://www.geonames.org/" target="_blank" rel="noopener">GeoNames</a> \xB7 Natural Earth').addTo(AA);let dA=L.circle(c0(eA),{radius:eA.radius*1e3,color:"#36d6b3",dashArray:"7 6",weight:2,fillOpacity:.06,interactive:!1});B&&J.radius&&U!=="district"&&U!=="wolf"&&dA.addTo(AA),b.view?AA.setView(b.view.center,b.view.zoom):B?AA.fitBounds(L.latLng(c0(eA)).toBounds(eA.radius*2e3),{padding:[10,10],maxZoom:14}):AA.setView([-28.7,24.5],5),AA.on("moveend",()=>{b.map!==AA||!AA._mapPane||U!=="wolf"&&(b.view={center:AA.getCenter(),zoom:AA.getZoom()})});let uA=new ResizeObserver(()=>AA.invalidateSize());uA.observe(p),AA.on("unload",()=>uA.disconnect());let mA=wA=>{let XA=b.root.querySelector(".mapnote");XA&&(XA.textContent=wA)},PA=L.layerGroup(),iA=L.layerGroup(),lA=J.streets&&!b.nearby&&U!=="wolf";function hA(){lA=!1,PA.addTo(AA),iA.addTo(AA)}if(lA){let wA=L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:18,attribution:'\xA9 <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'});wA.once("tileerror",()=>{b.map===AA&&(wA.remove(),hA(),mA("Street tiles unavailable \xB7 regional map"))}),wA.addTo(AA)}else hA();if(Je().then(([wA,XA])=>{if(b.map!==AA)return;let pe=L.canvas({pane:"tilePane",padding:.25});for(let[Fe,Se]of Object.entries({admin:{fillColor:"#192f45",fillOpacity:1,color:"#4b657a",weight:1},urban:{fillColor:"#223f54",fillOpacity:.95,stroke:!1},roads:{color:"#66839a",weight:1.65,opacity:.62,fill:!1}}))L.geoJSON(XA[Fe],{renderer:pe,interactive:!1,style:Se}).addTo(PA);function t0(){if(b.map!==AA||!AA._mapPane||(iA.clearLayers(),lA))return;let Fe=[],Se=AA.getBounds();for(let[j0,,a0,g0,V0]of wA){if(V0||!Se.contains([a0,g0]))continue;let Ne=AA.latLngToContainerPoint([a0,g0]);if(!Fe.some(we=>Math.abs(Ne.x-we.x)<105&&Math.abs(Ne.y-we.y)<36)&&(Fe.push(Ne),L.marker([a0,g0],{pane:"shadowPane",interactive:!1,keyboard:!1,icon:L.divIcon({className:"place",iconSize:[110,18],html:fA(j0)})}).addTo(iA),Fe.length>65))break}}AA.on("moveend",t0),t0()}).catch(()=>mA("Local geography unavailable")),b.nearby&&U!=="district"&&L.marker(c0(eA),{title:b.af?"Jou foon":"Your phone",zIndexOffset:-1e3,interactive:!1,keyboard:!1,icon:L.divIcon({className:"home phone",html:ve("Navigation",18),iconSize:[30,30]})}).addTo(AA),U==="wolf"){Ia(AA,b.data.wolf);return}if(U==="district"){Va(b,AA);return}if(U==="suburb"){qa(b,AA,C).catch(()=>mA("Search unavailable"));return}let _A=L.layerGroup().addTo(AA);b.replay=wA=>{if(_A.clearLayers(),J.heat&&wA.length&&L.heatLayer(wA.map(XA=>[XA.lat,XA.lon,.7]),{radius:30,blur:22,maxZoom:12,minOpacity:.35}).addTo(_A),J.markers){let XA=L.markerClusterGroup({showCoverageOnHover:!1,maxClusterRadius:44,iconCreateFunction:pe=>L.divIcon({className:"cluster",html:String(pe.getChildCount()),iconSize:[38,38]})});XA.addLayers(wA.map(pe=>L.marker(c0(pe),{title:b.data.categories[pe.category]+" \xB7 "+pe.severity,icon:L.divIcon({className:"marker",html:H0(pe,b.data.levels),iconSize:[34,34]})}).on("click",()=>b.detail(pe)))),XA.addTo(_A)}},b.replay(C),J.home&&!b.nearby&&L.marker(c0(Y),{title:"Home",zIndexOffset:900,icon:L.divIcon({className:"home",html:ve("House",19),iconSize:[32,32]})}).addTo(AA),!T&&b.data.admin&&!b.nearby&&AA.on("click",wA=>b.pin(wA.latlng))}var ct=`:host {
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
  background: #32d8b210;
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
  min-height: 460px;
  border-radius: 12px;
  overflow: hidden;
}
.main .canvas {
  min-height: 305px;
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
  accent-color: #21bf9e;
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
    min-height: 260px;
  }
  .canvas {
    min-height: 390px;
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

.pilot {
  display: flex;
  align-items: baseline;
  gap: 6px 18px;
  flex-wrap: wrap;
  border-left: 3px solid var(--accent);
}
.online a,
.coverage a,
.pilot a {
  color: var(--accent);
  font-size: 14px;
}
.coverage details + a {
  display: inline-block;
  margin-top: 8px;
}
.pilot details {
  width: 100%;
  font-size: 14px;
}
.pilot summary {
  cursor: pointer;
  color: var(--accent);
}
.pilot small {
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
`;var gt=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 104" fill="none"><path d="M48 5 89 20v27Q88 79 48 99 8 79 7 47V20Z" stroke="#53e7c0" stroke-width="7" fill="#0c1f35"/><path d="M48 79S23 54 23 38a25 25 0 0 1 50 0c0 16-25 41-25 41" fill="#ff606b"/><circle cx="48" cy="39" r="11" fill="#0b1a2c"/><circle cx="48" cy="39" r="6" fill="white"/></svg>
`;var gl={"Eastern Cape":[15.4,14.3],"Western Cape":[14.2,12.8],"KwaZulu-Natal":[10,8.8],Gauteng:[8.5,7.1],"Free State":[7.2,6.4],"North West":[5.3,6.2],"Northern Cape":[8.3,5.6],Mpumalanga:[5.5,5],Limpopo:[3,2.9]},xl={"Eastern Cape":[15.6,16.2],"Western Cape":[15.3,14.4],"KwaZulu-Natal":[10,9],Gauteng:[8.4,8.1],"Free State":[6.3,6.6],"Northern Cape":[5.3,6],Mpumalanga:[5.3,4.8],"North West":[5.7,5.1],Limpopo:[3.2,2.6]};function ze(b){let p=Math.max(...Object.values(b),1);return Object.entries(b).map(([C,B])=>`<div class="bar"><span>${fA(C)}</span><meter min="0" max="${p}" value="${B}"></meter><b>${B}</b></div>`).join("")}var A0=(b,p)=>`<section><h3>${b}</h3>${p}</section>`;function vl(b,p,C){let B={},T=U0(EA());T.setUTCHours(0,0,0,0),p==="month"&&T.setUTCDate(1),p==="week"&&T.setUTCDate(T.getUTCDate()-(T.getUTCDay()+6)%7);let U=EA()-C*VA,Y=EA()+1;for(;Y>U;){let J=T.getTime()/1e3-7200,eA=T.toISOString().slice(0,p==="month"?7:10);B[eA]=b.filter(AA=>AA.time>=J&&AA.time<Y).length,Y=J,p==="month"?T.setUTCMonth(T.getUTCMonth()-1):T.setUTCDate(T.getUTCDate()-(p==="week"?7:1))}return`<div class="scroll">${ze(B)}</div>`}function no(b,p,C){let B=b.compare==="jan"?gl:xl,{categories:T,areas:U}=b.data,Y=b.days,J=EA()-Y*VA,eA=C.filter(iA=>iA.time<=J&&iA.time>J-Y*VA),AA=iA=>p.reduce((lA,hA)=>{let _A=iA(hA);return lA[_A]=(lA[_A]||0)+1,lA},{}),dA=Object.fromEntries(Object.entries(AA(iA=>iA.lat.toFixed(2)+", "+iA.lon.toFixed(2))).filter(([,iA])=>iA>=3).sort((iA,lA)=>lA[1]-iA[1]).slice(0,6)),uA=U.map(iA=>[iA.name,b.data.reports.filter(lA=>lA.time>J&&Ke(iA,lA)&&(b.source==="all"||b.source===lA.source)&&(b.cat==="all"||b.cat===lA.category)&&(b.level==="all"||lA.severity===b.level)).length]).filter(([,iA])=>iA>=20),mA={},PA={};for(let iA of["Mon","Tue","Wed","Thu","Fri","Sat","Sun"])PA[iA]=0;for(let iA=0;iA<24;iA+=4)mA[String(iA).padStart(2,"0")+":00"]=0;for(let iA of p){let lA=U0(iA.time);PA[Object.keys(PA)[(lA.getUTCDay()+6)%7]]++,mA[Object.keys(mA)[Math.floor(lA.getUTCHours()/4)]]++}return`<p>Unverified reports \xB7 SAST \xB7 ${p.length} selected. Empty periods can reflect missing coverage. Counts are not risk estimates.</p>
 <div class="split">${A0("Report trend",SA("period","Group by",{day:"Day",week:"Week starting Monday",month:"Month"},b.period)+vl(p,b.period,Y))}
 ${A0("Comparison \xB7 rolling periods",(Y*2<=365?ze({Selected:p.length,Previous:eA.length}):"Previous year outside retention")+"<h3>Categories</h3>"+ze(AA(iA=>T[iA.category])))}
 ${A0("Day of week",ze(PA))}${A0("Time of day \xB7 4 h blocks",ze(mA))}
 ${A0("Hotspots \xB7 approximate grid",Object.keys(dA).length?ze(dA):"Requires 3 reports in the same rounded cell.")}
 ${A0("Watch areas \xB7 all matching watches",uA.length>1?ze(Object.fromEntries(uA))+"<p>Overlapping watches can share reports. Radius and category coverage vary.</p>":"Requires 20 reports in each of at least two watches.")}
 </div>
 <section><h3>South African crime statistics</h3>
 <a href="https://crimehub.org/topics/crime-statistics" target="_blank" rel="noopener noreferrer">ISS Crime Hub \u2197</a> \xB7 <a href="https://www.crimestatssa.com/" target="_blank" rel="noopener noreferrer">Crime Stats SA \u2197</a> \xB7 <a href="https://safesuburb.co.za/" target="_blank" rel="noopener noreferrer">SafeSuburb \u2197</a>
 <small>Historical comparisons only \xB7 No incident pins</small></section>
 <section class="saps"><small>Historical police statistics \xB7 fixed reference</small><h3>SAPS recorded murder rate per 100,000</h3>
 ${SA("compare","Period",{jul:"Jul\u2013Sep",jan:"Jan\u2013Mar"},b.compare||"jul")}
 <p>${b.compare==="jan"?"January\u2013March 2025 (grey) and January\u2013March 2026 (mint). Dashboard filters do not apply.":"July\u2013September 2025 (grey) and July\u2013September 2026 (mint). Dashboard filters do not apply."}</p>
 ${Object.entries(B).map(([iA,[lA,hA]])=>`<div class="bar"><span>${iA}</span><div><meter class="prev" max="18" value="${lA}"></meter><meter max="18" value="${hA}"></meter></div><b>${lA.toFixed(1)} \u2192 ${hA.toFixed(1)}</b></div>`).join("")}
 ${b.compare!=="jan"?'<a href="https://www.saps.gov.za/services/downloads/2026/2026-2027_-_2nd_Quarter_WEB.pdf#page=20" target="_blank" rel="noopener">SAPS Q2 2026/27 \xB7 p. 20 \u2197</a>':'<a href="https://www.saps.gov.za/services/downloads/2025/2025-2026_-_4th_Quarter_WEB.pdf#page=19" target="_blank" rel="noopener">SAPS Q4 2025/26 \xB7 page 19 \u2197</a>'}</section>`}var wl={dark:"Deep navy",light:"Light",auto:"Home Assistant"},xt={1:"24 hours",7:"7 days",30:"30 days",90:"90 days",365:"365 days"},e0=(b,p="")=>`<div class="line"><h3>${b}</h3>${p}</div>`,fo=(b,p,C,B)=>Ce(b,b==="lat"?"Latitude":"Longitude","number",B.toFixed(2),`min="${p}" max="${C}" step="0.01"`),uo=b=>`<div class="split">${fo("lat",-35,-22,b.lat)}${fo("lon",16,33.1,b.lon)}</div><p>Approximate coordinates only. Tap the Crime Map to choose another point.</p>`,r0=class b extends HTMLElement{static getConfigElement(){return document.createElement("crime-watch-za-editor")}static getStubConfig(){return{theme:"dark",start:"Overview",home:!1,days:7}}getCardSize(){return 12}getGridOptions(){return{columns:12,rows:"auto",min_columns:6}}constructor(){super(),this.root=this.attachShadow({mode:"open"}),this.addEventListener("fullscreenchange",()=>{!document.fullscreenElement&&this.full&&(this.full=!1,this.render())}),Object.assign(this,{area:"home",tracker:"",nearRadius:5,mode:"reports",series:"21",frame:24,followLink:()=>{let p=location.hash.match(/^#cwza-([a-f0-9]{24})$/)?.[1];if(!p){this.opened=null;return}if(this.config?.compact||!this.data||this.opened===p)return;let C=this.data.reports.find(B=>B.id===p);C?(this.opened=p,this.detail(C)):this.opening!==p&&(this.opening=p,this.refresh())},source:"all",cat:"all",level:"all",period:"day",limit:40,layers:{radius:!0,markers:!0,heat:!1,streets:!1}}),this.root.addEventListener("click",p=>{let C=p.target.closest?.("[data-a]")?.dataset.a;C&&this.action(C)}),this.root.addEventListener("submit",p=>{p.preventDefault(),this.save(p.target)}),this.root.addEventListener("change",p=>{let{name:C,value:B,checked:T}=p.target;if(C==="zone"){let U=B!=="";for(let Y of this.root.querySelectorAll("#watch [name=lat],#watch [name=lon]"))Y.disabled=U;return}if(!(p.target.closest("form,dialog")||C==="frame")){if(this.stopPlayback(),this.frame=24,C==="tracker"||C==="nearRadius"){if(!this.nearby)return;C==="tracker"?this.tracker=B:Number.isInteger(+B)&&+B>=1&&+B<=100&&(this.nearRadius=+B),this.view=null,this.limit=40,this.render();return}if(C==="mode"||C==="quarter"||C==="series"){C==="mode"&&(B==="wolf"||this.mode==="wolf")&&(this.view=null),B==="wolf"&&this.nearby&&this.switchArea("home"),this[C]=B,C==="mode"&&B==="district"&&N0(this),this.render();return}if(Object.hasOwn(this.layers,C))this.layers[C]=T;else if(["compare","newsArea","area","level","cat","period","days","source"].includes(C))C==="area"?this.switchArea(B):this[C]=C==="days"?Number(B):B,this.limit=40;else return;this.render()}}),this.root.addEventListener("input",p=>{p.target.name==="frame"&&(this.frame=+p.target.value,this.updateTime()),p.target.name==="search"&&this.search(p.target.value)})}get af(){return this.config?.language==="af"||(!this.config?.language||this.config.language==="auto")&&this.h?.language==="af"}stopPlayback(){clearInterval(this.playTimer),this.playing=!1}updateTime(){let p=this.root.querySelector("#time");if(!p)return;let C=this.end-(24-this.frame)*this.days*VA/24,B=this.rows.filter(T=>T.time<=C);p.textContent=LA(C)+" SAST \xB7 "+B.length,this.root.querySelector("[name=frame]").value=this.frame,this.replay?.(B)}setConfig(p){this.nearby&&this.switchArea("home"),this.config={...b.getStubConfig(),...p},this.expanded=!1,this.tab=Math.max(0,G0.indexOf(this.config.start)),this.layers.home=!!this.config.home,this.days=Object.hasOwn(xt,p.days)?Number(p.days):7,this.data&&this.render()}set hass(p){let C=this.h?.connection!==p.connection||this.h?.user?.id!==p.user?.id,B=this.h?.themes?.darkMode!==p.themes?.darkMode,T=this.nearby&&this.tracker&&this.h?.states?.[this.tracker]!==p.states?.[this.tracker];C&&(this.nearby&&this.switchArea("home"),this.data=null,this.dirty=!1,this.render()),this.h=p,C||!this.loaded?this.refresh():T&&this.data&&this.isConnected?(this.view=null,this.render()):B&&this.config.theme==="auto"&&this.render()}connectedCallback(){window.addEventListener("hashchange",this.followLink),this.timer=setInterval(()=>this.refresh(),3e4),this.h&&this.refresh(),this.data&&this.render()}disconnectedCallback(){window.removeEventListener("hashchange",this.followLink),this.stopPlayback(),clearInterval(this.timer),clearTimeout(this.locationExpiry),this.nearby&&(this.switchArea("home"),this.root.replaceChildren()),this.pendingMap?.disconnect(),this.pendingMap=null;let p=this.map;this.map=null,p?.off("moveend"),p?.remove()}async refresh(){if(!(!this.h||!this.isConnected||this.loading||this.busy)){this.loading=!0,this.loaded=!0;try{let p=this.h.connection,C=await this.call("get",this.tab===5||!this.data?.revision?{}:{revision:this.data.revision});if(p!==this.h.connection)return;let B=C.unchanged?this.data:C;if(this.busy)return;if(!C.unchanged&&JSON.stringify(B)!==JSON.stringify(this.data)||this.error||this.expiry<=EA()){if(this.root.querySelector("dialog[open]")||this.root.activeElement?.closest("form")||this.root.activeElement?.name==="search"||this.dirty)return;this.data=B,this.error="",this.render()}}catch(p){this.dirty=!1,this.full=!1,this.error=p.message||"Connection lost",this.data=null,this.render()}finally{this.loading=!1}}}call(p,C={}){return this.h.callWS({type:"crime_watch_za/dashboard",op:p,payload:C})}async commit(p,C){if(!this.busy){this.busy=!0;try{this.data=await this.call(p,C),this.dirty=!1,this.error="",this.render(),p==="report"&&(this.root.querySelector("output").textContent=this.af?"Plaaslike verslag gestoor":"Local report saved")}catch(B){let T=this.root.querySelector("dialog[open] output")||this.root.querySelector("#settings output")||this.root.querySelector("output");T&&(T.textContent=B.message||"Unable to save. Check connection.")}finally{this.busy=!1}}}get nearby(){return this.area==="nearby"}switchArea(p){this.area=p,this.view=null,this.tracker="",this.nearRadius=5,this.location=null,clearTimeout(this.locationExpiry)}get origin(){return this.area==="parklands"?this.active:this.nearby&&!this.location?.paused?this.location:this.data.areas[0]}get active(){return this.nearby?this.location:this.area==="parklands"?{id:"parklands",name:"Parklands",lat:-33.8144,lon:18.5025,radius:5,categories:Object.keys(this.data.categories)}:this.data.areas.find(p=>p.id===this.area)}get sources(){return[...new Set([...Object.keys(this.data.online||{}),...this.data.reports.map(p=>p.source)])]}get filtered(){return this.data.reports.filter(p=>Ke(this.active,p)&&(this.source==="all"||this.source===p.source)&&(this.cat==="all"||this.cat===p.category)&&(this.level==="all"||this.level===p.severity))}row(p){let[C,B]=He(this.origin,p);return`<button class="report" data-a="detail:${p.id}">${H0(p,this.data.levels)}<span><strong>${this.data.categories[p.category]}</strong><small>${p.approx_time?"\u2248 ":""}${LA(p.time)} \xB7 ${p.source}</small></span><span class="right"><strong class="l${this.data.levels.indexOf(p.severity)}">${p.severity}</strong><small>${C.toFixed(1)} km ${B}</small></span></button>`}list(p,C){return p.length?p.slice(0,C).map(B=>this.row(B)).join(""):`<div class="empty">${ve("ClipboardList",32)}<strong>No matching reports</strong><span>Reports may be missing. This does not establish safety.</span>${this.active&&!this.active.paused?yA("historyHere","Historical district statistics","Map","link"):""}</div>`}mapPanel(p){let C=this.layers,B=p&&this.mode==="district";return`<section class="mapbox">${e0("Crime map",p?yA("locate","Reset view","LocateFixed"):yA("tab:1","Explore","ArrowUpRight","link"))}
  ${p?`${SA("mode","Map layer",{reports:"Incident reports",district:"Historical SAPS districts",suburb:"Suburb report density",...this.data.admin?{wolf:"Community Wolf \xB7 Area scores"}:{}},this.mode)}${this.mode==="wolf"?"":`<div class="search">${ve("Search")}<input name="search" aria-label="Search places" placeholder="Find suburb, town or province" autocomplete="off"><div id="results"></div></div>`}
  ${B?ja(this):this.mode==="wolf"?Ra(this.data.wolf):this.mode==="suburb"?'<small>Unverified reports grouped by nearest indexed place within 2 km \xB7 <b id="suburbCount"></b></small>':`${$a(this,this.rows)}<div class="tools">${Object.entries({markers:"Reports",heat:"Heatmap",radius:"Radius",...this.nearby?{}:{home:"Home pin",streets:"Online streets"}}).map(([T,U])=>ZA(T,U,C[T])).join("")}</div>
  ${this.nearby?"":`<small>Online streets share the viewed region with OpenStreetMap. ${this.data.admin?"Tap the map to report or add a watch.":""}</small>`}`}`:""}
  <div class="canvas"><div id="map"></div>${yA("full",this.full?"Exit fullscreen":"Fullscreen",this.full?"Shrink":"Expand","only float")}<div class="mapnote"></div></div>
  ${p&&this.mode!=="reports"?"":`<div class="legend">${this.data.levels.map((T,U)=>`<span><i class="l${U}"></i>${T}</span>`).join("")}${this.data.online?.["FORGE Map"]?'<span><i class="l-1"></i>Unrated</span>':""}<span>Approximate</span></div>`}</section>`}overview(p){let C=p.filter(T=>this.data.levels.indexOf(T.severity)>1).length,B=p.length?Math.min(...p.map(T=>He(this.origin,T)[0])).toFixed(1)+" km":"\u2014";return`${mt(this)}${p.length&&this.active&&!this.active.paused?yA("historyHere","Historical district statistics","Map","link"):""}<div class="metrics">${[["Radio","Reports",p.length,"mint"],["ShieldAlert","High priority",C,"red"],["Navigation",this.area==="parklands"?"Nearest to centre":this.nearby?"Nearest to phone":"Nearest to home",B,"amber"],["Target","Watch areas",this.data.areas.length,"blue"]].map(([T,U,Y,J])=>`<section><span class="tile ${J}">${ve(T,22)}</span><div><small>${U}</small><b>${Y}</b></div></section>`).join("")}</div>
  <div class="main">${this.mapPanel(!1)}<section>${e0("Recent incidents",yA("tab:2","View all","ChevronRight","link"))}<small>Unverified \xB7 ${this.area==="parklands"?"distance from centre":this.nearby?"distance from phone":"distance from home"}</small>${this.list(p,5)}</section></div>${Qa(this)}`}watches(){let{admin:p,areas:C}=this.data;return`${e0("My Watch Areas",p?yA("add","New area","Plus","primary"):"")}<div class="split">${C.map(B=>`<section>${e0(fA(B.name),yA("focus:"+B.id,"Show on map","MapPin","only"))}
  ${B.zone?`<p>${fA(B.zone)} \xB7 ${B.paused?"Zone unavailable \xB7 watch paused":"Zone linked"}</p>`:""}<p>${B.kind} \xB7 ${B.radius} km \xB7 ${B.categories.length} categories</p>
  <p>${B.alerts?"Alerts from "+B.severity:"Alerts disabled"} \xB7 ${B.start===B.end?"No quiet hours":"Quiet "+B.start+" \u2013 "+B.end}</p>
  ${p?yA("edit:"+B.id,"Edit watch","Settings"):""}</section>`).join("")}</div>`}settings(){let{admin:p,settings:C,targets:B,feed:T}=this.data;return p?`<form id="settings">${oo(this.data)}${Ta(this.data)}<div class="split"><section><h3>Notifications</h3>
  ${ZA("alerts","Send notifications",C.alerts)}
  ${SA("companion","Delivery target",Object.hasOwn(B,C.companion)?B:{...B,[C.companion]:"Unavailable device"},C.companion)}
  ${ZA("daily","Daily summary",C.daily)}${ZA("weekly","Weekly summary on Mondays",C.weekly)}
  ${Ce("dashboard_path","Mobile dashboard path","text",C.dashboard_path||"/crime-watch-za/0")}
  ${Ce("summary_hour","Summary hour \xB7 SAST","number",C.summary_hour,'min="0" max="23"')}
  <p>Watch thresholds and quiet hours are set under My Watch Areas. Automation triggers remain enabled when delivery is off.</p></section>
  <section><h3>Sources & privacy</h3>${ZA("import_feed","Read authorised watch file",C.import_feed)}
  ${SA("feed_entity","Authorised HA sensor",{none:"Disabled",...le([...this.data.feeds||[],...C.feed_entity&&C.feed_entity!=="none"?[C.feed_entity]:[]])},C.feed_entity||"none")}
  <small>${fA(this.data.sensor?.status||"")} ${this.data.sensor?.modified?LA(this.data.sensor.modified):""}</small>
  ${ZA("auto_history","Check GitHub for district updates",C.auto_history)}
  <small>Checks the public archive on map open. No coordinates or reports are sent.</small>
  <p>Local reports are always available. Only enable imports with permission. Reads /config/crime_watch_za.json every 5 minutes.</p>
  ${T.attempt?`<p>Last attempt \xB7 ${LA(T.attempt)}<br>File modified \xB7 ${LA(T.modified)}</p>`:""}
  ${ZA("shared","Share dashboard with all HA users",C.shared)}
  <p>Includes watch names, coordinates and home location. Sensor access follows Home Assistant permissions.</p>
  <p>Never enter personal details. Reports are retained for up to 365 days or 5,000 records.</p></section></div>
  <output role="alert"></output><button class="primary">Save settings</button></form>`:"<section>Only administrators can configure Crime Watch ZA.</section>"}render(){this.stopPlayback(),this.replay=null,this.pendingMap?.disconnect(),this.pendingMap=null;let p=this.map;this.map=null,p?.off("moveend"),p?.remove();let C=this.data;clearTimeout(this.locationExpiry),this.location=this.nearby&&C?Ao(this):null,this.location?.paused?(this.view=null,this.full=!1,document.fullscreenElement===this&&document.exitFullscreen?.()):this.location&&(this.locationExpiry=setTimeout(()=>this.render(),Math.max(1,(this.location.updated+1800)*1e3-Date.now())));let B=this.config.theme==="light"||this.config.theme==="auto"&&!this.h?.themes?.darkMode,T="",U=[];if(C){!this.active&&this.area!=="all"&&(this.area="home"),(!Object.keys(C.online||{}).length||!this.sources.includes(this.source))&&(this.source="all"),!C.online?.["FORGE Map"]&&this.level==="Unrated"&&(this.level="all");let J=this.filtered;U=J.filter(mA=>mA.time>EA()-this.days*VA),this.end=EA(),this.rows=U;let eA=C.admin&&!this.nearby&&this.area!=="parklands"&&this.config.one_tap&&!this.active?.paused?yA("quickSave:suspicious",this.af?"Meld verdagte aktiwiteit nou":"Report suspicious activity now","Siren","urgent"):"";this.mode==="wolf"&&(!C.admin||this.nearby)&&(this.mode="reports");let AA=this.tab===1&&["district","wolf"].includes(this.mode),dA=C.metrics.availability,uA=SA("area","Watch",Object.fromEntries([...C.areas.map(mA=>[mA.id,mA.name+" \xB7 "+mA.radius+" km"]),["nearby","Near me"],["parklands","Parklands \xB7 5 km"],["all","All reports"]]),this.area);T=`<header><div class="brand">${gt}<div><h2>Crime Watch <span>ZA</span></h2><small>Neighbourhood monitoring</small></div></div><div class="status ${["Available","Local only"].includes(dA)?"mint":"amber"}"><i></i>${C.briefing||C.wolf?"Reports \xB7 ":""}${dA}</div>
   ${C.admin&&!this.nearby&&this.area!=="parklands"?yA("quick","Quick report","Siren"):""}${C.admin&&!this.nearby&&this.area!=="parklands"?yA("report","Add report","Plus","primary"):""}</header>
   ${eA}<output role="status"></output><nav>${G0.map((mA,PA)=>yA("tab:"+PA,mA,Ea[PA],this.tab===PA?"chosen":"")).join("")}</nav>
   ${this.tab<4&&!AA?`<div class="filters">${uA}
   ${SA("days","Period",xt,this.days)}${SA("cat","Category",{all:"All categories",...C.categories},this.cat)}${SA("level","Severity",{all:"All levels",...le(C.levels),...C.online?.["FORGE Map"]?{Unrated:"Unrated"}:{}},this.level)}</div>
   <div class="notice">${ve("CircleAlert",16)}<span>${Object.keys(C.online||{}).length?"":dA==="Local only"?"Local reports only. ":dA==="Available"?"Local and watch reports. ":"Watch feed "+dA.toLowerCase()+". Showing saved reports. "}Unverified \xB7 no live police feed.</span><span>${C.metrics.updated?"Updated ":""}${LA(C.metrics.updated)} \xB7 SAST</span></div>`:""}
   ${this.tab<4&&!AA&&!this.location?.paused?io(this,J,U):""}
   ${this.area==="parklands"&&this.tab<4&&!AA?`<section class="pilot"><strong>Parklands \xB7 Western Cape</strong><small>Public suburb centre \xB7 View only \xB7 No watch alerts</small>
   ${C.online?.["Community network"]?"":"<small>Community network disconnected</small>"}
   <a href="https://pnw.sentinel-command.co.za/saysomething" target="_blank" rel="noopener noreferrer">Parklands watch reporting form \u2197</a>
    <details><summary>Table View precinct \xB7 Historical burglaries</summary>
    <p>Residential burglaries \xB7 Entire police precinct \xB7 Includes other suburbs</p>
    <a href="https://safesuburb.co.za/western-cape/city-of-cape-town/table-view/parklands/" target="_blank" rel="noopener noreferrer">Apr 2025 \u2013 Mar 2026 \xB7 414 \xB7 SafeSuburb \u2197</a>
    <br><a href="https://www.incidentwatch.co.za/police-stats/table-view" target="_blank" rel="noopener noreferrer">Jul \u2013 Sep 2026 \xB7 66 \xB7 IncidentWatch \u2197</a>
    <small>Fixed references \xB7 Independent of map filters</small></details></section>`:""}
   ${this.nearby?(AA?uA:"")+eo(this):AA&&this.mode==="district"?uA:""}
   ${this.location?.paused?"":[()=>this.overview(U),()=>this.mapPanel(!0),()=>`<section>${e0("Incidents \xB7 "+U.length)}<small>Unverified \xB7 ${this.area==="parklands"?"distance from centre":this.nearby?"distance from phone":"distance from home"}</small>${this.list(U,this.limit)}${U.length>this.limit?yA("more","Show more"):""}</section>`,()=>no(this,U,J),()=>this.watches(),()=>this.settings()][this.tab]()}
   <dialog></dialog>`,this.config.compact&&!this.expanded?T=`<header><div class="brand">${gt}<h3>Crime Watch ZA</h3></div>${yA("expand","Open","Expand","only")}</header>${eA}<output role="status"></output>${mt(this)}<small>${fA(dA)} \xB7 Unverified \xB7 ${this.days} d</small>${this.list(U,2)}<dialog></dialog>`:this.config.compact&&(T=yA("expand","Collapse","Shrink")+T)}else T=`<section>${fA(this.error||"Loading Crime Watch ZA\u2026")} ${yA("retry","Retry","RefreshCw")}</section>`;this.root.innerHTML=`<style>/* required styles */\r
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
${ct}</style><ha-card class="${this.config.compact&&!this.expanded?"compact":""} ${B?"light":""} ${this.full?"full":""}"><main>${T}</main></ha-card>`,Qe(this.root,this.af),this.expiry=this.tab===3?EA()+60:Math.min(...U.map(J=>J.time+this.days*VA),1/0),this.expiry=Math.min(this.expiry,EA()+60);let Y=this.root.querySelector("#map");if(Y&&this.isConnected){let J=()=>{!Y.isConnected||!Y.clientWidth||!Y.clientHeight||(this.pendingMap?.disconnect(),this.pendingMap=null,lo(this,Y,U,this.active,this.tab===0),this.frame!==24&&this.root.querySelector("#time")&&this.updateTime())};Y.clientWidth&&Y.clientHeight?J():(this.pendingMap=new ResizeObserver(J),this.pendingMap.observe(Y))}if(this.tab===1&&this.mode==="reports"&&this.root.querySelector("#time")){let J=this.root.querySelector("#time");this.frame===24&&(J.textContent=LA(this.end)+" SAST \xB7 "+U.length)}this.followLink(),this.root.querySelector("#settings")?.addEventListener("input",()=>this.dirty=!0)}modal(p,C){let B=this.root.querySelector("dialog");B.innerHTML=e0(fA(p),yA("close","Close","X","only"))+C+'<output role="alert"></output>',Qe(B,this.af),B.open||B.showModal()}detail(p){let[C,B]=He(this.origin,p);this.modal(this.data.categories[p.category],`${p.ack?`<p>Acknowledged \xB7 ${LA(p.ack)} SAST</p>`:""}<p>${p.severity} \xB7 ${p.source} \xB7 Unverified</p>${so(p)}<p>Occurred ${p.approx_time?"\u2248 ":""}${LA(p.time)} SAST<br>Received ${LA(p.received)} SAST ${p.received-p.time>3600?"\xB7 delayed":""}</p><p>Approx. ${C.toFixed(1)} km ${B} ${this.area==="parklands"?"from centre":this.nearby&&!this.location?.paused?"from phone":"from home"}<br>${p.lat.toFixed(2)}, ${p.lon.toFixed(2)}</p>${yA("show:"+p.id,"Show on map","MapPin")} ${this.data.admin&&p.source==="Local"?yA("remove_report:"+p.id,"Remove","Trash2"):""}`)}pin(p){this.point={lat:p.lat,lon:p.lng},this.modal("Selected map point",`<p>${p.lat.toFixed(2)}, ${p.lng.toFixed(2)}</p>${yA("here","Add report","Plus")} ${yA("watchhere","Add watch","ShieldCheck")}`)}report(p){this.modal("Add local report",`<form id="report">${SA("category","Category",this.data.categories,"other")}${SA("severity","Severity",le(this.data.levels),"Moderate")}${Ce("time","Occurred \xB7 SAST","datetime-local",LA(EA()).replace(" ","T"))}${uo(p)}<p>Unverified. Saving can trigger notifications.</p><button class="primary">Save report</button></form>`)}edit(p,C){let B=p?.id==="home";if(this.modal(p?"Edit watch":"New watch",`<form id="watch" data-id="${p?.id||""}">
  ${B?"Home \xB7 HA location":Ce("name","Label \xB7 avoid private names or addresses","text",p?.name||"",'maxlength="32"')+SA("kind","Type",le(["Work","School","Custom"]),p?.kind||"Custom")+SA("zone","Follow HA zone",{"":"Manual coordinates",...this.data.zones,...p?.zone?{[p.zone]:this.data.zones?.[p.zone]||p.zone}:{}},p?.zone||"")+uo(p||C)}
  ${Ce("radius","Radius \xB7 km","number",p?.radius||5,'min="1" max="100"')}
  <fieldset><legend>Categories</legend>${Object.entries(this.data.categories).map(([T,U])=>ZA("categories",U,!p||p.categories.includes(T),T)).join("")}</fieldset>
  ${ZA("alerts","Enable watch alerts",p?.alerts??!0)}
  ${SA("severity","Minimum severity",le(this.data.levels),p?.severity||"Low")}
  <div class="split">${Ce("start","Quiet from","time",p?.start||"00:00")}${Ce("end","Until \xB7 SAST","time",p?.end||"00:00")}</div>
  <p>Equal times disable quiet hours.</p><button class="primary">Save watch</button> ${p&&!B?yA("delete:"+p.id,"Remove","Trash2"):""}</form>`),p?.zone)for(let T of this.root.querySelectorAll("#watch [name=lat],#watch [name=lon]"))T.disabled=!0}save(p){let C=new FormData(p),B=Object.fromEntries(C);for(let T of["radius","lat","lon","summary_hour"])C.has(T)&&(B[T]=Number(B[T]));for(let T of p.querySelectorAll("input[type=checkbox]"))B[T.name]=T.checked;p.id==="report"&&(B.time+=":00+02:00"),p.id==="watch"&&(B.categories=C.getAll("categories"),B.id=p.dataset.id),this.commit(p.id,B)}async search(p){let C=this.root.querySelector("#results"),B=p.toLowerCase().trim();if(C.innerHTML="",!(B.length<2))try{let[T]=await Je();if(this.root.querySelector("[name=search]")?.value!==p)return;this.results=T.filter(([U])=>U.toLowerCase().includes(B)).sort(([U],[Y])=>Number(Y.toLowerCase().startsWith(B))-Number(U.toLowerCase().startsWith(B))).slice(0,10),C.innerHTML=this.results.map(([U,Y,,,J],eA)=>yA("place:"+eA,U+" \xB7 "+(J?"Province":Y))).join("")||"No indexed place"}catch{C.textContent="Search unavailable"}}action(p){let[C,B]=p.split(":");if(this.nearby&&["quick","quickSave","report","here","watchhere"].includes(C))return;let T=this.data?.areas[0],U=this.data?.reports.find(Y=>Y.id===B);switch(C){case"older":if(![7,30,90,365].includes(Number(B)))return;this.days=Number(B),this.frame=24,this.limit=40;break;case"historyHere":this.expanded=!0,this.view=null,this.tab=1,this.mode="district",this.series="21",N0(this);break;case"expand":this.expanded=!this.expanded,!this.expanded&&this.nearby&&this.switchArea("home");break;case"quick":{let Y=this.active||T;return Y.paused?this.modal("Zone unavailable \xB7 watch paused",""):this.modal("Quick report",`<p>${fA(Y.name)} \xB7 Moderate \xB7 SAST</p><p>Tap a category to immediately save an unverified report at the rounded watch centre. Alerts may be sent.</p><div class="split">${Object.entries(this.data.categories).map(([J,eA])=>yA("quickSave:"+J,eA)).join("")}</div>`)}case"quickSave":{let Y=this.active||T;return this.commit("report",{lat:+Y.lat.toFixed(2),lon:+Y.lon.toFixed(2),time:EA()-1,severity:"Moderate",category:B})}case"play":{let Y=this.root.querySelector("[data-a=play]"),J=()=>{Y.textContent=this.playing?"Pause":"Play",Y.title=Y.ariaLabel=Y.textContent,Qe(Y,this.af)};if(this.playing){this.stopPlayback(),J();return}this.frame===24&&(this.frame=0),this.playing=!0,J(),this.updateTime(),this.playTimer=setInterval(()=>{this.frame++,this.updateTime(),this.frame===24&&(this.stopPlayback(),J())},850);return}case"retry":return this.refresh();case"tab":this.tab=Number(B),this.tab>=4&&this.nearby&&this.switchArea("home"),this.frame=24,this.tab===1&&this.mode==="district"&&N0(this),this.dirty=!1,this.full=!1;break;case"more":this.limit+=40;break;case"full":this.full=!this.full,this.full?this.requestFullscreen?.().catch(()=>{}):document.fullscreenElement===this&&document.exitFullscreen?.();break;case"close":return this.root.querySelector("dialog").close();case"report":return this.report(this.active||T);case"here":return this.report(this.point);case"add":return this.edit(null,T);case"watchhere":return this.edit(null,this.point);case"edit":return this.edit(this.data.areas.find(Y=>Y.id===B));case"detail":return this.detail(U);case"delete":case"remove_report":return this.modal("Confirm removal",yA("confirm:"+B+":"+C,"Remove permanently","Trash2"));case"confirm":return this.commit(p.split(":")[2],{id:B});case"focus":this.switchArea(B),this.mode="reports",this.view=null,this.tab=1;break;case"locate":this.view=null;break;case"show":this.mode="reports",this.expanded=!0,this.frame=24,(!this.nearby||!this.rows.includes(U))&&(this.switchArea("all"),this.cat=this.level=this.source="all",this.days=365),this.view={center:[U.lat,U.lon],zoom:14},this.tab=1,this.layers.markers=!0;break;case"place":{let[,,Y,J,eA]=this.results[B];this.switchArea("all"),this.view={center:[Y,J],zoom:eA?7:13};break}}this.render()}},vt=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this.shadowRoot.addEventListener("change",p=>{let{name:C,value:B,checked:T}=p.target;this.config={...this.config,[C]:["home","compact","one_tap"].includes(C)?T:C==="days"?Number(B):B},this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:this.config},bubbles:!0,composed:!0}))})}setConfig(p){this.config={...r0.getStubConfig(),...p},this.shadowRoot.innerHTML=`<style>${ct}</style><ha-card><main>${SA("theme","Colour theme",wl,this.config.theme)}${SA("start","Opening tab",le(G0),this.config.start)}${SA("days","Report period",xt,this.config.days)}${ZA("home","Show home marker",this.config.home)}${ZA("one_tap","One tap to report suspicious activity at the watch centre (sends alerts)",this.config.one_tap)}${ZA("compact","Compact overview",this.config.compact)}${SA("language","Language",{auto:"Home Assistant",en:"English",af:"Afrikaans"},this.config.language||"auto")}</main></ha-card>`,Qe(this.shadowRoot,this.config.language==="af")}},wt=class extends r0{static getStubConfig(){return{...r0.getStubConfig(),compact:!0}}setConfig(p){super.setConfig({compact:!0,...p})}getCardSize(){return 4}};customElements.get("crime-watch-za")||(customElements.define("crime-watch-za-compact",wt),(window.customCards??=[]).push({type:"crime-watch-za-compact",name:"Crime Watch ZA \xB7 Compact",description:"Neighbourhood activity and latest reports",preview:!0}),customElements.define("crime-watch-za-editor",vt),customElements.define("crime-watch-za",r0),(window.customCards??=[]).push({type:"crime-watch-za",name:"Crime Watch ZA",description:"South African neighbourhood reports and watch areas",preview:!0}));})();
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
lucide/dist/esm/icons/chevron-right.js:
lucide/dist/esm/icons/circle-alert.js:
lucide/dist/esm/icons/clipboard-list.js:
lucide/dist/esm/icons/clock.js:
lucide/dist/esm/icons/credit-card.js:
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
lucide/dist/esm/icons/radio.js:
lucide/dist/esm/icons/refresh-cw.js:
lucide/dist/esm/icons/search.js:
lucide/dist/esm/icons/settings.js:
lucide/dist/esm/icons/shield-alert.js:
lucide/dist/esm/icons/shield-check.js:
lucide/dist/esm/icons/shrink.js:
lucide/dist/esm/icons/siren.js:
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
