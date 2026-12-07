(function(){try{var e=typeof window<"u"?window:typeof global<"u"?global:typeof globalThis<"u"?globalThis:typeof self<"u"?self:{};e.SENTRY_RELEASE={id:"c483c0a02be46a5001f72e963ad9183806f5c491"};var a=new e.Error().stack;a&&(e._sentryDebugIds=e._sentryDebugIds||{},e._sentryDebugIds[a]="60cff7f6-80aa-49c8-974e-20891d312e4a",e._sentryDebugIdIdentifier="sentry-dbid-60cff7f6-80aa-49c8-974e-20891d312e4a")}catch{}})();const f=e=>{const a=` 
        diffuseColor.a =  texture2D( matcap, uv ).b + texture2D( matcap, uv ).g + texture2D( matcap, uv ).r * 1.0;
        gl_FragColor = vec4( outgoingLight, diffuseColor.a * opacity );
        `;e.fragmentShader=e.fragmentShader.replace("#include <opaque_fragment>",a)};export{f as g};
