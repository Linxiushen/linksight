# Third-party notices

LinkSight vendors fixed browser builds so the public demo does not depend on runtime CDNs.

| Component | Version | License | Upstream |
| --- | --- | --- | --- |
| React / React DOM | 18.3.1 | MIT | https://github.com/facebook/react |
| Three.js | 0.160.0 | MIT | https://github.com/mrdoob/three.js |
| Lucide | 0.468.0 | ISC | https://github.com/lucide-icons/lucide |
| Babel Standalone | 7.29.0 | MIT | https://github.com/babel/babel |

The distributed minified files retain their upstream license headers. Babel is used only by `scripts/build-app.cjs`; it is not loaded by the public application.
