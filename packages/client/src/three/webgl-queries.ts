// Whether this browser can be trusted with WebGL query objects (occlusion and timer queries).
//
// WebKit cannot. `WebGL2RenderingContext.endQuery` holds the context's object-graph lock while it
// queues a microtask, and queuing one allocates. When that allocation starts a garbage collection,
// the collector's helper threads mark the WebGL context, wait for the same lock, and the page's
// main thread waits for them: the page stops for good, with nothing killed and no error.
//
// Seen on an iPhone 14 Pro Max (iOS 27.2.1, WebKit 8625.2.8), in a sysdiagnose of a frozen page:
//
//   main thread         jsWebGL2RenderingContextPrototypeFunction_endQuery
//                       → WebGL2RenderingContext::endQuery
//                       → EventLoopTaskGroup::queueMicrotask → JSMicrotaskDispatcher::create
//                       → LocalAllocator::allocateSlowCase → Heap::collectInMutatorThread
//                       → Heap::runTaskInParallel → ParkingLot::parkConditionally
//   Heap Helper Thread  SlotVisitor::drainFromShared → WebGL2RenderingContext::addMembersToOpaqueRoots
//                       → WebGLRenderingContextBase::addMembersToOpaqueRoots → Lock::lockSlow
//
// Every `endQuery` is a small chance of it, so a page that ends a query per marker per frame met
// it within minutes, most often while a place loaded (the most collections). The page cannot
// detect or recover from it; the only defence is never to end a query there.

/** A browser built on WebKit: Safari, an iOS or macOS web view, and every browser on iOS. */
export function webKitEngine(): boolean {
  const scope = globalThis as { GestureEvent?: unknown; navigator?: { userAgent?: string } };
  // Only WebKit defines GestureEvent, on every one of its platforms.
  if (typeof scope.GestureEvent === 'function') return true;
  const agent = scope.navigator?.userAgent ?? '';
  return /AppleWebKit/.test(agent) && !/Chrom(e|ium)\/|Edg\/|Android/.test(agent);
}

/**
 * False where ending a WebGL query can freeze the page (see the file header): callers must then
 * do without the query, not work around it. An occlusion query's answer becomes "not known" and
 * a timer query's "not measured", which every caller already handles for a context without them.
 */
export function webglQueriesSafe(): boolean {
  return !webKitEngine();
}
